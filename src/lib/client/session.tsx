'use client';
import { createContext, useContext, type ReactNode } from 'react';
import { useApi } from './api';

export type Me = {
  signedIn: true;
  user: { id: string; email: string | null; name: string | null; provider: string | null; since: string; seat: string; wallet: string | null; pollarWallet: string | null; avatar?: string; hasPhoto?: boolean; avatarChoice?: string | null };
  signsWith: 'solflare' | 'ticket-wallet'; balance: string; seatBalance: string; musdcBalance?: string; usdcMint?: string; walletSol: number | null; practiceFunded: boolean; activeSessions: number;
  moves: { kind: string; amount: string; sig: string | null; created_at: string }[];
};
type Ctx = { me: Me | undefined; loading: boolean; signedIn: boolean; reload: () => Promise<void> };
const SessionCtx = createContext<Ctx>({ me: undefined, loading: true, signedIn: false, reload: async () => {} });

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, loading, reload } = useApi<Me | { signedIn: false }>('/api/me', { refreshMs: 20000 });
  const me = data && data.signedIn ? data : undefined;
  return <SessionCtx.Provider value={{ me, loading, signedIn: !!me, reload }}>{children}</SessionCtx.Provider>;
}
export const useSession = () => useContext(SessionCtx);
