#!/usr/bin/env python3
"""Make the 640px "-card.webp" copies used by the shop grid, homepage and cart.

Run from the repo root after adding or replacing a product's main photo:
    node --input-type=module -e "import {products} from './src/catalog.js'; console.log(JSON.stringify([...new Set(products.map(p => p.image))]))" > /tmp/imgs.json
    python3 scripts/make-card-images.py /tmp/imgs.json
"""
import json, sys
from PIL import Image

for url in json.load(open(sys.argv[1])):
    if not url.endswith('.webp'):
        continue
    src = 'public' + url
    dst = src[:-5] + '-card.webp'
    im = Image.open(src)
    w, h = im.size
    if w > 640:
        im = im.resize((640, round(h * 640 / w)), Image.LANCZOS)
    im.save(dst, 'WEBP', quality=78, method=6)
    print(dst)
