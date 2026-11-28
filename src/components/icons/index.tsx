/* Fair Call icon set. One grammar, taken from the Tally mark:
   - 24px grid, 2px live area, strokes 1.9 with round caps (the Tally bars are pill-ended),
   - corners radius 3 to 6 (the Tally tile is rx 18 of 64, so ~ 0.28 of the shape),
   - duotone: the shape is currentColor, ONE meaningful part is the lit accent (the Tally cap), with a soft glow.
   Exported under the same names the app used before, so swapping the import is the only change. */
import type { SVGProps, ReactNode } from 'react';
import clsx from 'clsx';

type P = SVGProps<SVGSVGElement> & { strokeWidth?: number | string; glow?: boolean; size?: number };
const A = 'var(--icon-accent, var(--lit, #4ade80))';

function make(name: string, draw: (a: { a: string }) => ReactNode) {
  function Icon({ className, strokeWidth = 1.9, glow = true, size, style, ...rest }: P) {
    return (
      <svg viewBox="0 0 24 24" width={size ?? 24} height={size ?? 24} fill="none" stroke="currentColor" strokeWidth={strokeWidth}
        strokeLinecap="round" strokeLinejoin="round" aria-hidden className={clsx('fci shrink-0', glow && 'fci-glow', className)} style={style} {...rest}>
        {draw({ a: A })}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}
/* accent group helper */
const L = ({ children }: { children: ReactNode }) => <g className="fci-a" stroke={A}>{children}</g>;
const LF = ({ children }: { children: ReactNode }) => <g className="fci-a" fill={A} stroke="none">{children}</g>;

/* ---- direction ---- */
export const ArrowRight = make('ArrowRight', () => <><path d="M4.5 12h14" /><path d="M13 6.5 18.5 12 13 17.5" /></>);
export const ArrowLeft = make('ArrowLeft', () => <><path d="M19.5 12h-14" /><path d="M11 6.5 5.5 12l5.5 5.5" /></>);
export const ArrowUpRight = make('ArrowUpRight', () => <><path d="M7 17 17 7" /><path d="M9 7h8v8" /></>);
export const ArrowDownLeft = make('ArrowDownLeft', () => <><path d="M17 7 7 17" /><path d="M15 17H7V9" /></>);
export const ChevronRight = make('ChevronRight', () => <path d="m9.5 6 6 6-6 6" />);
export const ChevronLeft = make('ChevronLeft', () => <path d="m14.5 6-6 6 6 6" />);
export const ChevronDown = make('ChevronDown', () => <path d="m6 9.5 6 6 6-6" />);
export const ExternalLink = make('ExternalLink', () => <><path d="M19 13.5V17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h3.5" /><L><path d="M14 4h6v6M20 4l-8 8" /></L></>);
export const ArrowUp = make('ArrowUp', () => <><path d="M12 19.5V5" /><L><path d="M6 11l6-6 6 6" /></L></>);
export const Pencil = make('Pencil', () => <><path d="M4.5 19.5l1-4.2L15.8 5a2.2 2.2 0 0 1 3.2 3.1L8.7 18.5z" /><L><path d="M13.6 7.2l3.2 3.2" /></L></>);
export const Undo2 = make('Undo2', () => <><path d="M5 9h9.5a4.5 4.5 0 0 1 0 9H9" /><L><path d="M9 5 5 9l4 4" /></L></>);
export const RotateCcw = make('RotateCcw', () => <><path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4" /><L><path d="M4.5 4v4.5H9" /></L></>);
export const RotateCw = make('RotateCw', () => <><path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4" /><L><path d="M19.5 4v4.5H15" /></L></>);

/* ---- marks ---- */
export const Check = make('Check', () => <path d="m5 12.5 4.5 4.5L19 7.5" />);
export const X = make('X', () => <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />);
export const Plus = make('Plus', () => <path d="M12 5v14M5 12h14" />);
export const Menu = make('Menu', () => <><path d="M4.5 7h15M4.5 12h15" /><L><path d="M4.5 17h9" /></L></>);
export const Square = make('Square', () => <rect x="6" y="6" width="12" height="12" rx="3.5" fill="currentColor" stroke="none" />);
export const CheckCircle2 = make('CheckCircle2', () => <><rect x="3.5" y="3.5" width="17" height="17" rx="6" /><L><path d="m8.2 12.3 2.6 2.6 5-5.4" /></L></>);
export const XCircle = make('XCircle', () => <><rect x="3.5" y="3.5" width="17" height="17" rx="6" /><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6" /></>);
export const AlertCircle = make('AlertCircle', () => <><rect x="3.5" y="3.5" width="17" height="17" rx="6" /><path d="M12 7.8v5" /><circle cx="12" cy="16.2" r=".6" fill="currentColor" /></>);
export const HelpCircle = make('HelpCircle', () => <><rect x="3.5" y="3.5" width="17" height="17" rx="6" /><path d="M9.6 9.6a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.9.7-.9 1.3v.4" /><L><circle cx="12" cy="16.6" r=".6" fill={A} /></L></>);

/* ---- app tabs (Tally DNA: pill bars, one lit cap) ---- */
export const LayoutGrid = make('LayoutGrid', ({ a }) => <><rect x="4" y="9" width="4.5" height="11" rx="2.25" /><rect x="9.75" y="5" width="4.5" height="15" rx="2.25" /><rect x="15.5" y="12" width="4.5" height="8" rx="2.25" /><LF><rect x="9.75" y="5" width="4.5" height="4.5" rx="2.25" fill={a} /></LF></>);
export const PlusCircle = make('PlusCircle', () => <><rect x="3.5" y="3.5" width="17" height="17" rx="6" /><path d="M8 12h8" /><L><path d="M12 8v8" /></L></>);
export const Ticket = make('Ticket', () => <><path d="M4 8a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v8a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2Z" /><L><path d="M14.5 8.5v1.2M14.5 11.4v1.2M14.5 14.3v1.2" /></L></>);
export const ShieldCheck = make('ShieldCheck', () => <><path d="M12 3.5 19 6v5.5c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9V6Z" /><L><path d="m8.8 12.2 2.3 2.3 4.2-4.6" /></L></>);
export const ShieldAlert = make('ShieldAlert', () => <><path d="M12 3.5 19 6v5.5c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9V6Z" /><path d="M12 8.5v4" /><circle cx="12" cy="15.6" r=".6" fill="currentColor" /></>);
export const UserRound = make('UserRound', () => <><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></>);
export const Users = make('Users', () => <><circle cx="9" cy="9" r="3.5" /><path d="M3 19.5a6 6 0 0 1 12 0" /><L><path d="M15.5 5.8a3.5 3.5 0 0 1 0 6.4M18 14a6 6 0 0 1 3 5.5" /></L></>);

/* ---- money and records ---- */
export const Wallet = make('Wallet', ({ a }) => <><rect x="3.5" y="5.5" width="17" height="13" rx="4.5" /><path d="M3.5 9.5h12" /><LF><rect x="14.5" y="11.5" width="6" height="4" rx="2" fill={a} /></LF></>);
export const Receipt = make('Receipt', () => <><path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4Z" /><path d="M9 12h6M9 15h4" /><L><path d="M9 8h6" /></L></>);
export const Trophy = make('Trophy', () => <><path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0Z" /><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13.5V17" /><L><path d="M8.5 20h7" /></L></>);
export const Gift = make('Gift', () => <><rect x="4" y="9" width="16" height="11" rx="3.5" /><path d="M4 13h16" /><L><path d="M12 9v11M12 9c-1-3-5-4-5-1.6C7 9 12 9 12 9Zm0 0c1-3 5-4 5-1.6C17 9 12 9 12 9Z" /></L></>);
export const Landmark = make('Landmark', () => <><path d="M4 9.5 12 4.5l8 5" /><path d="M6.5 11v6M10 11v6M14 11v6M17.5 11v6" /><L><path d="M4 20h16" /></L></>);
export const KeyRound = make('KeyRound', () => <><circle cx="8.5" cy="12" r="4" /><path d="M12.5 12H20M17 12v3" /><L><circle cx="8.5" cy="12" r="1" fill={A} /></L></>);
export const Copy = make('Copy', () => <><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="3.5" /><path d="M15.5 5.5A2.5 2.5 0 0 0 13 4H7a3 3 0 0 0-3 3v6a2.5 2.5 0 0 0 1.5 2.3" /></>);
export const Share2 = make('Share2', () => <><circle cx="17.5" cy="6" r="2.5" /><circle cx="17.5" cy="18" r="2.5" /><path d="m8.6 10.8 6.7-3.6M8.6 13.2l6.7 3.6" /><L><circle cx="6.5" cy="12" r="2.5" /></L></>);
export const LogIn = make('LogIn', () => <><path d="M14 4h3a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-3" /><L><path d="M4 12h10M10.5 8.5 14 12l-3.5 3.5" /></L></>);
export const LogOut = make('LogOut', () => <><path d="M10 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h3" /><L><path d="M10 12h10M16.5 8.5 20 12l-3.5 3.5" /></L></>);

/* ---- referee and proof ---- */
export const Lock = make('Lock', ({ a }) => <><rect x="4.5" y="10" width="15" height="10.5" rx="4" /><path d="M8 10V7.5a4 4 0 0 1 8 0V10" /><LF><rect x="11" y="13" width="2" height="4.5" rx="1" fill={a} /></LF></>);
export const Fingerprint = make('Fingerprint', () => <><path d="M6.5 17.5c.6-1.5 1-3.3 1-5.5a4.5 4.5 0 0 1 9 0c0 2.6-.3 4.8-1 6.8" /><path d="M4.5 9.5a8 8 0 0 1 15 0" /><L><path d="M12 12c0 3-.6 5.6-1.8 8" /></L></>);
export const Gavel = make('Gavel', ({ a }) => <><rect x="9.2" y="3" width="6" height="9" rx="3" transform="rotate(45 12.2 7.5)" /><path d="m10 11.5-6 6" /><LF><rect x="12" y="18.5" width="8.5" height="2.5" rx="1.25" fill={a} /></LF></>);
export const Scale = make('Scale', () => <><path d="M12 4v16M8 20h8M5 7h14" /><path d="m5 7-2.5 6a2.5 2.5 0 0 0 5 0Zm14 0-2.5 6a2.5 2.5 0 0 0 5 0Z" /><L><circle cx="12" cy="4.5" r="1.4" fill={A} /></L></>);
export const ScrollText = make('ScrollText', () => <><rect x="5" y="3.5" width="14" height="17" rx="4" /><path d="M9 12h6M9 15.5h4" /><L><path d="M9 8.5h6" /></L></>);
export const Search = make('Search', () => <><circle cx="10.5" cy="10.5" r="6" /><L><path d="m15 15 4.5 4.5" /></L></>);
export const SearchX = make('SearchX', () => <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 4.5 4.5" /><L><path d="m8.6 8.6 3.8 3.8M12.4 8.6l-3.8 3.8" /></L></>);
export const MessageSquareText = make('MessageSquareText', () => <><path d="M4 7.5a3.5 3.5 0 0 1 3.5-3.5h9A3.5 3.5 0 0 1 20 7.5v6a3.5 3.5 0 0 1-3.5 3.5H10l-4.5 3.5V17A3.5 3.5 0 0 1 4 13.5Z" /><path d="M8.5 12.5h4.5" /><L><path d="M8.5 9h7" /></L></>);
export const Clock = make('Clock', () => <><rect x="3.5" y="3.5" width="17" height="17" rx="8.5" /><L><path d="M12 7.5V12l3 2" /></L></>);
export const CalendarClock = make('CalendarClock', ({ a }) => <><rect x="3.5" y="5" width="17" height="15.5" rx="4.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><LF><rect x="7" y="13" width="4" height="4" rx="1.5" fill={a} /></LF></>);

/* ---- voice, make, misc ---- */
export const Mic = make('Mic', ({ a }) => <><rect x="8.5" y="3" width="7" height="12" rx="3.5" /><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V21" /><LF><path d="M8.5 6.5a3.5 3.5 0 0 1 7 0V8h-7Z" fill={a} /></LF></>);
export const Volume2 = make('Volume2', () => <><path d="M4 9.5h3l5-4v13l-5-4H4Z" /><L><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></L></>);
export const Wand2 = make('Wand2', () => <><path d="M4 20 14.5 9.5" /><L><path d="m14.5 9.5 2 2M17 3v3M15.5 4.5h3M20 8.5v2M19 9.5h2" /></L></>);
export const Sparkles = make('Sparkles', () => <><path d="M10 4c.6 3.4 2.6 5.4 6 6-3.4.6-5.4 2.6-6 6-.6-3.4-2.6-5.4-6-6 3.4-.6 5.4-2.6 6-6Z" /><L><path d="M18 14.5c.3 1.6 1.2 2.5 2.5 2.8-1.3.3-2.2 1.2-2.5 2.7-.3-1.5-1.2-2.4-2.5-2.7 1.3-.3 2.2-1.2 2.5-2.8Z" /></L></>);
export const Lightbulb = make('Lightbulb', () => <><path d="M8.5 15.5A6 6 0 1 1 15.5 15.5V17a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 8.5 17Z" /><path d="M10 21h4" /><L><path d="M10.5 11.5 12 13l1.5-1.5" /></L></>);
export const Trash2 = make('Trash2', () => <><path d="M4.5 7h15M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2" /><path d="M6.5 7l.8 11.2A2.5 2.5 0 0 0 9.8 20.5h4.4a2.5 2.5 0 0 0 2.5-2.3L17.5 7" /></>);
export const Smartphone = make('Smartphone', () => <><rect x="6" y="2.5" width="12" height="19" rx="4" /><L><path d="M10.5 18h3" /></L></>);
export const Globe = make('Globe', () => <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><L><path d="M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5Z" /></L></>);
export const Sun = make('Sun', () => <><circle cx="12" cy="12" r="4" /><L><path d="M12 2.8v1.8M12 19.4v1.8M2.8 12h1.8M19.4 12h1.8M5.5 5.5l1.3 1.3M17.2 17.2l1.3 1.3M5.5 18.5l1.3-1.3M17.2 6.8l1.3-1.3" /></L></>);
export const Moon = make('Moon', () => <><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" /><L><path d="M16.5 4v3M15 5.5h3" /></L></>);
export const CloudSun = make('CloudSun', () => <><path d="M7.5 19.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.6 3.3 3.3 0 0 1-.6 6.4Z" /><L><path d="M5.5 8.5a3.5 3.5 0 0 1 4.8-4.2M3 7.5l1 .3M6.6 3l.3 1" /></L></>);
export const TrendingUp = make('TrendingUp', () => <><path d="m3.5 17 6-6 4 4 7-7" /><L><path d="M15 8h5.5v5.5" /></L></>);
export const Bolt = make('Bolt', () => <><L><path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12Z" /></L></>);
export const Eye = make('Eye', () => <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><L><circle cx="12" cy="12" r="2.8" /></L></>);

/* Glass icon tile, the way the references present icons (Anuar tools grid, Libraries.dev floating tiles, Kinetics tiles). */
export function IconTile({ children, className, tone = 'glass' }: { children: ReactNode; className?: string; tone?: 'glass' | 'lit' | 'solid' }) {
  return <span className={clsx('fci-tile', tone === 'lit' && 'fci-tile-lit', tone === 'solid' && 'fci-tile-solid', className)}>{children}</span>;
}
