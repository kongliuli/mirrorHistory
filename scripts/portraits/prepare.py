"""Prepare a reviewable, licensed portrait snapshot; never rewrites app data."""
import concurrent.futures
import hashlib
import html
from html.parser import HTMLParser
import json
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request
from research import OUT, RAW, UA, fetch_json

sys.stdout.reconfigure(encoding='utf-8')
OVERRIDES = {
    'laozi': 'Lao Tzu - Project Gutenberg eText 15250.jpg',
    'huang-daopo': 'Huang Daopo machine.jpg',
    'hypatia': 'HypatiaGaspardMirrorCopy.jpg',
    'wang-zhenyi': '疇人傳(十九).djvu',
    'xiao-zhuang': '《孝庄文皇后常服像》局部.jpg',
    'li-qingzhao': 'Song dynasty poet Li Qingzhao.jpg',
    'zheng-he': 'Portrait of Zheng He, published about 1600.jpg',
    'ibn-sina': 'Avicenne..png',
    'wu-jianxiong': 'Informal portrait of Chien-shiung Wu (cropped).jpg',
    'mozi': '墨子閒詁(二).djvu',
    'xu-xiake': 'CADAL09010129 徐霞客游記·（一）.djvu',
}
PHOTOS = set('abraham-lincoln ada-lovelace alan-turing albert-einstein cai-yuanpei charles-darwin coco-chanel florence-nightingale frida-kahlo gandhi grace-hopper hannah-arendt john-d-rockefeller lin-huiyin lin-qiaozhi lu-xun marie-curie nelson-mandela nietzsche nikola-tesla otto-von-bismarck qiu-jin rosalind-franklin thomas-edison virginia-woolf walt-disney winston-churchill wu-jianxiong zeng-guofan zhang-ailing zhang-jian'.split())
MEMORIALS = set('han-feizi ibn-khaldun johannes-gutenberg shang-yang shen-kuo wen-cheng xin-qiji zu-chongzhi'.split())
ARTIFACTS = set('alexander aristotle augustus cleopatra hatshepsut julius-caesar marcus-aurelius plato sappho socrates'.split())
DOCUMENTS = {
    'huang-daopo': '传统织机史料图，与纺织技术相关，并非黄道婆本人画像。',
    'wang-zhenyi': '《畴人传》书影，用作清代天算学史料背景，并非本人画像，也非王贞仪手稿。',
    'song-yingxing': '《天工开物》中的冶铁插图，并非宋应星本人画像。',
    'mozi': '《墨子闲诂》书影，用作墨学文献背景，并非墨子本人画像。',
    'xu-xiake': '《徐霞客游记》书影，并非徐霞客本人画像。',
}
POSTHUMOUS = set('archimedes ban-zhao cai-wenji cao-cao confucius du-fu fan-li fan-zhongyan guan-zhong huineng hypatia laozi li-bai li-qingzhao li-shizhen mansa-musa marco-polo mencius murasaki-shikibu qin-shihuang sei-shonagon shangguan-waner sima-qian sima-yi su-shi sun-simiao sun-zi tao-yuanming wang-anshi wang-xizhi wen-cheng xie-daoyun zhang-qian zheng-he zheng-yi-sao zhuangzi zhuge-liang'.split())
NOTES = {
    'hypatia': 'Jules Maurice Gaspard 绘制的后世想象画像，并非古代留存的本人肖像。',
    'zheng-yi-sao': '1836 年《全球海盗史》中的想象性插图，并非经证实的写实肖像。',
    'zheng-he': '约 1600 年郑和航海题材小说中的插图，是后世描绘。',
    'zhang-qian': '敦煌莫高窟第 323 窟有关张骞出使的壁画，并非生前肖像。',
    'sappho': '描绘萨福的古希腊陶器，并非本人写实肖像。',
    'wu-zetian': '来源页标注为《唐后行从图》中的武则天；作者归属在来源页注明为推测。',
}

class TextExtractor(HTMLParser):
    def __init__(self): super().__init__(); self.parts = []
    def handle_data(self, value): self.parts.append(value)

def plain(value):
    parser = TextExtractor(); parser.feed(html.unescape(value or ''))
    return re.sub(r'\s+', ' ', ' '.join(parser.parts)).strip()

def key(name): return name.removeprefix('File:').replace('_', ' ')

