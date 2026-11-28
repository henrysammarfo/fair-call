import { Bricolage_Grotesque } from 'next/font/google';
import './lab.css';
const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap', axes: ['opsz', 'wdth'] });
export default function LabLayout({ children }: { children: React.ReactNode }) {
  return <div className={`lab ${display.variable}`}>{children}</div>;
}
