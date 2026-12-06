import type { ReactNode } from 'react';
import { splitPricedTitle } from './pricedTitle';

export { splitPricedTitle, pricedTitleString, USD_PRICE_RE, type TitlePart } from './pricedTitle';

/** Visible typography for a ticket title or question. Tight parent tracking cannot eat the decimal. */
export function TitleText({ text }: { text: string }): ReactNode {
  return splitPricedTitle(text).map((p, i) =>
    p.type === 'price' ? (
      <span key={i} className="whitespace-nowrap tracking-normal">
        ${p.dollars}<span className="inline-block px-[0.07em]">.</span>{p.cents}
      </span>
    ) : (
      <span key={i}>{p.value}</span>
    ),
  );
}

/** Two-tone title used on Fair Call heroes and market cards, with prices kept intact. */
export function twoTone(q: string, dimClass = 'opacity-60'): ReactNode {
  const w = q.split(' ');
  const h = Math.ceil(w.length / 2);
  const head = w.slice(0, h).join(' ');
  const tail = w.slice(h).join(' ');
  return (
    <>
      <TitleText text={head} />
      {tail ? (
        <>
          {' '}
          <span className={dimClass}>
            <TitleText text={tail} />
          </span>
        </>
      ) : null}
    </>
  );
}
