#!/usr/bin/env python3
"""Generates src/styles/light-auto.css: light-theme versions of the hard-coded dark Tailwind colours used inside
`.ref-dark` sections (the per-reference pages were built dark). Anything inside `.on-art` (painted art, the copper
stage, the shader hero) keeps its colours. Run after changing classes: python3 tools/gen-light.py"""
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
INK = (23 / 255, 18 / 255, 13 / 255)
def light_surface(L): return hls(36, .975 - L * .45, .32)
def map_color(kind, c, a):
    t = col(c); h, L, s = colorsys.rgb_to_hls(*t)
    if kind in ('bg', 'from', 'via', 'to'):
        if c == 'black' and a < 1 and kind == 'bg': return None          # overlays stay
        if not neutral(t): return None                                      # accents stay
        if c == 'white' and a < .5: return rgb((60 / 255, 40 / 255, 20 / 255), min(a * .9, .12))
        if L > .8: return rgb(hls(30, max(.07, 1 - L + .06), .14), a)       # light fills (buttons) become ink
        if L < .3: return rgb(light_surface(L), a)
        return rgb(hls(30, 1 - L, .1), a)
    if kind == 'text':
        if not neutral(t):
            return rgb(hls(h * 360, .33, min(s, .8)), a) if L > .5 else None
        if L >= .4: return rgb(hls(30, .08 + (1 - L) * .55, .16), a) if c != 'white' or a >= 1 else rgb(INK, max(a, .68))
        return None                                                         # dark text: handled in pairs
    # lines
    if not neutral(t): return None
    if c == 'white' or a < 1: return rgb((60 / 255, 40 / 255, 20 / 255), min(.09 + a * .4, .2))
    return rgb((60 / 255, 40 / 255, 20 / 255), .12)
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
    sel = f'[data-theme=light] .ref-dark {pre}{sel_cls}{tail}, [data-theme=light] .ref-dark{sel_cls}{tail}'
    decl = f'{prop}: {val};'
    if prop == 'border-color' and sel_cls.startswith('.divide'): sel = sel.replace(tail, tail + ' > :not(:last-child)')
    if prop.startswith('--tw-gradient'): decl += ''
    rules.setdefault(media, {})[sel] = decl
pairs = set()
for f in files:
    src = open(f).read()
    for m in TOK.finditer(src):
        vpre, kind, c, a = m.group(1), m.group(2), m.group(3), m.group(4)
        k = 'border' if kind.startswith('border') else kind
        if k == 'text' and vpre.endswith('placeholder:'): pass
        val = map_color(k, c, alpha(a))
        if val is None: continue
        full = m.group(0); variants = [v for v in vpre.split(':') if v]
        prop = PROP[k] if not kind.startswith('border-') else 'border-color'
        add(variants, '.' + esc(full), prop, val)
    # pairs: light neutral fill + dark neutral text on the same element -> flip the text to near white
    for cls in re.findall(r'className=(?:"([^"]+)"|\{`([^`]+)`\}|\{clsx\(([^)]*)\))', src):
        s = ' '.join(x for x in cls if x)
        toks = s.replace("'", ' ').split()
        bgs = [t for t in toks if re.fullmatch(r'bg-(white|\[#[0-9a-fA-F]{3,6}\])', t) and neutral(col(t[3:])) and colorsys.rgb_to_hls(*col(t[3:]))[1] > .8]
        tx = [t for t in toks if re.fullmatch(r'text-(black|\[#[0-9a-fA-F]{3,6}\])', t) and neutral(col(t[5:])) and colorsys.rgb_to_hls(*col(t[5:]))[1] < .3]
        for b in bgs:
            for t in tx: pairs.add((b, t))
# saturated fills: pick black or white text by luminance, so inherited (flipped) parent text never lands on them
for x in sorted(SAT):
    t = hexrgb(re.match(r'bg-\[#([0-9a-fA-F]+)\]', x).group(1)); lum = .2126 * t[0] ** 2.2 + .7152 * t[1] ** 2.2 + .0722 * t[2] ** 2.2
    if '/' in x: continue
    rules.setdefault(None, {})[f'[data-theme=light] .ref-dark .{esc(x)}:not(.on-art *)'] = 'color: ' + ('#0b0b0c' if lum > .18 else '#ffffff') + ';'
for b, t in sorted(pairs):
    add([], '.' + esc(b) + '.' + esc(t), 'color', 'rgb(250 247 242)')
out = ['/* AUTO-GENERATED by tools/gen-light.py. Do not edit by hand. */']
for media, rs in rules.items():
    body = '\n'.join(f'{s} {{ {d} }}' for s, d in sorted(rs.items()))
    out.append(f'@media {media} {{\n{body}\n}}' if media else body)
open(f'{ROOT}/src/styles/light-auto.css', 'w').write('\n'.join(out) + '\n')
print(sum(len(r) for r in rules.values()), 'rules,', len(pairs), 'pairs')
