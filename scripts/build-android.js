const { execSync } = require('child_process');

function run(cmd) {
  console.log(`\n$ ${cmd}\n`);
  execSync(cmd, { stdio: 'inherit', shell: true });
}

console.log('» Paso 1/2: verificando prebuild (solo se ejecuta si hay cambios)');
run('npm run prebuild:android');

const isWindows = process.platform === 'win32';
const gradlew = isWindows ? 'gradlew.bat' : './gradlew';

console.log('\n» Paso 2/2: compilando APK release con Gradle');
run(`cd android && ${gradlew} assembleRelease`);

const apkPath = 'android/app/build/outputs/apk/release/app-release.apk';
console.log(`\n✓ APK generado en: ${apkPath}`);
