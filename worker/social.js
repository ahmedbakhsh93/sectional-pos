// SECTIONAL – Instagram auto-poster (Cloudflare Worker, free plan)
//
// Flow: the owner drops a photo/video in the content inbox → Claude edits it, writes the
// caption + 5 hashtags → sends it here → this worker posts it to Instagram at the planned time.
//
//   POST /post     (Authorization: Bearer POST_KEY)
//                  JSON { media: base64, type: "image"|"video", caption, at?: ISO time }
//                  → stores the file, queues the post (posts right away if `at` is missing or past)
//   GET  /queue    (Authorization: Bearer POST_KEY) → the queue and what happened to each post
//   GET  /m/<id>   public file link that Instagram downloads from (random, unguessable id)
//
// Cloudflare settings (Worker → Settings):
//   Variables and Secrets:  IG_TOKEN  (Secret) Instagram long-lived access token
//                           POST_KEY  (Secret) any long password; the same one is saved for Claude
//   Bindings:               KV namespace, variable name  KV
//   Triggers → Cron:        */10 * * * *
// The token is refreshed by the worker itself every week (it lasts 60 days), so set it once.

const G = 'https://graph.instagram.com/v23.0';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const out = (o, s = 200) => new Response(JSON.stringify(o, null, 1), { status: s, headers: { 'content-type': 'application/json' } });

    // --- public file for Instagram to fetch
    const m = url.pathname.match(/^\/m\/([a-f0-9]{32})\.(jpg|mp4)$/);
    if (m && req.method === 'GET') {
      const f = await env.KV.get('f:' + m[1], 'arrayBuffer');
      if (!f) return new Response('gone', { status: 404 });
      return new Response(f, { headers: { 'content-type': m[2] === 'jpg' ? 'image/jpeg' : 'video/mp4' } });
    }

    // --- everything else needs the key
    const key = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!env.POST_KEY || key !== env.POST_KEY) return out({ error: 'auth' }, 401);

    if (url.pathname === '/queue' && req.method === 'GET') {
      const list = await env.KV.list({ prefix: 'q:' });
      const items = await Promise.all(list.keys.map(k => env.KV.get(k.name, 'json')));
      return out(items.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1)));
    }

    if (url.pathname === '/post' && req.method === 'POST') {
      let b;
      try { b = await req.json(); } catch (e) { return out({ error: 'bad json' }, 400); }
      const type = b.type === 'video' ? 'video' : 'image';
      if (!b.media || !b.caption) return out({ error: 'media and caption are required' }, 400);
      const bin = Uint8Array.from(atob(b.media), c => c.charCodeAt(0));
      if (bin.length > 24_000_000) return out({ error: 'file too large (max 24MB)' }, 413);
      const id = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
      const ext = type === 'video' ? 'mp4' : 'jpg';
      await env.KV.put('f:' + id, bin, { expirationTtl: 60 * 60 * 24 * 14 });
      const at = b.at && !isNaN(Date.parse(b.at)) ? new Date(b.at).toISOString() : new Date().toISOString();
      const item = { id, type, caption: String(b.caption).slice(0, 2200), at, file: `${url.origin}/m/${id}.${ext}`, state: 'queued', ref: b.ref || '' };
      await env.KV.put('q:' + id, JSON.stringify(item), { expirationTtl: 60 * 60 * 24 * 30 });
      if (Date.parse(at) <= Date.now() + 60_000) await step(env, item);
      return out(item);
    }
    return out({ error: 'not found' }, 404);
  },

  async scheduled(evt, env, ctx) {
    ctx.waitUntil(run(env));
  },
};

async function run(env) {
  await refreshToken(env);
  const list = await env.KV.list({ prefix: 'q:' });
  for (const k of list.keys) {
    const item = await env.KV.get(k.name, 'json');
    if (item && (item.state === 'queued' || item.state === 'processing') && Date.parse(item.at) <= Date.now()) await step(env, item);
  }
}

async function token(env) { return (await env.KV.get('tok')) || env.IG_TOKEN; }

async function refreshToken(env) {
  const last = +(await env.KV.get('tokAt')) || 0;
  if (Date.now() - last < 7 * 864e5) return;
  const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(await token(env))}`);
  const j = await r.json().catch(() => ({}));
  if (j.access_token) { await env.KV.put('tok', j.access_token); await env.KV.put('tokAt', String(Date.now())); }
}

// One step of a post: create the media container, then publish once Instagram has processed it.
async function step(env, item) {
  const tok = await token(env);
  const save = () => env.KV.put('q:' + item.id, JSON.stringify(item), { expirationTtl: 60 * 60 * 24 * 30 });
  const ig = async (path, params, method = 'POST') => {
    const body = new URLSearchParams({ ...params, access_token: tok });
    const r = method === 'GET' ? await fetch(`${G}/${path}?${body}`) : await fetch(`${G}/${path}`, { method, body });
    return r.json().catch(() => ({}));
  };
  try {
    if (!item.user) {
      const me = await ig('me', { fields: 'user_id,username' }, 'GET');
      if (!me.user_id) throw new Error('token: ' + JSON.stringify(me.error || me));
      item.user = me.user_id; item.username = me.username;
    }
    if (!item.container) {
      const p = item.type === 'video'
        ? { media_type: 'REELS', video_url: item.file, caption: item.caption, share_to_feed: 'true' }
        : { image_url: item.file, caption: item.caption };
      const c = await ig(`${item.user}/media`, p);
      if (!c.id) throw new Error('container: ' + JSON.stringify(c.error || c));
      item.container = c.id; item.state = 'processing'; await save();
    }
    const st = await ig(item.container, { fields: 'status_code' }, 'GET');
    if (st.status_code === 'ERROR' || st.status_code === 'EXPIRED') throw new Error('instagram processing: ' + st.status_code);
    if (st.status_code && st.status_code !== 'FINISHED') { await save(); return; } // video still processing; next cron tries again
    const pub = await ig(`${item.user}/media_publish`, { creation_id: item.container });
    if (!pub.id) throw new Error('publish: ' + JSON.stringify(pub.error || pub));
    const link = await ig(pub.id, { fields: 'permalink' }, 'GET');
    Object.assign(item, { state: 'posted', postedAt: new Date().toISOString(), media: pub.id, permalink: link.permalink || '' });
    await save();
    await env.KV.delete('f:' + item.id);
  } catch (e) {
    item.tries = (item.tries || 0) + 1;
    item.error = String(e.message || e).slice(0, 500);
    if (item.tries >= 3) item.state = 'failed';
    await save();
  }
}