def download(entry):
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', entry['id']):
        raise ValueError('Unsafe figure ID')
    info = entry['imageInfo']
    url = info.get('thumburl') or info['url']
    url = urllib.parse.urlunsplit((*urllib.parse.urlsplit(url)[:3], '', ''))
    allowed_hosts = {'upload.wikimedia.org', 'thumb.wikimedia.org'}
    if urllib.parse.urlsplit(url).scheme != 'https' or urllib.parse.urlsplit(url).hostname not in allowed_hosts:
        raise ValueError('Image URL is outside the approved Wikimedia hosts')
    directory = OUT / 'images'; directory.mkdir(exist_ok=True)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=40) as response:
                if urllib.parse.urlsplit(response.geturl()).hostname not in allowed_hosts:
                    raise ValueError('Unexpected image redirect')
                content_type = response.headers.get_content_type(); data = response.read(8_000_001)
            if content_type not in ['image/jpeg', 'image/png', 'image/webp'] or len(data) > 8_000_000:
                raise ValueError(f'Unexpected image: {content_type}, {len(data)} bytes')
            if not (data.startswith(b'\xff\xd8\xff') or data.startswith(b'\x89PNG\r\n\x1a\n') or data.startswith(b'RIFF')):
                raise ValueError('Image signature is invalid')
            extension = {'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp'}[content_type]
            filename = entry['id'] + extension
            (directory / filename).write_bytes(data)
            return {**entry, 'downloadUrl': url, 'file': filename, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'mimeType': content_type}
        except Exception:
            if attempt == 3: raise
            time.sleep(2 ** attempt)

if __name__ == '__main__':
    candidates = json.loads((OUT / 'candidates.json').read_text(encoding='utf-8'))
    names = [OVERRIDES.get(item['id'], item.get('file')) for item in candidates]
    if not all(names): raise ValueError('A person still has no selected source')
    infos = {}
    for start in range(0, len(names), 25):
        response = fetch_json('commons.wikimedia.org', {'action': 'query', 'titles': '|'.join('File:' + name for name in names[start:start + 25]), 'prop': 'imageinfo', 'iiprop': 'url|size|sha1|timestamp|extmetadata', 'iiurlwidth': 480})
        for page in response['query']['pages']:
            infos[key(page['title'])] = page
    selected = []
    for item, name in zip(candidates, names):
        page = infos[key(name)]; info = page.get('imageinfo', [None])[0]
        if not info: raise ValueError(f'Missing Commons file: {name}')
        meta = info['extmetadata']; license_name = plain(meta.get('LicenseShortName', {}).get('value'))
        if not re.fullmatch(r'(Public domain|CC0|CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0))', license_name):
            raise ValueError(f'Unapproved license for {item["id"]}: {license_name}')
        person_id = item['id']
        kind = 'photograph' if person_id in PHOTOS else 'memorial' if person_id in MEMORIALS else 'artifact' if person_id in ARTIFACTS else 'document' if person_id in DOCUMENTS else 'posthumous' if person_id in POSTHUMOUS else 'portrait'
        labels = {'photograph': '历史照片', 'memorial': '纪念雕像', 'artifact': '古代艺术品', 'document': '相关史料', 'posthumous': '后世画像', 'portrait': '历史画像'}
        note = DOCUMENTS.get(person_id, NOTES.get(person_id, '古代人物的后世描绘，不能视为生前写实肖像。' if kind == 'posthumous' else '现代拍摄的纪念雕像，并非本人肖像。' if kind == 'memorial' else ''))
        selected.append({'id': person_id, 'name': item['name'], 'sourceTitle': name, 'sourceUrl': info['descriptionurl'], 'commonsPageId': page['pageid'], 'sourceSha1': info['sha1'], 'sourceTimestamp': info.get('timestamp'), 'kind': kind, 'kindLabel': labels[kind], 'note': note, 'artist': plain(meta.get('Artist', {}).get('value')) or '作者未详', 'license': license_name, 'licenseUrl': plain(meta.get('LicenseUrl', {}).get('value')) or 'https://creativecommons.org/publicdomain/mark/1.0/', 'dateAsListed': plain(meta.get('DateTimeOriginal', {}).get('value')), 'sourceDescription': plain(meta.get('ImageDescription', {}).get('value')), 'imageInfo': info})
    (OUT / 'selected.json').write_text(json.dumps(selected, ensure_ascii=False, indent=2), encoding='utf-8')
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        downloaded = []
        for record in pool.map(download, selected):
            downloaded.append(record)
            print(record['id'], record['file'], record['bytes'], record['license'], flush=True)
    (OUT / 'downloaded.json').write_text(json.dumps(downloaded, ensure_ascii=False, indent=2), encoding='utf-8')
    print('DOWNLOADED', len(downloaded), 'BYTES', sum(item['bytes'] for item in downloaded), flush=True)
