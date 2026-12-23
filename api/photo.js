/* Keeps the optional photo of the two of them, in a private Vercel Blob store.
   Until a store is connected to the project, the game hides the photo button.
   GET  /api/photo          204 when photos can be saved, 404 when they cannot
   GET  /api/photo?id=...   the picture
   POST /api/photo          a JPEG in the body, answers { id } */
import { randomBytes } from 'node:crypto';
import { get, put } from '@vercel/blob';

const MAX_BYTES = 400_000, KEEP_DAYS = 30;
const isReady = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const pathOf = id => `photos/${id}.jpg`;
const answer = status => new Response(null, { status, headers: { 'cache-control': 'no-store' } });

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id');
  if (id === null) return answer(isReady() ? 204 : 404);
  if (!isReady() || !/^[\w-]{12}$/.test(id)) return answer(404);

  const photo = await get(pathOf(id), { access: 'private' });
  if (!photo?.stream) return answer(404);
  return new Response(photo.stream, {
    headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=86400, s-maxage=86400' },
  });
}

export async function POST(request) {
  if (!isReady()) return answer(404);
  // Only the game's own page may upload
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) return answer(403);
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return answer(413);

  const body = Buffer.from(await request.arrayBuffer());
  if (body.length > MAX_BYTES) return answer(413);
  if (body.length < 4 || body.readUIntBE(0, 3) !== 0xffd8ff) return answer(415);      // every JPEG starts like this

  const id = randomBytes(9).toString('base64url');
  await put(pathOf(id), body, { access: 'private', contentType: 'image/jpeg', ttlDays: KEEP_DAYS });
  return Response.json({ id });
}
