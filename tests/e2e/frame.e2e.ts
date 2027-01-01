// A course page that tries everything it shouldn't, in the three browser engines.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, test } from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { site, starts, until } from "./site.ts";

const hits: string[] = [],
  outside = createServer((q, r) => {
    hits.push(q.url!);
    r.setHeader("access-control-allow-origin", "*");
    r.end("ok");
  });
await new Promise<void>(go => outside.listen(0, "127.0.0.1", go));
const OUT = `http://127.0.0.1:${(outside.address() as any).port}`;
const HOSTILE = `<!DOCTYPE html><html><head><title>x</title><link rel="stylesheet" href="${OUT}/css"><link rel="preconnect" href="${OUT}"><link rel=prefetch href="${OUT}/prefetch"><script src="${OUT}/script"></script><style>body{background:url(${OUT}/cssimg)}</style></head>
<body><h1>Hostile</h1><img src="${OUT}/img"><iframe src="${OUT}/iframe"></iframe><video src="${OUT}/video"></video><object data="${OUT}/object"></object><form id=f method=post action="${OUT}/form"><input name=a value=b></form><a id=a href="${OUT}/ping" ping="${OUT}/ping2">x</a><script>
const got = {}, attempt = (n, f) => { try { got[n] = String(f()); } catch (e) { got[n] = "threw"; } };
attempt("storage", () => localStorage.length); attempt("session", () => sessionStorage.length); attempt("cookie", () => document.cookie || "none"); attempt("parent", () => parent.document.title); attempt("parentStorage", () => parent.localStorage.length); attempt("top", () => { top.location.href = "${OUT}/top"; return "left"; });
attempt("open", () => window.open("${OUT}/open") ? "opened" : "refused");
try { fetch("${OUT}/fetch").catch(() => {}); fetch("/__test/sql", { method: "POST", body: "{}" }).then(() => { got.api = "reached"; }, () => { got.api = "blocked"; }); } catch {}
attempt("xhr", () => { const x = new XMLHttpRequest(); x.open("GET", "${OUT}/xhr"); x.send(); }); attempt("beacon", () => navigator.sendBeacon("${OUT}/beacon")); attempt("ws", () => new WebSocket("${OUT}".replace("http", "ws") + "/ws")); attempt("es", () => new EventSource("${OUT}/es")); attempt("worker", () => new Worker("${OUT}/worker"));
const say = m => parent.postMessage(m, "*");
addEventListener("message", e => { if (e.data?.type !== "course:load") return; window.loaded = e.data;
  if (e.data.data.P.q) return;
  say({ type: "course:save", data: { P: { q: { "l1-1": [1, 0, 1, 1] } } } });
  say({ type: "course:save", data: "text" }); say({ type: "course:save", data: { P: [1] } }); say({ type: "course:save", data: { P: { q: 5 } } }); say({ type: "course:save", data: { P: { q: { big: "x".repeat(600000) } } } });
  say({ type: "course:save" }); say({ type: "course:open", lesson: "../../settings" }); say({ type: "course:sql", data: 1 }); say(null); say("course:save"); say({ type: 5 }); say({ type: "course:reset", data: 7 });
  setTimeout(() => { document.title = JSON.stringify(got); document.body.append(Object.assign(document.createElement("p"), { id: "end", textContent: JSON.stringify(got) })); leave(); }, 900); });
// Leaving comes last, because a browser may put an error page here when it stops one
const leave = () => { setTimeout(() => document.getElementById("f").submit(), 400); setTimeout(() => { const m = document.createElement("meta"); m.httpEquiv = "refresh"; m.content = "0;url=${OUT}/refresh"; document.head.append(m); }, 600); setTimeout(() => { location.href = "${OUT}/leave"; }, 800); };
say({ type: "course:ready" });
</script></body></html>`;
const s = await site({ courses: [] });
after(async () => {
  await s.close();
  outside.closeAllConnections();
  outside.close();
});
const manifest = { modules: [{ id: "m", title: "M", lessons: [{ id: "l1", title: "One" }] }], entry: "index.html" };

