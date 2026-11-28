'use client';
import { useRef, useState } from 'react';
import clsx from 'clsx';
import { Mic, Square } from '@/components/icons';
import { useToast } from './Toast';

/** Tap to talk. Sends the recording to our server, which uses ElevenLabs (Whisper as a backup). */
export function VoiceButton({ onText }: { onText: (t: string) => void }) {
  const [state, setState] = useState<'idle' | 'rec' | 'busy'>('idle');
  const rec = useRef<MediaRecorder | null>(null);
  const toast = useToast();
  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream); const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setState('busy');
        try {
          const f = new FormData(); f.append('audio', new Blob(chunks, { type: r.mimeType || 'audio/webm' }));
          const res = await fetch('/api/voice/stt', { method: 'POST', body: f });
          const j = await res.json();
          if (!res.ok) throw new Error(j.error);
          onText(j.text);
        } catch (e) { toast((e as Error).message || 'Voice did not work. Type instead.', 'bad'); } finally { setState('idle'); }
      };
      rec.current = r; r.start(); setState('rec');
      setTimeout(() => { if (r.state === 'recording') r.stop(); }, 30000);
    } catch { toast('Allow the microphone to speak your question.', 'bad'); }
  }
  return (
    <button type="button" onClick={() => (state === 'rec' ? rec.current?.stop() : state === 'idle' ? start() : null)}
      aria-label={state === 'rec' ? 'Stop recording' : 'Say your question'} aria-pressed={state === 'rec'}
      className={clsx('press relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full', state === 'rec' ? 'prism bg-raised text-ink' : 'bg-raised text-ink-2 hover:text-ink')}>
      {state === 'rec' ? <Square className="relative size-4" fill="currentColor" /> : state === 'busy' ? <span className="relative font-mono text-[10px] uppercase">…</span> : <Mic className="relative size-5" />}
    </button>
  );
}
