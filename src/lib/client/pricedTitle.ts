/** Dollar amounts written as $56.75 in ticket titles. */
export const USD_PRICE_RE = /\$\d+\.\d{2}/g;

export type TitlePart = { type: 'text'; value: string } | { type: 'price'; dollars: string; cents: string };

/** Split a title so each $X.XX can be rendered without the decimal collapsing. */
export function splitPricedTitle(text: string): TitlePart[] {
  const parts: TitlePart[] = [];
  const re = /\$(\d+)\.(\d{2})/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) });
    parts.push({ type: 'price', dollars: m[1], cents: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) });
  return parts.length ? parts : [{ type: 'text', value: text }];
}

/** Rebuild the title string. Display must keep the decimal; never $5675. */
export function pricedTitleString(text: string): string {
  return splitPricedTitle(text).map((p) => (p.type === 'price' ? `$${p.dollars}.${p.cents}` : p.value)).join('');
}
