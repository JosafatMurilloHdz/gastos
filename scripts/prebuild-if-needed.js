const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const FINGERPRINT_FILE = path.join(PROJECT_ROOT, '.prebuild-fingerprint');
const PKG_PATH = path.join(PROJECT_ROOT, 'package.json');
const APP_JSON_PATH = path.join(PROJECT_ROOT, 'app.json');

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

function computeFingerprint() {
  return `pkg:${hashDeps()}\napp:${hashAppJson()}`;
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
