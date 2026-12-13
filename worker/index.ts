/**
 * The site is static assets. This Worker runs first only for /work/* (run_worker_first in
 * wrangler.jsonc), so the rest of the site is served exactly as before.
 *
 * Workers static assets answer a Range request with the whole file and a 200, and Safari won't
 * play a <video> from a server that does that: on an iPhone the case-study clips would sit on
 * their posters. So for the clips this Worker answers byte ranges itself, from the asset, and
 * hands every other request (the case-study pages themselves) straight back to the assets.
 *
 * Clips uploaded to Sanity are served by Sanity's CDN, which handles ranges on its own.
 */

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** One range in bytes: "bytes=0-1", "bytes=100-", or the last n bytes, "bytes=-500". */
const SINGLE_RANGE = /^bytes=(\d*)-(\d*)$/;

function respond(request: Request, status: number, headers: Headers, body: BodyInit | null) {
  headers.set('Accept-Ranges', 'bytes');
  return new Response(request.method === 'HEAD' ? null : body, { status, headers });
}

async function serveClip(request: Request, env: Env): Promise<Response> {
  const range = request.headers.get('Range');
  if (!range) {
    // A plain request: the asset as it is (conditional requests and 304s included), plus the
    // header that tells the browser it may ask for parts.
    const asset = await env.ASSETS.fetch(request);
    return respond(request, asset.status, new Headers(asset.headers), asset.body);
  }

  // The whole file, without the Range and conditional headers.
  const full = await env.ASSETS.fetch(new Request(request.url, { method: 'GET' }));
  if (full.status !== 200) return full;
  const headers = new Headers(full.headers);

  const match = SINGLE_RANGE.exec(range.trim());
  const ifRange = request.headers.get('If-Range');
  // Several ranges at once, a malformed one, or an If-Range for an older copy of the file: the
  // whole file, which the spec allows.
  if (!match || (match[1] === '' && match[2] === '') || (ifRange !== null && ifRange !== headers.get('ETag'))) {
    return respond(request, 200, headers, full.body);
  }

  const body = await full.arrayBuffer();
  const size = body.byteLength;
  let start: number;
  let end: number;
  if (match[1] === '') {
    start = Math.max(0, size - Number(match[2]));
    end = size - 1;
    if (Number(match[2]) === 0) start = size; // "bytes=-0" asks for nothing
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
    if (match[2] !== '' && Number(match[2]) < start) return respond(request, 200, headers, body); // reversed: ignore it
  }

  if (start >= size) {
    const none = new Headers({ 'Content-Range': `bytes */${size}` });
    return respond(request, 416, none, null);
  }

  headers.delete('Content-Encoding');
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return respond(request, 206, headers, body.slice(start, end + 1));
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const isClip = pathname.endsWith('.mp4') && (request.method === 'GET' || request.method === 'HEAD');
    return isClip ? serveClip(request, env) : env.ASSETS.fetch(request);
  },
};
