#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const PKG_PATH = path.join(PROJECT_ROOT, 'package.json');
const APP_JSON_PATH = path.join(PROJECT_ROOT, 'app.json');

const SEMVER_REGEX = /^(\d+)\.(\d+)\.(\d+)$/;

function run(cmd, options = {}) {
  return execSync(cmd, {
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
    stdio: options.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
}

function stripJsonComments(content) {
  return content
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}

function parseArgs(argv) {
  const args = argv.slice(2);
  let target = null;
  let notes = '';
  let push = false;
  let dryRun = false;
  let allowBranch = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--notes' || arg === '-m') {
      notes = args[i + 1] || '';
      i++;
    } else if (arg === '--push') {
      push = true;
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--allow-branch') {
      allowBranch = true;
    } else if (arg === '--help' || arg === '-h') {
      printUsage();
      process.exit(0);
    } else if (!arg.startsWith('-') && !target) {
      target = arg.replace(/^v/i, '');
    } else {
      console.error(`✗ Argumento no reconocido: ${arg}`);
      printUsage();
      process.exit(1);
    }
  }

  if (!target) {
    printUsage();
    process.exit(1);
  }

  return { target, notes: notes.trim(), push, dryRun, allowBranch };
}

function printUsage() {
  console.log(`
Uso:
  npm run release -- <version|patch|minor|major> [--notes "Notas"] [--push] [--dry-run] [--allow-branch]

Ejemplos:
  npm run release -- 1.0.0 --notes "Primera versión estable de Gastos"
  npm run release -- patch --notes "Correcciones de estabilidad" --push
  npm run release -- minor --dry-run
`);
}

function computeNextVersion(currentVersion, target) {
  const currentMatch = SEMVER_REGEX.exec(currentVersion);
  if (!currentMatch) {
    throw new Error(`Versión actual inválida en package.json: ${currentVersion}`);
  }
  const [major, minor, patch] = currentMatch.slice(1).map((n) => Number.parseInt(n, 10));

  if (target === 'patch') return `${major}.${minor}.${patch + 1}`;
  if (target === 'minor') return `${major}.${minor + 1}.0`;
  if (target === 'major') return `${major + 1}.0.0`;

  if (!SEMVER_REGEX.test(target)) {
    throw new Error(`Versión objetivo inválida: "${target}". Usa formato X.Y.Z o patch|minor|major.`);
  }
  return target;
}

function updateAppJsonPreservingComments(rawContent, nextVersion, nextVersionCode) {
  const versionRegex = /("expo"\s*:\s*\{[\s\S]*?"version"\s*:\s*")([^"]+)(")/;
  if (!versionRegex.test(rawContent)) {
    throw new Error('No se encontró `expo.version` en app.json');
  }
  let updated = rawContent.replace(versionRegex, `$1${nextVersion}$3`);

  const versionCodeRegex = /("android"\s*:\s*\{[\s\S]*?"versionCode"\s*:\s*)(\d+)/;
  if (!versionCodeRegex.test(updated)) {
    throw new Error('No se encontró `expo.android.versionCode` en app.json');
  }
  updated = updated.replace(versionCodeRegex, `$1${nextVersionCode}`);
  return updated;
}

function main() {
  const { target, notes, push, dryRun, allowBranch } = parseArgs(process.argv);

  const branch = run('git rev-parse --abbrev-ref HEAD', { capture: true }).trim();
  if (!allowBranch && branch !== 'main') {
    console.error(`✗ Debes estar en la rama 'main' para publicar un release (actual: '${branch}').`);
    console.error('  Usa --allow-branch solo si sabes lo que haces.');
    process.exit(1);
  }

  const dirty = run('git status --porcelain', { capture: true }).trim();
  if (dirty && !dryRun) {
    console.error('✗ El working tree tiene cambios sin commitear. Haz commit o stash antes de liberar.');
    process.exit(1);
  }

  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
  const rawAppJson = fs.readFileSync(APP_JSON_PATH, 'utf8');
  const parsedAppJson = JSON.parse(stripJsonComments(rawAppJson));

  const currentVersion = pkg.version;
  const currentVersionCode = Number(parsedAppJson?.expo?.android?.versionCode ?? 0);
  if (!Number.isInteger(currentVersionCode) || currentVersionCode < 1) {
    throw new Error(`android.versionCode inválido en app.json: ${currentVersionCode}`);
  }

  const nextVersion = computeNextVersion(currentVersion, target);
  const tagName = `v${nextVersion}`;

  const existingLocalTag = run(`git tag -l "${tagName}"`, { capture: true }).trim();
  if (existingLocalTag === tagName) {
    console.error(`✗ La etiqueta ${tagName} ya existe localmente.`);
    process.exit(1);
  }

  // Para la primera release 1.0.0 cuando los archivos ya están en 1.0.0 / versionCode 1,
  // mantenemos versionCode = 1; en cualquier bump posterior incrementamos +1.
  const isInitialSameVersion = nextVersion === currentVersion && currentVersionCode === 1;
  const nextVersionCode = isInitialSameVersion ? currentVersionCode : currentVersionCode + 1;
  const releaseNotes =
    notes || `Nueva versión ${nextVersion} de Gastos lista para instalar directamente desde la app.`;

  console.log(`\n» Preparando release ${tagName}`);
  console.log(`  Versión:     ${currentVersion} → ${nextVersion}`);
  console.log(`  versionCode: ${currentVersionCode} → ${nextVersionCode}`);
  console.log(`  Notas:       ${releaseNotes}`);

  if (dryRun) {
    console.log('\n✓ Dry-run completado (no se modificaron archivos ni etiquetas).');
    return;
  }

  console.log('\n» Verificando tipos TypeScript (npm run tsc)...');
  run('npm run tsc');

  if (!isInitialSameVersion) {
    pkg.version = nextVersion;
    fs.writeFileSync(PKG_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');

    const nextAppJson = updateAppJsonPreservingComments(rawAppJson, nextVersion, nextVersionCode);
    fs.writeFileSync(APP_JSON_PATH, nextAppJson, 'utf8');

    run('git add package.json app.json');
    run(`git commit -m "chore(release): ${tagName}"`);
  }

  // Crear tag anotado pasando el mensaje de forma segura por stdin
  execSync(`git tag -a "${tagName}" -F -`, {
    cwd: PROJECT_ROOT,
    input: `${releaseNotes}\n`,
    stdio: ['pipe', 'inherit', 'inherit'],
  });

  console.log(`\n✓ Release ${tagName} preparada localmente.`);

  if (push) {
    console.log('\n» Subiendo rama y etiqueta a origin...');
    run(`git push origin ${branch} --follow-tags`);
    console.log(`\n✓ Push completado. GitHub Actions compilará y publicará ${tagName}.`);
  } else {
    console.log('\nSiguiente paso para disparar el build y publicación en GitHub Releases:');
    console.log(`  git push origin ${branch} --follow-tags\n`);
  }
}

try {
  main();
} catch (err) {
  console.error(`\n✗ Error en release: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
