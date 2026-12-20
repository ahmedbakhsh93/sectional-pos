// SECTIONAL – WhatsApp sender (Cloudflare Worker, free plan)
// The POS calls this with the signed-in staff member's Firebase token. The worker:
//   1) asks Firestore (with that token) whether the caller is an active staff member,
//   2) reads the invoice by number to get the customer's phone and name (never trusts the browser for them),
//   3) sends the approved WhatsApp template through YCloud.
// Settings in Cloudflare (Worker → Settings → Variables and Secrets):
//   YCLOUD_KEY  (Secret)  the YCloud API key — never put it in this file
//   FROM        (Text)    +966555095147
//   PROJECT     (Text)    sectional-pos
//   ORIGIN      (Text)    https://ahmedbakhsh93.github.io

const YC = 'https://api.ycloud.com/v2';
// if a template is not approved yet, the older one is sent instead
const FALLBACK = { order_delivered_v2: 'order_delivered' };
const KINDS = { invoice: 'invoice_receipt', ready: 'order_ready', delivered: 'order_delivered_v2', quote: 'quote_offer', refund: 'refund_done' };

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ORIGIN,
      'Access-Control-Allow-Headers': 'authorization,content-type',
      'Access-Control-Allow-Methods': 'POST,OPTIONS',
    };
    const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'content-type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return out({ error: 'method' }, 405);

    // --- who is calling: Firestore itself checks the token's signature when we read with it
    const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    let uid;
    try { const p = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); uid = JSON.parse(atob(p + '='.repeat((4 - p.length % 4) % 4))).user_id; } catch (e) {}
    if (!uid) return out({ error: 'auth' }, 401);
    const fsBase = `https://firestore.googleapis.com/v1/projects/${env.PROJECT}/databases/(default)/documents`;
    const auth = { authorization: 'Bearer ' + tok };
    const staff = await fetch(`${fsBase}/staff/${uid}`, { headers: auth });
    if (!staff.ok) return out({ error: 'auth' }, 401);
    const sf = (await staff.json()).fields || {};
    if (!(sf.active && sf.active.booleanValue)) return out({ error: 'auth' }, 403);

    // --- what to send
    let body;
    try { body = await req.json(); } catch (e) { return out({ error: 'bad request' }, 400); }
    // a template can be swapped without code: e.g. variable TPL_DELIVERED = order_delivered_v2 (the one with the Google review button)
    const tpl = (KINDS[body.kind] && env['TPL_' + String(body.kind).toUpperCase()]) || KINDS[body.kind], no = parseInt(body.no, 10);
    if (!tpl || !(no > 0)) return out({ error: 'bad request' }, 400);

    // --- the invoice, read with the caller's own permissions
    const q = await fetch(`${fsBase}:runQuery`, {
      method: 'POST', headers: { ...auth, 'content-type': 'application/json' },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: body.kind === 'quote' ? 'quotes' : 'invoices' }], where: { fieldFilter: { field: { fieldPath: 'no' }, op: 'EQUAL', value: { integerValue: String(no) } } }, limit: 1 } }),
    });
    const rows = q.ok ? await q.json() : [];
    const doc = rows[0] && rows[0].document;
    if (!doc) return out({ error: 'invoice not found' }, 404);
    const f = doc.fields, val = k => { const v = f[k] || {}; return v.stringValue ?? v.integerValue ?? v.doubleValue ?? ''; };
    const phone = String(val('phone')).replace(/\D/g, '');
    if (!/^05\d{8}$/.test(phone)) return out({ error: 'no valid mobile on this invoice' }, 422);
    const to = '+966' + phone.slice(1);
    const name = String(val('name') || 'عميلنا').trim().split(/\s+/)[0];
    const total = Number(val('total') || 0).toFixed(2);

    // --- build the template
    const txt = t => ({ type: 'text', text: String(t) });
    let components;
    if (body.kind === 'invoice' || body.kind === 'quote') {
      if (!body.pdf || body.pdf.length > 3_000_000) return out({ error: 'pdf missing or too large' }, 400);
      const bin = Uint8Array.from(atob(body.pdf), c => c.charCodeAt(0));
      const fd = new FormData();
      const fname = (body.kind === 'quote' ? 'SECTIONAL-Q' : 'SECTIONAL-') + no + '.pdf';
      fd.append('file', new Blob([bin], { type: 'application/pdf' }), fname);
      const up = await fetch(`${YC}/whatsapp/media/${encodeURIComponent(env.FROM)}/upload`, { method: 'POST', headers: { 'X-API-Key': env.YCLOUD_KEY }, body: fd });
      const media = await up.json().catch(() => ({}));
      if (!up.ok || !media.id) return out({ error: 'upload failed', detail: media }, 502);
      components = [
        { type: 'header', parameters: [{ type: 'document', document: { id: media.id, filename: fname } }] },
        { type: 'body', parameters: body.kind === 'quote' ? [txt(name), txt('Q-' + no), txt(total), txt(String(val('until')).slice(0, 10) || '-')] : [txt(name), txt(no), txt(total)] },
      ];
    } else if (body.kind === 'refund') {
      // the latest refund on the invoice, read from Firestore (never from the browser)
      const rs = ((f.refunds || {}).arrayValue || {}).values || [];
      const last = rs.length && rs[rs.length - 1].mapValue ? rs[rs.length - 1].mapValue.fields || {} : null;
      if (!last) return out({ error: 'no refund on this invoice' }, 422);
      const amt = Number((last.a || {}).integerValue ?? (last.a || {}).doubleValue ?? 0).toFixed(2);
      // YCloud numbers variables in the order they appear: the amount comes before the invoice number in refund_done
      components = [{ type: 'body', parameters: [txt(name), txt(amt), txt(no), txt((last.m || {}).stringValue || '-')] }];
    } else if (body.kind === 'ready') {
      components = [{ type: 'body', parameters: [txt(name), txt(no)] }];
    } else {
      components = [{ type: 'body', parameters: [txt(no)] }];
    }

    const post = name => fetch(`${YC}/whatsapp/messages/sendDirectly`, {
      method: 'POST', headers: { 'X-API-Key': env.YCLOUD_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ from: env.FROM, to, type: 'template', template: { name, language: { code: 'ar' }, components }, externalId: `${no}-${body.kind}` }),
    });
    let send = await post(tpl);
    let res = await send.json().catch(() => ({}));
    if (!send.ok && FALLBACK[tpl]) { send = await post(FALLBACK[tpl]); res = await send.json().catch(() => ({})); }
    if (!send.ok) return out({ error: 'send failed', detail: res }, 502);
    return out({ ok: true, id: res.id, status: res.status });
  },
};
