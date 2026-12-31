import { createServer } from "node:http"; import { readFileSync } from "node:fs";
const urls = JSON.parse(readFileSync("/tmp/cm/urls.json", "utf8")), kept = {};
createServer((q, s) => { let t = ""; q.on("data", (d) => { t += d; }); q.on("end", () => { const b = JSON.parse(t || "{}"), k = b.key, op = q.url.slice(1); const say = (c, v) => { s.writeHead(c, { "content-type": "application/json" }); s.end(JSON.stringify(v)); };
  if (op === "lookup") { const e = kept[k]; return say(200, e ? { hit: true, key: k, size: e.reduce((n, [, z]) => n + z, 0), pieces: e.map(([n, z]) => ({ url: urls.get[k][+n.slice(1)], size: z })) } : { hit: false }); }
  if (op === "begin") return say(urls.put[k] ? 200 : 400, urls.put[k] ? { ok: true } : { ok: false, why: "not measured" });
  if (op === "sign") return say(200, { ok: true, urls: b.names.map((n) => urls.put[k][+n.slice(1)] ?? "") });
  if (op === "finish") { kept[k] = b.pieces; return say(200, { ok: true, size: 0 }); }
  say(200, { ok: true }); }); }).listen(9100, "127.0.0.1");
