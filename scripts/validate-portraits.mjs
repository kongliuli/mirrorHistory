import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imageDir = path.join(root, 'public/portraits');
const readJson = async (name) => JSON.parse(await fs.readFile(path.join(root, name), 'utf8'));
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const [credits, manifest, raw] = await Promise.all([
  readJson('public/portraits/credits.json'),
  readJson('data-src/portraits/manifest.json'),
  fs.readFile(path.join(root, 'data-src/portraits/raw-metadata.json')),
]);
assert.equal(credits.schemaVersion, 1);
assert.equal(credits.entries.length, 120);
assert.equal(new Set(credits.entries.map((item) => item.id)).size, 120);
assert.equal(manifest.files.length, 120);
assert.equal(sha256(raw), manifest.rawMetadataSha256, 'Raw source metadata has drifted');
let totalBytes = 0;
const hashes = new Set();
const expectedFiles = new Set(['credits.json']);
for (const credit of credits.entries) {
  assert.match(credit.file, /^[a-z0-9-]+\.(jpg|png|webp)$/);
  const resolved = path.resolve(imageDir, credit.file);
  assert.equal(path.dirname(resolved), imageDir, 'Image escaped its owned directory');
  const bytes = await fs.readFile(resolved);
  assert.equal(sha256(bytes), credit.sha256, `Image hash mismatch: ${credit.id}`);
  assert.equal(bytes.length, credit.bytes);
  assert.ok(bytes.length > 1024 && bytes.length <= 8_000_000);
  assert.ok(bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) || bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) || bytes.subarray(0, 4).toString() === 'RIFF');
  assert.equal(new URL(credit.sourceUrl).hostname, 'commons.wikimedia.org');
  assert.equal(new URL(credit.sourceUrl).protocol, 'https:');
  assert.match(credit.license, /^(Public domain|CC0|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))$/);
  assert.equal(new URL(credit.licenseUrl).hostname, 'creativecommons.org');
  assert.ok(credit.artist && credit.sourceTitle && credit.kindLabel && credit.commonsPageId);
  if (['document', 'memorial', 'posthumous'].includes(credit.kind)) assert.ok(credit.note, `Missing representation note: ${credit.id}`);
  const figure = await readJson(`data-src/figures/${credit.id}.json`);
  assert.equal(figure.portraitUrl, `/portraits/${credit.file}`);
  assert.equal(figure.portraitKindLabel, credit.kindLabel);
  const manifestFile = manifest.files.find((item) => item.id === credit.id);
  assert.equal(manifestFile?.sha256, credit.sha256);
  assert.equal(manifestFile?.path, `public/portraits/${credit.file}`);
  hashes.add(credit.sha256);
  expectedFiles.add(credit.file);
  totalBytes += bytes.length;
}
assert.equal(hashes.size, 120, 'Unexpected reuse of a person image');
assert.deepEqual(new Set(await fs.readdir(imageDir)), expectedFiles, 'Untracked or missing portrait files');
console.log(`Validated 120/120 distinct images: bytes, hashes, source links, licenses, labels and source-data references (${(totalBytes / 1024 / 1024).toFixed(2)} MiB).`);
