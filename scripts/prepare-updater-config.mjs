import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const publicKey = process.env.TAURI_UPDATER_PUBLIC_KEY?.trim();

if (!publicKey || publicKey.includes('REPLACE_WITH')) {
  throw new Error('Repository variable TAURI_UPDATER_PUBLIC_KEY is missing or invalid.');
}

const tauriConfigPath = path.join(root, 'src-tauri', 'tauri.conf.json');
const packagePath = path.join(root, 'package.json');
const cargoPath = path.join(root, 'src-tauri', 'Cargo.toml');

const tauriConfig = JSON.parse(fs.readFileSync(tauriConfigPath, 'utf8'));
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
const cargoToml = fs.readFileSync(cargoPath, 'utf8');
const cargoVersion = cargoToml.match(/^version\s*=\s*"([^"]+)"/m)?.[1];

const versions = [tauriConfig.version, packageJson.version, cargoVersion];
if (versions.some(version => !version) || new Set(versions).size !== 1) {
  throw new Error('Version mismatch: tauri.conf.json=' + tauriConfig.version + ', package.json=' + packageJson.version + ', Cargo.toml=' + cargoVersion);
}
if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(tauriConfig.version)) {
  throw new Error('Application version must use SemVer.');
}

const releaseConfig = {
  bundle: { createUpdaterArtifacts: true },
  plugins: {
    updater: {
      pubkey: publicKey,
      requireSignedVersion: true
    }
  }
};

fs.writeFileSync(
  path.join(root, 'src-tauri', 'tauri.release.conf.json'),
  JSON.stringify(releaseConfig, null, 2) + '\n',
  { encoding: 'utf8', flag: 'w' }
);

if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, 'version=' + tauriConfig.version + '\n');
}
console.log('Prepared signed updater config for WorkDesk v' + tauriConfig.version + '.');
