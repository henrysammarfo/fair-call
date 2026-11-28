'use client';
import { useEffect, useRef } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Supabase Realtime: the server broadcasts after every bet and verdict; open screens refresh at once.
// Without the public Supabase keys this is a no-op and the screens fall back to polling.
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
let client: SupabaseClient | null = null;
const sb = () => (client ??= createClient(URL_, ANON, { auth: { persistSession: false, autoRefreshToken: false } }));

export const liveOn = !!(URL_ && ANON);

/** Calls onUpdate whenever the topic gets a broadcast. Topic is `market:<slug>` or `markets`. */
export function useLive(topic: string | null, onUpdate: (payload: Record<string, unknown>) => void) {
  const cb = useRef(onUpdate);
  cb.current = onUpdate;
  useEffect(() => {
    if (!liveOn || !topic) return;
    const ch = sb().channel(topic, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'update' }, (m) => cb.current((m.payload ?? {}) as Record<string, unknown>))
      .subscribe();
    return () => { sb().removeChannel(ch); };
  }, [topic]);
}
