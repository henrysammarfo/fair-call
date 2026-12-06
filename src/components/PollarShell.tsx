'use client';
import { PollarProvider, type PollarConfig } from '@pollar/react';
import '@pollar/react/styles.css';
import { useEffect, useState, type ReactNode } from 'react';

// Pollar is mounted only on the screens that use it (sign in, and your money page), so other pages load faster.
const pollarKey = process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY ?? '';
const POLLAR_CONFIG_URL = 'https://sdk.api.pollar.xyz/v3/applications/config';
const TICKET_LOGO = 'https://ticket-fun.vercel.app/icon.svg';

/** Dashboard still says Fair Call (application.name). Overlay name + logo here so the login modal says Ticket. */
function brandAsTicket(cfg: PollarConfig): PollarConfig {
  return {
    ...cfg,
    application: { ...cfg.application, name: 'Ticket' },
    styles: { ...cfg.styles, modalTitle: 'Ticket', logoUrl: TICKET_LOGO },
  };
}

/* Used until /applications/config returns, and if the fetch fails. Keep login methods in sync with the live dashboard. */
const FALLBACK: PollarConfig = brandAsTicket({
  application: { name: 'Ticket', network: 'testnet', chains: ['SOLANA'] },
  styles: {
    theme: 'light',
    accentColor: '#005DB4',
    emailEnabled: true,
    embeddedWallets: true,
    providers: { google: true, discord: false, x: false, github: false, apple: false },
  },
});

export function PollarShell({ children }: { children: ReactNode }) {
  const [appConfig, setAppConfig] = useState<PollarConfig>(FALLBACK);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(POLLAR_CONFIG_URL, {
          headers: { 'x-pollar-api-key': pollarKey, Accept: 'application/json' },
        });
        const data = await res.json();
        if (!cancelled && data?.content?.application) setAppConfig(brandAsTicket(data.content));
      } catch {
        /* Keep the Ticket fallback. The dashboard name stays Fair Call until it is renamed there. */
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return <PollarProvider client={{ apiKey: pollarKey, stellarNetwork: 'testnet' }} appConfig={appConfig}>{children}</PollarProvider>;
}
