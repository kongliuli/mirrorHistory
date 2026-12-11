"""Activate a reviewed snapshot, preserving downloaded image bytes and provenance."""
import hashlib
import json
import pathlib
import re
import shutil
import sys
from datetime import datetime, timezone

sys.stdout.reconfigure(encoding='utf-8')
ROOT = pathlib.Path(__file__).resolve().parents[2]
snapshot = pathlib.Path(sys.argv[1])
records = json.loads((snapshot / 'downloaded.json').read_text(encoding='utf-8'))
retrieval_times = {}
for cached in (snapshot / 'raw').glob('*.json'):
    response = json.loads(cached.read_text(encoding='utf-8'))
    if 'iiurlwidth=480' not in response.get('url', ''):
        continue
    for page in response.get('response', {}).get('query', {}).get('pages', []):
        retrieval_times[page['title'].removeprefix('File:').replace('_', ' ')] = response['retrievedAt']
sources = {p.stem: p for p in (ROOT / 'data-src/figures').glob('*.json')}
if len(records) != 120 or {r['id'] for r in records} != set(sources):
    raise ValueError('Snapshot must cover exactly the current 120-person library')
for record in records:
    if not re.fullmatch(re.escape(record['id']) + r'\.(jpg|png|webp)', record['file']):
        raise ValueError('Unsafe image filename')
    data = (snapshot / 'images' / record['file']).read_bytes()
    if hashlib.sha256(data).hexdigest() != record['sha256']:
        raise ValueError('Image hash mismatch: ' + record['id'])

# Corrections from visual and source-description review; no image bytes are changed.
corrections = {
    'zeng-guofan': {'kind': 'photograph', 'kindLabel': '历史照片', 'note': ''},
    'wen-cheng': {'kind': 'memorial', 'kindLabel': '纪念雕像', 'note': '纪念文成公主的造像照片，并非本人肖像。'},
    'sappho': {'note': '描绘萨福的古希腊陶器，并非本人写实肖像。'},
    'wu-zetian': {'note': '来源页标注为《唐后行从图》中的武则天；作者归属在来源页注明为推测。'},
    'xie-daoyun': {'artist': '清代《历朝名媛诗词》书影；画者未详'},
    'fan-zhongyan': {'artist': '王圻、王思义（《三才图会》编者）'},
}
destination = ROOT / 'public/portraits'
if destination.resolve() != ROOT.resolve() / 'public/portraits':
    raise ValueError('Image destination must stay in the owned repository directory')
destination.mkdir(parents=True, exist_ok=True)
evidence = ROOT / 'data-src/portraits'
evidence.mkdir(exist_ok=True)
credits = []
asset_map = {}
for record in records:
    record.update(corrections.get(record['id'], {}))
    record['metadataRetrievedAt'] = retrieval_times[record['sourceTitle'].replace('_', ' ')]
    record['downloadedAt'] = datetime.fromtimestamp((snapshot / 'images' / record['file']).stat().st_mtime, timezone.utc).isoformat()
    image_path = '/portraits/' + record['file']
    shutil.copyfile(snapshot / 'images' / record['file'], destination / record['file'])
    figure = json.loads(sources[record['id']].read_text(encoding='utf-8'))
    figure.update({'portraitUrl': image_path, 'portraitTier': 'curated', 'portraitKindLabel': record['kindLabel']})
    sources[record['id']].write_bytes((json.dumps(figure, ensure_ascii=False, indent=2) + '\n').encode('utf-8'))
    asset_map[record['id']] = {'portraitUrl': image_path, 'portraitKindLabel': record['kindLabel']}
    credits.append({k: v for k, v in record.items() if k not in ['imageInfo', 'sourceDescription', 'original']} | {'portraitUrl': image_path})

raw = json.dumps(records, ensure_ascii=False, indent=2) + '\n'
(evidence / 'raw-metadata.json').write_bytes(raw.encode('utf-8'))
manifest = {
    'schemaVersion': 1,
    'snapshotId': '2026-12-11-wikimedia-v1',
    'retrievedAt': max(record['metadataRetrievedAt'] for record in records),
    'preparedAt': datetime.now(timezone.utc).isoformat(),
    'source': 'Wikimedia Commons MediaWiki imageinfo API',
    'treatment': 'Unmodified upstream thumbnail bytes. Uniform frames and contain sizing in the app; no generated or repainted faces.',
    'review': 'All 120 images visually reviewed in five 24-image sheets; five documentary substitutes explicitly labelled.',
    'rawMetadataSha256': hashlib.sha256(raw.encode()).hexdigest(),
    'entries': credits,
}
(destination / 'credits.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(evidence / 'manifest.json').write_text(json.dumps({k: v for k, v in manifest.items() if k != 'entries'} | {'files': [{'id': r['id'], 'path': 'public/portraits/' + r['file'], 'sha256': r['sha256'], 'bytes': r['bytes'], 'sourceUrl': r['sourceUrl']} for r in credits]}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
ts = '// Generated from the reviewed Wikimedia portrait snapshot. Do not edit individual paths here.\nexport const PORTRAIT_ASSETS: Record<string, { portraitUrl: string; portraitKindLabel: string }> = ' + json.dumps(asset_map, ensure_ascii=False, indent=2) + ';\n'
(ROOT / 'src/data/portraitAssets.ts').write_text(ts, encoding='utf-8')
print('Activated', len(records), 'verified images; total bytes', sum(r['bytes'] for r in records))
