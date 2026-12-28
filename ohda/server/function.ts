// عهدة المشتريات: التحقق من رابط الموظف ثم القراءة والحفظ. كل موظف يرى عهده فقط.
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CORS = { "access-control-allow-origin": "https://waelhefnawy34-crypto.github.io", "access-control-allow-headers": "content-type,x-ohda-key", "access-control-allow-methods": "GET,POST,OPTIONS", "vary": "origin" };
const reply = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "content-type": "application/json" } });
const sb = (path: string, init: RequestInit = {}) => fetch(URL_ + path, { ...init, headers: { apikey: KEY, authorization: "Bearer " + KEY, "content-type": "application/json", ...(init.headers || {}) } });
const must = async (r: Response) => { if (!r.ok) throw new Error("upstream " + r.status + " " + await r.text()); return r; };
const rows = async (path: string, init?: RequestInit) => (await must(await sb("/rest/v1/" + path, init))).json();
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const COLL = /^(custodies|invoices)$/, ID = /^[a-z0-9]{6,40}$/, PHOTO = /^[0-9a-f-]{36}\/[0-9a-f-]{36}$/;

// قراءة الصورة عبر خدمة ohda-reader في حساب المالك على Cloudflare (الحد المجاني، بلا مفاتيح). هي تتحقق من الرابط أيضا.
const READER = "https://ohda-reader.archive-6edd2afd.workers.dev/", READS_PER_DAY = 250;

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const key = req.headers.get("x-ohda-key") || "";
    if (!/^[A-Za-z0-9_-]{32,64}$/.test(key)) return reply({ code: "bad_link" }, 401);
    const [me] = await rows(`ohda_links?token_hash=eq.${await sha(key)}&active=is.true&select=id,name,role`);
    if (!me) return reply({ code: "bad_link" }, 401);
    const owner = me.role === "owner", mine = owner ? "" : `&link_id=eq.${me.id}`;
    const op = new URL(req.url).searchParams.get("op");

    if (op === "upload") {
      const body = new Uint8Array(await req.arrayBuffer());
      if (body.length > 5242880 || body[0] !== 0xff || body[1] !== 0xd8) return reply({ code: "invalid_argument" }, 400);
      const id = `${me.id}/${crypto.randomUUID()}`;
      await must(await sb("/storage/v1/object/ohda/" + id, { method: "POST", body, headers: { "content-type": "image/jpeg" } }));
      return reply({ id });
    }
    const q = await req.json();
    if (op === "photo") {
      if (!PHOTO.test(q.id) || (!owner && !q.id.startsWith(me.id + "/"))) return reply({ code: "invalid_argument" }, 400);
      const r = await must(await sb("/storage/v1/object/ohda/" + q.id));
      return new Response(r.body, { headers: { ...CORS, "content-type": "image/jpeg", "cache-control": "private, max-age=86400" } });
    }
    if (op === "unphoto") {
      if (!PHOTO.test(q.id) || (!owner && !q.id.startsWith(me.id + "/"))) return reply({ code: "invalid_argument" }, 400);
      await must(await sb("/storage/v1/object/ohda/" + q.id, { method: "DELETE", body: "{}" }));
      return reply({});
    }
    if (op === "me") return reply({ name: me.name, role: me.role, reader: true });
    if (op === "read") {
      const im = q.images;
      if (!Array.isArray(im) || !im.length || im.length > 4 || im.some((b) => typeof b !== "string" || !b.startsWith("/9j/") || !/^[A-Za-z0-9+/=]+$/.test(b)) || im.join("").length > 8e6) return reply({ code: "invalid_argument" }, 400);
      if (await rows("rpc/ohda_count_read", { method: "POST", body: "{}" }) > READS_PER_DAY) return reply({ code: "rate_limited" }, 429);
      const r = await must(await fetch(READER, { method: "POST", signal: AbortSignal.timeout(60000), headers: { "x-ohda-key": key, "content-type": "application/json" }, body: JSON.stringify({ images: im }) }));
      return reply(await r.json());
    }
    if (op === "list") {
      if (!COLL.test(q.coll)) return reply({ code: "invalid_argument" }, 400);
      const out: unknown[] = [];
      for (let from = 0; ; from += 1000) {
        const l = await rows(`ohda_docs?coll=eq.${q.coll}${mine}&select=id,data&order=id&limit=1000&offset=${from}`);
        out.push(...l); if (l.length < 1000) break;
      }
      return reply({ docs: out });
    }
    if (op === "set" || op === "delete") {
      if (!COLL.test(q.coll) || !ID.test(q.id)) return reply({ code: "invalid_argument" }, 400);
      const at = `ohda_docs?coll=eq.${q.coll}&id=eq.${q.id}`, [old] = await rows(at + "&select=link_id,data");
      if (old && !owner && old.link_id !== me.id) return reply({ code: "invalid_argument" }, 403);
      if (op === "delete") { if (old) await must(await sb("/rest/v1/" + at, { method: "DELETE" })); return reply({}); }
      if (!q.data || typeof q.data !== "object" || Array.isArray(q.data) || JSON.stringify(q.data).length > 262144) return reply({ code: "invalid_argument" }, 400);
      let link = old?.link_id ?? me.id;
      if (q.coll === "invoices") { // الفاتورة تتبع صاحب العهدة
        if (!ID.test(q.data.custodyId)) return reply({ code: "invalid_argument" }, 400);
        const [c] = await rows(`ohda_docs?coll=eq.custodies&id=eq.${q.data.custodyId}&select=link_id`);
        if (!c || (!owner && c.link_id !== me.id)) return reply({ code: "invalid_argument" }, 403);
        link = c.link_id;
      }
      await must(await sb("/rest/v1/ohda_docs?on_conflict=coll,id", { method: "POST", headers: { prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ coll: q.coll, id: q.id, link_id: link, data: q.data, updated_at: new Date().toISOString() }) }));
      return reply({});
    }
    if (owner && op === "links") return reply({ links: await rows("ohda_links?role=eq.employee&select=id,name,token,active&order=created_at") });
    if (owner && op === "addlink") {
      const name = String(q.name || "").trim().slice(0, 60); if (!name) return reply({ code: "invalid_argument" }, 400);
      const token = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, "-").replace(/\//g, "_");
      await must(await sb("/rest/v1/ohda_links", { method: "POST", body: JSON.stringify({ name, token, token_hash: await sha(token) }) }));
      return reply({ token });
    }
    if (owner && op === "stoplink") {
      if (!/^[0-9a-f-]{36}$/.test(q.id)) return reply({ code: "invalid_argument" }, 400);
      await must(await sb(`/rest/v1/ohda_links?id=eq.${q.id}&role=eq.employee`, { method: "PATCH", body: JSON.stringify({ active: !!q.active }) }));
      return reply({});
    }
    return reply({ code: "invalid_argument" }, 400);
  } catch (e) { console.error(e); return reply({ code: "unavailable" }, 500); }
}
Deno.serve(handle);
