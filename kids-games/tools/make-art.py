#!/usr/bin/env python3
"""Copies the pictures the games use from Fluent Emoji 3D (Microsoft, MIT) into art/em and writes js/emoji-list.js.

  npm pack @lobehub/fluent-emoji-3d@1.1.0   # official npm registry, pictures only, nothing is run
  python3 tools/make-art.py <folder with the .webp files>

Run it again after a game starts using a new emoji. tests/art.test.mjs fails when one is missing."""
import glob, os, re, shutil, sys

EMO = re.compile('(?:[\U0001F1E6-\U0001F1FF]{2})|(?:[#*0-9]\ufe0f?\u20e3)|(?:[\u00a9\u00ae\u203c-\u3299\U0001F000-\U0001FAFF][\ufe0f\U0001F3FB-\U0001F3FF]*(?:\u200d[\u2190-\u3299\U0001F000-\U0001FAFF][\ufe0f\U0001F3FB-\U0001F3FF]*)*)')
# paperclip: drawn as a well known character. flags and keycaps stay as plain text
SKIP = {'1f4ce', '26f6', '2714'}

def main(src):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    have = {f[:-5].replace('-fe0f', ''): f for f in os.listdir(src) if f.endswith('.webp')}
    files = [f for f in glob.glob(root + '/js/*.js') if not f.endswith(('he-niqqud.js', 'emoji-list.js'))] + [root + '/index.html']
    used = set()
    for f in files:
        for e in EMO.findall(open(f, encoding='utf-8').read()):
            if 0x1F1E6 <= ord(e[0]) <= 0x1F1FF or '\u20e3' in e: continue
            k = '-'.join('%x' % ord(c) for c in e if c != '\ufe0f')
            if k in have and k not in SKIP: used.add(k)
    out = root + '/art/em'; os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.endswith('.webp') and f[:-5] not in used: print('unused:', f)
    for k in used: shutil.copyfile(os.path.join(src, have[k]), f'{out}/{k}.webp')
    with open(root + '/js/emoji-list.js', 'w', encoding='utf-8') as f:
        f.write("/* נוצר אוטומטית ע״י tools/make-art.py: התמונות שיש ב-art/em */\nwindow.EMOJI_ART = '" + ' '.join(sorted(used)) + "';\n")
    print(len(used), 'pictures,', sum(os.path.getsize(f'{out}/{k}.webp') for k in used) // 1024, 'KB')

main(sys.argv[1])