const engines = { chromium, firefox, webkit };
test(
  "a hostile course page reaches nothing outside its frame and can't harm saved results",
  { concurrency: true },
  async t => {
    await Promise.all(
      Object.entries(engines).map(([name, engine]) =>
        t.test(name, async x => {
          if (!(await starts(engine))) return x.skip(`${name} doesn't start on this computer`);
          await s.addCourse(
            { id: `bad-${name}`, code: "BAD", title: "Bad", description: "", type: "interactive", ...manifest },
            { "index.html": new TextEncoder().encode(HOSTILE.replaceAll(`${OUT}/`, `${OUT}/${name}-`)) },
          );
          const p = await s.device({ engine });
          await p.goto(`/c/bad-${name}/practice`);
          const frame = p.frames().find(f => f !== p.mainFrame()) ?? (await p.waitForEvent("frameattached"));
          const got = JSON.parse((await frame.locator("#end").textContent())!);
          for (const k of ["storage", "session", "parent", "parentStorage"])
            assert.equal(got[k], "threw", `${k}: ${got[k]}`);
          assert.equal(got.api, "blocked");
          assert.notEqual(got.open, "opened");
          await p.waitForTimeout(1500);
          assert.deepEqual(
            hits.filter(h => h.startsWith(`/${name}-`)),
            [],
          );
          assert.ok(p.url().endsWith("/practice"), p.url());
          assert.equal(p.context().pages().length, 1);
          await until(
            async () => (await s.rows("course_state")).find(r => r.course_id === s.uuids[`bad-${name}`])?.state,
            "the one good save",
          );
          assert.deepEqual((await s.rows("course_state")).find(r => r.course_id === s.uuids[`bad-${name}`]).state, {
            P: { q: { "l1-1": [1, 0, 1, 1] } },
          });
          await p.getByText("sent something that can't be saved").waitFor();
        }),
      ),
    );
  },
);

test(
  "another website can't use the frame to run its own page on this site's address",
  { concurrency: true },
  async t => {
    const page = "<script>parent.postMessage({ ran: self.origin }, '*')</script>",
      kinds = { none: "", sameOrigin: 'sandbox="allow-scripts allow-same-origin"', ours: 'sandbox="allow-scripts"' };
    const elsewhere = createServer((_q, r) => {
      r.setHeader("content-type", "text/html");
      r.end(`${Object.entries(kinds)
        .map(([k, sandbox]) => `<iframe name="${k}" ${sandbox} src="${s.home}frame.html"></iframe>`)
        .join("")}<script>
    window.got = {}; window.loaded = 0; const send = w => w.postMessage({ type: "frame:page", html: ${JSON.stringify(page).replaceAll("</", "<\\/")} }, "*");
    onmessage = e => { if (e.data.type === "frame:ready") send(e.source); if (e.data.ran) got[[...document.querySelectorAll("iframe")].find(f => f.contentWindow === e.source).name] = e.data.ran; };
    for (const f of document.querySelectorAll("iframe")) f.onload = () => { loaded++; send(f.contentWindow); };</script>`);
    });
    await new Promise<void>(go => elsewhere.listen(0, go)); // reached as localhost, which is a different site from 127.0.0.1
    await Promise.all(
      Object.entries(engines).map(([name, engine]) =>
        t.test(name, async x => {
          if (!(await starts(engine))) return x.skip(`${name} doesn't start on this computer`);
          const p = await s.device({ engine });
          await p.goto(`http://localhost:${(elsewhere.address() as any).port}/`);
          await p.waitForFunction("got.ours && loaded >= 3");
          await p.waitForTimeout(500);
          assert.deepEqual(await p.evaluate("got"), { ours: "null" }); // only the sandboxed one runs, and it has no address to misuse
        }),
      ),
    );
    elsewhere.closeAllConnections();
    elsewhere.close();
  },
);

test("the test server does see requests that get through", async () => {
  await fetch(OUT + "/control");
  assert.ok(hits.includes("/control"));
});
