const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const FINGERPRINT_FILE = path.join(PROJECT_ROOT, '.prebuild-fingerprint');
const PKG_PATH = path.join(PROJECT_ROOT, 'package.json');
const APP_JSON_PATH = path.join(PROJECT_ROOT, 'app.json');

const PLUGINS_DIR = path.join(PROJECT_ROOT, 'plugins');
const LOCAL_MODULE_CONFIG = path.join(
  PROJECT_ROOT,
  'modules',
  'apk-installer',
  'expo-module.config.json',
);

function hashDeps() {
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
  const relevant = {
    dependencies: pkg.dependencies || {},
    devDependencies: pkg.devDependencies || {},
  };
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(relevant))
    .digest('hex');
}

function hashAppJson() {
  const content = fs.readFileSync(APP_JSON_PATH, 'utf8');
  return crypto.createHash('sha256').update(content).digest('hex');
}

function hashNativeConfig() {
  const hash = crypto.createHash('sha256');
  if (fs.existsSync(PLUGINS_DIR)) {
    const files = fs.readdirSync(PLUGINS_DIR).sort();
    for (const file of files) {
      const fullPath = path.join(PLUGINS_DIR, file);
      if (fs.statSync(fullPath).isFile()) {
        hash.update(file);
        hash.update(fs.readFileSync(fullPath, 'utf8'));
      }
    }
  }
  if (fs.existsSync(LOCAL_MODULE_CONFIG)) {
    hash.update(fs.readFileSync(LOCAL_MODULE_CONFIG, 'utf8'));
  }
  return hash.digest('hex');
}

function computeFingerprint() {
  return `pkg:${hashDeps()}\napp:${hashAppJson()}\nnative:${hashNativeConfig()}`;
}

function loadStoredFingerprint() {
  if (!fs.existsSync(FINGERPRINT_FILE)) return null;
  return fs.readFileSync(FINGERPRINT_FILE, 'utf8').trim();
}

function saveFingerprint(fp) {
  fs.writeFileSync(FINGERPRINT_FILE, fp, 'utf8');
}

function runPrebuild() {
  console.log('» Ejecutando expo prebuild --platform android --clean ...');
  execSync('npx expo prebuild --platform android --clean', {
    cwd: PROJECT_ROOT,
    stdio: 'inherit',
  });
  patchGradleProperties();
  ensureLocalProperties();
}

const GRADLE_PROPERTIES_PATH = path.join(PROJECT_ROOT, 'android', 'gradle.properties');
const GRADLE_JVM_ARGS_LINE =
  'org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8';
const GRADLE_JVM_ARGS_REGEX = /^org\.gradle\.jvmargs=.*$/m;

function patchGradleProperties() {
  if (!fs.existsSync(GRADLE_PROPERTIES_PATH)) {
    console.warn(
      `⚠ No se encontró ${GRADLE_PROPERTIES_PATH}; se omite el ajuste de memoria de Gradle.`,
    );
    return;
  }
  const original = fs.readFileSync(GRADLE_PROPERTIES_PATH, 'utf8');
  const next = GRADLE_JVM_ARGS_REGEX.test(original)
    ? original.replace(GRADLE_JVM_ARGS_REGEX, GRADLE_JVM_ARGS_LINE)
    : `${original.replace(/\s*$/, '')}\n${GRADLE_JVM_ARGS_LINE}\n`;
  if (next === original) {
    console.log('✓ gradle.properties: memoria Gradle ya configurada (-Xmx4096m / MaxMetaspaceSize=1024m).');
    return;
  }
  fs.writeFileSync(GRADLE_PROPERTIES_PATH, next, 'utf8');
  console.log('✓ gradle.properties: bumped org.gradle.jvmargs a -Xmx4096m / MaxMetaspaceSize=1024m.');
}

const LOCAL_PROPERTIES_PATH = path.join(PROJECT_ROOT, 'android', 'local.properties');

function ensureLocalProperties() {
  if (fs.existsSync(LOCAL_PROPERTIES_PATH)) return;
  const sdkFromEnv = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  if (sdkFromEnv) {
    fs.writeFileSync(LOCAL_PROPERTIES_PATH, `sdk.dir=${sdkFromEnv.replace(/\\/g, '\\\\')}\n`, 'utf8');
    console.log(`✓ local.properties: creado con sdk.dir=${sdkFromEnv} (tomado de ANDROID_HOME).`);
    return;
  }
  const candidates = [
    path.join(process.env.USERPROFILE || '', 'AppData', 'Local', 'Android', 'Sdk'),
    'C:\\Android\\Sdk',
    'D:\\Android\\Sdk',
  ];
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      fs.writeFileSync(LOCAL_PROPERTIES_PATH, `sdk.dir=${candidate.replace(/\\/g, '\\\\')}\n`, 'utf8');
      console.log(`✓ local.properties: creado con sdk.dir=${candidate} (detectado).`);
      return;
    }
  }
  console.warn(
    '⚠ No se detectó Android SDK. Definí ANDROID_HOME o creá android/local.properties con sdk.dir=<ruta>.',
  );
}

function main() {
  const force = process.argv.includes('--force');

  if (!fs.existsSync(PKG_PATH)) {
    console.error(`✗ No se encontró ${PKG_PATH}`);
    process.exit(1);
  }
  if (!fs.existsSync(APP_JSON_PATH)) {
    console.error(`✗ No se encontró ${APP_JSON_PATH}`);
    process.exit(1);
  }

  const current = computeFingerprint();
  const stored = loadStoredFingerprint();

  if (!force && stored === current) {
    console.log('✓ Prebuild al día (sin cambios en package.json ni app.json).');
    console.log('  Si la build falla por cambios no detectados, usa:');
    console.log('    npm run prebuild:android:force');
    return;
  }

  if (force) {
    console.log('» Forzando prebuild (--force).');
  } else if (stored === null) {
    console.log('» No hay fingerprint previo. Ejecutando el primer prebuild.');
  } else {
    console.log('» Cambios detectados en package.json o app.json. Ejecutando prebuild.');
  }

  runPrebuild();
  saveFingerprint(current);
  console.log('✓ Prebuild completado. Fingerprint guardado en .prebuild-fingerprint');
}

main();
