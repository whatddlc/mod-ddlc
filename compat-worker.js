import { readGame } from "./local-game.js";
import { isPortFile, contentType } from "./port-files.js";
import { zipEntryStream } from "./zip.js";

const base = new URL(self.registration.scope);
const virtualRoot = new URL("web-port/", base).pathname;
let activeRecord;

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("message", event => {
  if (event.data === "reload-local-game" || event.data?.type === "reload-local-game") {
    activeRecord = event.data.record ? Promise.resolve(event.data.record) : undefined;
    event.ports[0]?.postMessage("ready");
  }
});

async function getGameRecord() {
  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const launchers = clients.filter(client => new URL(client.url).pathname === base.pathname);
  const records = await Promise.all(launchers.map(client => new Promise(resolve => {
    const channel = new MessageChannel();
    const timeout = setTimeout(() => {
      channel.port1.close();
      resolve(null);
    }, 1500);
    channel.port1.onmessage = event => {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(event.data);
    };
    client.postMessage("request-session-game", [channel.port2]);
  })));
  return records.find(Boolean) ?? await readGame();
}

async function respond(request, name) {
  const record = await (activeRecord ??= getGameRecord());
  if (!record) {
    if (request.mode === "navigate") return Response.redirect(new URL("#play", base), 302);
    return new Response("Choose your web-port ZIP before starting.", { status: 404 });
  }
  if (name === "index.html") {
    const wardrobeUrl = new URL("jewlid-wardrobe.js", base);
    wardrobeUrl.searchParams.set("v", record.patchVersion);
    const html = record.html.replace("</body>", `<script src="${wardrobeUrl.pathname}${wardrobeUrl.search}"></script></body>`);
    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'self' blob: data:; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none';",
      },
    });
  }
  const headers = {
    "Content-Type": contentType(name),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
  const entry = record.entries.get(name);
  if (name === "game.zip") {
    headers["Content-Type"] = "application/zip";
    headers["Content-Length"] = record.gameZip.size;
    return new Response(request.method === "HEAD" ? null : record.gameZip.stream(), { headers });
  }
  if (!entry || !isPortFile(name)) return new Response("File unavailable.", { status: 404 });
  headers["Content-Length"] = entry.size;
  const stream = request.method === "HEAD" ? null : await zipEntryStream(record.archive, entry);
  return new Response(stream, { headers });
}

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(virtualRoot)) return;
  if (!["GET", "HEAD"].includes(event.request.method)) return;
  const name = decodeURIComponent(url.pathname.slice(virtualRoot.length)) || "index.html";
  event.respondWith(respond(event.request, name).catch(() =>
    new Response("The local game files couldn't be read. Import the web-port ZIP again.", { status: 500 })));
});
