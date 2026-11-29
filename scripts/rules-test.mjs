// Unit tests for the shared market rules. Run: node --experimental-strip-types scripts/rules-test.mjs
import { sourceAllowed, bettingClosesAt, MIN_BET } from '../src/lib/rules.ts';
let fails = 0; const ok = (c, w) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${w}`); if (!c) fails++; };
ok(sourceAllowed('https://www.coingecko.com/en/coins/bitcoin'), 'CoinGecko allowed');
ok(sourceAllowed('https://finance.yahoo.com/quote/BTC-USD'), 'Yahoo Finance allowed');
ok(sourceAllowed('https://www.reuters.com/markets/'), 'Reuters allowed');
ok(sourceAllowed('https://www.bog.gov.gh/'), 'official Ghana government site allowed');
ok(sourceAllowed('https://www.weather.gov/'), 'official .gov site allowed');
ok(!sourceAllowed('https://coingecko.com.evil.example/en/coins/bitcoin'), 'look alike domain refused');
ok(!sourceAllowed('https://random-blog.example.net/post'), 'random blog refused');
ok(!sourceAllowed('http://www.coingecko.com/en/coins/bitcoin'), 'plain http refused');
ok(!sourceAllowed('https://yahoo.com/news'), 'only the finance part of Yahoo is allowed');
const c = Date.parse('2026-11-29T00:00:00Z');
ok(bettingClosesAt(c, c + 24 * 3600e3) === c + 24 * 3600e3 - 600e3, 'long market: betting closes 10 minutes before the deadline');
ok(bettingClosesAt(c, c + 6 * 60e3) === c + 4 * 60e3, 'six minute demo market: betting closes in the last third');
ok(MIN_BET === 1, 'smallest bet is 1');
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
