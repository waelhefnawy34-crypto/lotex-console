// قارئ مستندات العهدة على Cloudflare Workers AI. يحتاج ربط AI باسم AI فقط، بلا مفاتيح.
// يتحقق من رابط الموظف عبر دالة ohda في Supabase قبل كل قراءة، ولا يخزن الصور.
const ORIGIN = "https://waelhefnawy34-crypto.github.io", OHDA = "https://mvlkaespqqofjzdrvxgf.supabase.co/functions/v1/ohda?op=me";
const CORS = { "access-control-allow-origin": ORIGIN, "access-control-allow-headers": "content-type,x-ohda-key", "access-control-allow-methods": "POST,OPTIONS", "vary": "origin" };
const PROMPT = `__PROMPT__`;
const FIELDS = ["invoice_number", "vendor", "total", "vat", "date"];
const reply = (b, status = 200) => Response.json(b, { status, headers: CORS });
export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (req.method !== "POST") return reply({ code: "invalid_argument" }, 405);
    try {
      const key = req.headers.get("x-ohda-key") || "";
      if (!/^[A-Za-z0-9_-]{32,64}$/.test(key)) return reply({ code: "bad_link" }, 401);
      const me = await fetch(OHDA, { method: "POST", headers: { "x-ohda-key": key, "content-type": "application/json" }, body: "{}" });
      if (!me.ok) return reply({ code: "bad_link" }, 401);
      if (+req.headers.get("content-length") > 9e6) return reply({ code: "invalid_argument" }, 413);
      const { images: im } = await req.json();
      if (!Array.isArray(im) || !im.length || im.length > 4 || im.some((b) => typeof b !== "string" || !b.startsWith("/9j/"))) return reply({ code: "invalid_argument" }, 400);
      const content = [...im.map((b) => ({ type: "image_url", image_url: { url: "data:image/jpeg;base64," + b } })), { type: "text", text: PROMPT }];
      const r = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", { messages: [{ role: "user", content }], max_completion_tokens: 400, temperature: 0, chat_template_kwargs: { enable_thinking: false } });
      const text = String(r.choices[0].message.content), o = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
      const out = { readable: o.readable !== false };
      for (const k of FIELDS) out[k] = o[k] == null ? null : String(o[k]).slice(0, 120);
      return reply({ ...out, unsure: FIELDS }); // كل الحقول تُراجع قبل الحفظ
    } catch (e) { console.error(e?.message); return reply({ code: "unavailable" }, 502); }
  },
};
