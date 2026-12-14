import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const publicKey = process.env.TAURI_UPDATER_PUBLIC_KEY?.trim();
const tag = process.env.GITHUB_REF_NAME?.trim();

if (!publicKey || publicKey.includes('REPLACE_WITH')) {
  throw new Error('Repository variable TAURI_UPDATER_PUBLIC_KEY is missing or invalid.');
}
if (!tag || !/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(tag)) {
  throw new Error('Release tag must use SemVer, for example v0.1.1.');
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
if (tag !== 'v' + tauriConfig.version) {
  throw new Error('Tag ' + tag + ' does not match app version v' + tauriConfig.version + '. Update all three version fields before tagging.');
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
console.log('Prepared signed updater config for WorkDesk ' + tag + '.');
