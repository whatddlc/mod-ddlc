// Digest pins identify the tested June 2023 EmeraldGreenR web port.
// The launcher serves executable files only after checking these digests.
export const digests = {
  "index.html": "ed353314e38a28debcfbf228ccfdc46e63709d9d14a71879c0582edb1f1e0584",
  "manifest.json": "67910995b79e072fe659cb85864faab2db349f61632a7d9c00dbd0450bb39e54",
  "renpy-pre.js": "c6213ecd28ecd89f5f35168376a8f4e9c7d3be80890f9b29a981599b26eb8089",
  "renpy.js": "296be9bb4edf0d8c18bc4108449200f26274bb193f422607a91b5fba116cb55e",
  "renpy.data": "d33d83ba58f777a1590a8b0bf061ec53af1a036371afcf4cddcd7f32ba1c3c48",
  "renpy.wasm": "f7262c6b201834500289688a12ae562b6dc0fea542e7d0f53150ebe97bbd3049",
  "game.zip": "c9fefd5dcb0568fad7665fdf47759ac9a430b811b9f170b644ab9b734272b223",
};

export function isPortFile(name) {
  return Object.hasOwn(digests, name) ||
    /^(?:game\/|icons\/)[\w /.,()!+&-]+\.(?:png|jpe?g)$/i.test(name) ||
    /^(?:web-presplash\.jpg|web-icon\.png)$/.test(name);
}

export function contentType(name) {
  if (name.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (name.endsWith(".wasm")) return "application/wasm";
  if (name.endsWith(".json")) return "application/json";
  if (/\.png$/i.test(name)) return "image/png";
  if (/\.jpe?g$/i.test(name)) return "image/jpeg";
  return "application/octet-stream";
}
