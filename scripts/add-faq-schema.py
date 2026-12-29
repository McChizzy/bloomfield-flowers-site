#!/usr/bin/env python3
"""Add FAQs and FAQPage structured data to the static landing pages in public/.

Run from the repo root:  python3 scripts/add-faq-schema.py
Safe to re-run: everything it adds sits between <!-- faq-...:start --> / <!-- faq-...:end --> markers
and is replaced on each run.

- Pages with a hand-written FAQ (<div class="faq-item"><h3>Q</h3><p>A</p></div>) get FAQPage JSON-LD
  built from exactly that visible text (Google requires the markup to match the page).
- Port Harcourt pages, which had no FAQ, get a short PH FAQ section plus the matching JSON-LD.
Edit PH_FAQS below to change the Port Harcourt answers.
"""
import html, json, re
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent.parent / 'public'

PH_FAQS = [
    ('Do you deliver flowers the same day in Port Harcourt?',
     'Yes. Same-day delivery in Port Harcourt is available for confirmed orders placed before 2pm, and we arrange it with you on WhatsApp (+234 701 120 3325). For any other day, order online and choose your delivery date at checkout.'),
    ('Which areas of Port Harcourt do you deliver to?',
     'Port Harcourt Town (Old Township), Old GRA, New GRA, Eastern Bypass, D-Line, Trans Amadi, Woji, Rumuola, Peter Odili Road and nearby areas, plus farther communities such as Eliozu, Rumuokoro, Choba and Airport Road. Areas further out are confirmed before you pay.'),
    ('How much is flower delivery in Port Harcourt?',
     'Delivery is ₦5,000 for most of the city and ₦6,000 for farther areas such as Eliozu, Rumuokoro and Ada George. We confirm the exact fee before you pay.'),
    ('Can I send flowers to Port Harcourt from abroad?',
     'Yes. Order on bloomfieldflowers.ng from anywhere and pay online by card. Add the recipient’s phone number so the rider can reach them on arrival.'),
    ('How much do your bouquets cost?',
     'Bouquets start from ₦45,000. Shop by budget on our website, or ask us on WhatsApp for a custom bouquet.'),
]

def block(name, content):
    return f'<!-- faq-{name}:start -->\n{content}\n<!-- faq-{name}:end -->'

def put(s, name, content, before):
    """Replace an existing marked block, or insert a new one before the given tag."""
    pat = re.compile(rf'<!-- faq-{name}:start -->.*?<!-- faq-{name}:end -->', re.S)
    new = block(name, content)
    if pat.search(s):
        return pat.sub(lambda _: new, s)
    i = s.rindex(before) if before == '</main>' else s.index(before)
    return s[:i] + new + '\n' + s[i:]

def text(fragment):
    return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', fragment))).strip()

def schema(faqs):
    data = {'@context': 'https://schema.org', '@type': 'FAQPage',
            'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faqs]}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>'

PH_SECTION = '''<section class="section faq-ph">
      <h2>Port Harcourt delivery questions</h2>
      <div class="grid">
''' + '\n'.join(f'        <div class="card"><h3>{html.escape(q)}</h3><p>{html.escape(a)}</p></div>' for q, a in PH_FAQS) + '''
      </div>
    </section>'''

for page in sorted(PUBLIC.glob('*.html')):
    s = page.read_text()
    original = s
    if 'port-harcourt' in page.name:
        s = put(s, 'ph-section', PH_SECTION, '</main>')
        faqs = PH_FAQS
    else:
        faqs = [(text(q), text(a)) for q, a in re.findall(r'<div class="faq-item">\s*<h3>(.*?)</h3>\s*<p>(.*?)</p>\s*</div>', s, re.S)]
    if not faqs:
        continue
    s = put(s, 'schema', schema(faqs), '</head>')
    if s != original:
        page.write_text(s)
        print(f'{page.name}: {len(faqs)} FAQs')
