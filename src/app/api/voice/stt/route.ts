import { withUser, ok, fail } from '@/lib/server/api';
import { env } from '@/lib/server/env';
export const runtime = 'nodejs';
export const maxDuration = 60;
// Speech to text. ElevenLabs Scribe first (docs: elevenlabs.io/docs/api-reference/speech-to-text/convert), Whisper on Groq if it is not set up.
export async function POST(req: Request) {
  return withUser(req, async () => {
    const form = await req.formData().catch(() => null);
    const file = form?.get('audio');
    if (!(file instanceof Blob) || file.size < 1000) return fail('We did not catch that. Hold the button and speak.');
    if (file.size > 8_000_000) return fail('That recording is too long. Keep it under a minute.');
    if (env.elevenKey) {
      const f = new FormData(); f.append('file', file, 'q.webm'); f.append('model_id', 'scribe_v1');
      const r = await fetch('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': env.elevenKey }, body: f });
      const j = await r.json().catch(() => null);
      if (r.ok && typeof j?.text === 'string') return ok({ text: j.text.trim(), by: 'ElevenLabs' });
    }
    if (env.groqKey) {
      const f = new FormData(); f.append('file', file, 'q.webm'); f.append('model', 'whisper-large-v3-turbo');
      const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${env.groqKey}` }, body: f });
      const j = await r.json().catch(() => null);
      if (r.ok && typeof j?.text === 'string') return ok({ text: j.text.trim(), by: 'Whisper' });
    }
    return fail('Voice is not available right now. Type your question instead.', 503);
  }, { write: true });
}
