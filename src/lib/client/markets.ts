'use client';
import { useApi } from './api';
import { listOf, type Ticket, type MarketList } from './types';
/** Live tickets in Fair Call's list shape. One request, filtered on the client (the list is small). */
export function useMarkets(status = 'open', category = 'All', q = '', refreshMs = 30000) {
  const r = useApi<{ tickets: Ticket[] }>('/api/tickets', { refreshMs });
  return { ...r, data: listOf(r.data?.tickets, status, category, q) as MarketList | undefined, tickets: r.data?.tickets };
}
