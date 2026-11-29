#!/usr/bin/env python3
"""Generates src/styles/dark-auto.css: dark-theme versions of the hard-coded light Tailwind colours used inside
`.ref-light` sections (bets, proof, login, about, the landing proof board were built light). Mirror of gen-light.py.
`.on-art` keeps its colours. Run after changing classes: python3 tools/gen-dark.py"""
import re, glob, colorsys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = [f for f in glob.glob(f'{ROOT}/src/**/*.tsx', recursive=True) if '/lab/' not in f]
VAR = r'(?:(?:hover|group-hover|focus-visible|focus-within|placeholder|sm|md|lg|max-sm):)*'
TOK = re.compile(r'(?<![\w\-:\[])(' + VAR + r')(bg|text|ring|border|border-[trblxy]|divide|outline|from|via|to)-(white|black|\[#[0-9a-fA-F]{3,8}\])(?:/(\d+|\[\.?\d+\]))?(?![\w\-\[])')
def hexrgb(h):
    h = h.strip('[]#')
    if len(h) in (3, 4): h = ''.join(c * 2 for c in h[:3])
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def col(c): return (1, 1, 1) if c == 'white' else (0, 0, 0) if c == 'black' else hexrgb(c)
def alpha(a):
    if a is None: return 1.0
    a = a.strip('[]'); return float(a) if a.startswith('.') else int(a) / 100
def rgb(t, a=1.0):
    r, g, b = (round(x * 255) for x in t)
    return f'rgb({r} {g} {b} / {a:.3g})' if a < 1 else f'rgb({r} {g} {b})'
def hls(h, l, s): return colorsys.hls_to_rgb(h / 360, l, s)
def neutral(t): h, l, s = colorsys.rgb_to_hls(*t); return s < .2 or (max(t) - min(t)) < .12
def map_color(kind, c, a):
    t = col(c); h, L, s = colorsys.rgb_to_hls(*t)
    if kind in ('bg', 'from', 'via', 'to'):
        if not neutral(t): return None
        if c == 'black' and a < 1: return rgb((1, 1, 1), min(a, .14))          # light-page tints become white tints
        if c == 'white' and a < 1: return rgb((1, 1, 1), min(a * .08, .08))
        if L > .8: return rgb(hls(240, .085 + (1 - L) * .9, .04), a)           # light cards become raised dark
        if L < .3: return rgb(hls(240, .93 - L * .3, .05), a)                  # dark buttons become light
        return rgb(hls(240, 1 - L, .05), a)
    if kind == 'text':
        if not neutral(t):
            return rgb(hls(h * 360, .7, min(s, .85)), a) if L < .5 else None
        if L < .62: return rgb(hls(240, min(.96, .97 - L * .62), .05), a)
        return None                                                            # light text: handled in pairs
    if not neutral(t): return None
    if c == 'black' or L < .5 or a < 1: return rgb((1, 1, 1), min(.06 + a * .4, .14))
    return rgb((1, 1, 1), .1)
def esc(s): return re.sub(r'([^a-zA-Z0-9_-])', r'\\\1', s)
PROP = {'bg': 'background-color', 'text': 'color', 'ring': '--tw-ring-color', 'border': 'border-color', 'divide': 'border-color', 'outline': 'outline-color',
        'from': '--tw-gradient-from', 'via': '--tw-gradient-via', 'to': '--tw-gradient-to'}
MEDIA = {'sm': '(min-width: 640px)', 'md': '(min-width: 768px)', 'lg': '(min-width: 1024px)', 'max-sm': '(max-width: 639.98px)'}
rules = {}
SAT = set()
for f in files:
    for m in re.finditer(r'(?<![\w\-:\[])bg-\[#([0-9a-fA-F]{3,8})\](?:/(?:\d+|\[\.?\d+\]))?', open(f).read()):
        if not neutral(hexrgb(m.group(1))): SAT.add(m.group(0))
KEEP = ':not(:is(' + ', '.join(['[class*="bg-gradient"]', '[class*="bg-[var(--"]', '[style*="background"]'] + ['.' + esc(x) for x in sorted(SAT)]) + '))'
def add(variants, sel_cls, prop, val, extra=''):
    if prop == 'color': extra += KEEP
    media = None; pre = ''; post = ''; pseudo = ''
    for v in variants:
        if v in MEDIA: media = MEDIA[v]
        elif v == 'hover': post += ':hover'
        elif v == 'focus-visible': post += ':focus-visible'
        elif v == 'focus-within': post += ':focus-within'
        elif v == 'group-hover': pre = '.group:hover '
        elif v == 'placeholder': pseudo = '::placeholder'
    tail = f'{post}:not(.on-art):not(.on-art *){extra}{pseudo}'
    sel = f'[data-theme=dark] .ref-light {pre}{sel_cls}{tail}, [data-theme=dark] .ref-light{sel_cls}{tail}'
    if prop == 'border-color' and sel_cls.startswith('.divide'): sel = sel.replace(tail, tail + ' > :not(:last-child)')
    rules.setdefault(media, {})[sel] = f'{prop}: {val};'
pairs = set()
for f in files:
    src = open(f).read()
    for m in TOK.finditer(src):
        vpre, kind, c, a = m.group(1), m.group(2), m.group(3), m.group(4)
        k = 'border' if kind.startswith('border') else kind
        val = map_color(k, c, alpha(a))
        if val is None: continue
        variants = [v for v in vpre.split(':') if v]
        prop = PROP[k] if not kind.startswith('border-') else 'border-color'
        add(variants, '.' + esc(m.group(0)), prop, val)
    # pairs: dark neutral fill + light text on the same element -> text becomes near black
    for cls in re.findall(r'className=(?:"([^"]+)"|\{`([^`]+)`\}|\{clsx\(([^)]*)\))', src):
        s = ' '.join(x for x in cls if x)
        toks = s.replace("'", ' ').split()
        bgs = [t for t in toks if re.fullmatch(r'bg-(black|\[#[0-9a-fA-F]{3,6}\])', t) and neutral(col(t[3:])) and colorsys.rgb_to_hls(*col(t[3:]))[1] < .3]
        tx = [t for t in toks if re.fullmatch(r'text-(white|\[#[0-9a-fA-F]{3,6}\])', t) and neutral(col(t[5:])) and colorsys.rgb_to_hls(*col(t[5:]))[1] > .8]
        for b in bgs:
            for t in tx: pairs.add((b, t))
for b, t in sorted(pairs):
    add([], '.' + esc(b) + '.' + esc(t), 'color', 'rgb(11 11 12)')
out = ['/* AUTO-GENERATED by tools/gen-dark.py. Do not edit by hand. */']
for media, rs in rules.items():
    body = '\n'.join(f'{s} {{ {d} }}' for s, d in sorted(rs.items()))
    out.append(f'@media {media} {{\n{body}\n}}' if media else body)
open(f'{ROOT}/src/styles/dark-auto.css', 'w').write('\n'.join(out) + '\n')
print(sum(len(r) for r in rules.values()), 'rules,', len(pairs), 'pairs')
