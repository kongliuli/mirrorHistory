"""Read-only Wikimedia discovery. Writes raw responses and candidates to a task directory."""
import concurrent.futures
import hashlib
import json
import pathlib
import sys
import time
import urllib.parse
import urllib.request

sys.stdout.reconfigure(encoding='utf-8')

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
RAW = OUT / 'raw'
RAW.mkdir(exist_ok=True)
UA = 'MirrorHistory/1.0 (https://github.com/kongliuli/mirrorHistory; historical portrait attribution)'
OVERRIDES = {
    'alexander': 'Alexander the Great', 'beethoven': 'Ludwig van Beethoven',
    'cleopatra': 'Cleopatra', 'da-vinci': 'Leonardo da Vinci', 'dante': 'Dante Alighieri',
    'elizabeth-i': 'Elizabeth I', 'galileo': 'Galileo Galilei', 'gandhi': 'Mahatma Gandhi',
    'han-feizi': 'Han Fei', 'ibn-sina': 'Avicenna', 'john-d-rockefeller': 'John D. Rockefeller',
    'machiavelli': 'Niccolò Machiavelli', 'magellan': 'Ferdinand Magellan',
    'mozart': 'Wolfgang Amadeus Mozart', 'nietzsche': 'Friedrich Nietzsche',
    'qin-shihuang': 'Qin Shi Huang', 'sei-shonagon': 'Sei Shōnagon',
    'shakespeare': 'William Shakespeare', 'shangguan-waner': "Shangguan Wan'er",
    'sun-zi': 'Sun Tzu', 'tang-taizong': 'Emperor Taizong of Tang', 'van-gogh': 'Vincent van Gogh',
    'wang-zhenyi': 'Wang Zhenyi (astronomer)', 'wen-cheng': 'Princess Wencheng',
    'wu-jianxiong': 'Chien-Shiung Wu', 'xiao-zhuang': 'Empress Dowager Xiaozhuang',
    'zhang-ailing': 'Eileen Chang', 'zhang-jian': 'Zhang Jian (politician)', 'zhuangzi': 'Zhuang Zhou',
}

def fetch_json(domain, params):
    url = f'https://{domain}/w/api.php?' + urllib.parse.urlencode({**params, 'format': 'json', 'formatversion': 2})
    key = hashlib.sha256(url.encode()).hexdigest()[:20]
    cache = RAW / f'{key}.json'
    if cache.exists():
        return json.loads(cache.read_text(encoding='utf-8'))['response']
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(request, timeout=30) as response:
                data = json.load(response)
            if 'error' in data:
                raise ValueError(data['error'])
            cache.write_text(json.dumps({'url': url, 'retrievedAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'response': data}, ensure_ascii=False, indent=2), encoding='utf-8')
            return data
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 ** attempt)

def article(figure):
    title = OVERRIDES.get(figure['id'], figure['id'].replace('-', ' ').title())
    data = fetch_json('en.wikipedia.org', {'action': 'query', 'titles': title, 'redirects': 1, 'prop': 'pageimages|pageprops', 'piprop': 'name|original', 'pilicense': 'free'})
    page = data['query']['pages'][0]
    return {'id': figure['id'], 'name': figure['name'], 'article': page['title'], 'pageid': page.get('pageid'), 'wikidata': page.get('pageprops', {}).get('wikibase_item'), 'file': page.get('pageimage'), 'original': page.get('original')}

def image_info(item):
    if not item.get('file'):
        return item
    data = fetch_json('commons.wikimedia.org', {'action': 'query', 'titles': 'File:' + item['file'], 'prop': 'imageinfo', 'iiprop': 'url|size|sha1|extmetadata', 'iiurlwidth': 600})
    page = data['query']['pages'][0]
    item['commonsPageId'] = page.get('pageid')
    item['imageInfo'] = page.get('imageinfo', [None])[0]
    return item

if __name__ == '__main__':
    figures = [json.loads(p.read_text(encoding='utf-8')) for p in sorted((ROOT / 'data-src/figures').glob('*.json'))]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        candidates = list(pool.map(article, figures))
        candidates = list(pool.map(image_info, candidates))
    (OUT / 'candidates.json').write_text(json.dumps(candidates, ensure_ascii=False, indent=2), encoding='utf-8')
    for item in candidates:
        meta = (item.get('imageInfo') or {}).get('extmetadata', {})
        print(json.dumps({'id': item['id'], 'article': item['article'], 'file': item.get('file'), 'license': meta.get('LicenseShortName', {}).get('value'), 'date': meta.get('DateTimeOriginal', {}).get('value')}, ensure_ascii=False), flush=True)
