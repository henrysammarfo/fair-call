import { fail, handle, sameOrigin } from '@/lib/server/api';
import { env } from '@/lib/server/env';
export const runtime = 'nodejs';
export const maxDuration = 30;
// Text to speech with ElevenLabs (docs: elevenlabs.io/docs/api-reference/text-to-speech/convert). Used to read a verdict out loud.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403);
  return handle(async () => {
    const b = await req.json().catch(() => null);
    const text = String(b?.text ?? '').slice(0, 600);
    if (text.length < 3) return fail('Nothing to read.');
    if (!env.elevenKey) return fail('voice-off', 503);
    const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/JBFqnCBsd6RMkjVDRZzb?output_format=mp3_44100_64', {
      method: 'POST', headers: { 'xi-api-key': env.elevenKey, 'content-type': 'application/json' },
      body: JSON.stringify({ text, model_id: 'eleven_flash_v2_5' }),
    });
    if (!r.ok) return fail('voice-off', 503);
    return new Response(r.body, { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' } });
  });
}
