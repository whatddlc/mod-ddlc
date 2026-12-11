import { openZip, zipEntryBlob, appendZipEntries } from "./zip.js";
import { readGame, storeGame, removeGame } from "./local-game.js";
import { digests, isPortFile } from "./port-files.js";

const fileInput = document.querySelector("#port-zip");
const status = document.querySelector("#import-status");
const launch = document.querySelector("#launch");
const heroPlay = document.querySelector("#hero-play");
const setup = document.querySelector("#setup");
const remove = document.querySelector("#remove-files");
const patchVersion = "wali-story-routes-26";
const poseMembers = ["jewlid", "ash", "milo", "kit", "rory", "jewlid_classic", "aura", "bitchash", "kai", "finn", "remy"];
const patchFiles = [
  "eg_ren_bonus.rpy", "eg_ren_bonus.rpyc", "eg_ren_sprite.webp",
  "eg_ren_flustered.webp", "eg_ren_pleased.webp",
  ...["reading", "flustered", "pleased", "guarded", "worried", "delighted"]
    .map(pose => `eg_ren_uniform_${pose}.webp`),
  "eg_cast_expansion.rpy", "eg_cast_expansion.rpyc",
  "eg_wali_branding.rpy", "eg_wali_branding.rpyc", "eg_wali_logo.png",
  "eg_full_body_poses.rpy", "eg_full_body_poses.rpyc",
  "eg_advance.rpy",
  "eg_advance.rpyc",
  "eg_cast_cutscenes.rpy",
  "eg_cast_cutscenes.rpyc",
  "eg_asherlid.rpy",
  "eg_asherlid.rpyc",
  "eg_mr_aura.rpy",
  "eg_mr_aura.rpyc",
  ...["eg_new_routes", "eg_sidequest_route", "eg_buffering_route", "eg_wifi_route"]
    .flatMap(script => [`${script}.rpy`, `${script}.rpyc`]),
  "eg_portraits/ash_007.webp",
  "eg_portraits/ash_011.webp",
  "eg_portraits/ash_026.webp",
  "eg_portraits/ash_125.webp",
  "eg_portraits/ash_closeup_1.webp",
  "eg_portraits/ash_closeup_2.webp",
  "eg_portraits/ash_closeup_3.webp",
  "eg_portraits/aura_full.webp",
  "eg_portraits/bitchash_close.webp",
  "eg_portraits/bitchash_full.webp",
  "eg_portraits/jewlid_052.webp",
  "eg_portraits/jewlid_063.webp",
  "eg_portraits/jewlid_072.webp",
  "eg_portraits/jewlid_093.webp",
  "eg_portraits/jewlid_133.webp",
  "eg_portraits/jewlid_classic_052.webp",
  "eg_portraits/jewlid_classic_063.webp",
  "eg_portraits/jewlid_classic_072.webp",
  "eg_portraits/jewlid_classic_093.webp",
  "eg_portraits/jewlid_classic_133.webp",
  "eg_portraits/kit_011.webp",
  "eg_portraits/kit_051.webp",
  "eg_portraits/kit_063.webp",
  "eg_portraits/kit_125.webp",
  "eg_portraits/milo_011.webp",
  "eg_portraits/milo_051.webp",
  "eg_portraits/milo_063.webp",
  "eg_portraits/milo_133.webp",
  "eg_portraits/milo_closeup_1.webp",
  "eg_portraits/milo_closeup_2.webp",
  "eg_portraits/milo_closeup_3.webp",
  "eg_portraits/rory_closeup_1.webp",
  "eg_portraits/rory_closeup_2.webp",
  "eg_portraits/rory_closeup_3.webp",
  ...["ash", "milo", "kit", "rory"].flatMap(member =>
    ["idle", "react"].map(pose => `eg_cast_${member}_${pose}.webp`)),
];
const patchArchives = [
  { file: "Meet-Jewlid-Web-Mod.zip", members: patchFiles },
  ...poseMembers.map(member => ({
    file: `Meet-Jewlid-Poses-${member}.zip`,
    members: Array.from({ length: 200 }, (_, pose) =>
      `eg_poses/${member}_${String(pose).padStart(3, "0")}.webp`),
  })),
];
const registerPwa = '<script>navigator.serviceWorker&&(navigator.serviceWorker.controller||navigator.serviceWorker.register("./service-worker.js",{updateViaCache:"all"}))</script>';
const supportedSource = "Choose the original EmeraldGreenR web-port ZIP from the linked repository.";
let sessionGame;

navigator.serviceWorker?.addEventListener("message", event => {
  if (event.data === "request-session-game") event.ports[0]?.postMessage(sessionGame ?? null);
});

async function digest(blob) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

function showReady(ready) {
  launch.hidden = !ready;
  remove.hidden = !ready;
  if (heroPlay) heroPlay.href = ready ? "./web-port/" : "#play";
  if (setup) setup.hidden = ready;
}

async function notifyWorker(record) {
  const registration = await navigator.serviceWorker.register("./compat-worker.js", { type: "module" });
  const worker = registration.active ?? (await navigator.serviceWorker.ready).active;
  if (!worker) throw new Error("The browser couldn't start the game launcher.");
  await new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = setTimeout(() => {
      channel.port1.close();
      reject(new Error("The browser launcher didn't respond. Refresh this page and try again."));
    }, 8000);
    channel.port1.onmessage = () => {
      clearTimeout(timeout);
      channel.port1.close();
      resolve();
    };
    worker.postMessage({ type: "reload-local-game", record }, [channel.port2]);
  });
}

async function addPatch(record, gameFile) {
  const game = await openZip(gameFile);
  // This image is read directly by the chapter script, outside the renderer's
  // deferred download loop. Include the player's copy in the local game ZIP.
  const storyImage = "game/hxppy thxughts.png";
  const storyEntry = record.entries.get(storyImage);
  if (!storyEntry) throw new Error("The web-port ZIP is missing a chapter image. " + supportedSource);
  const additions = [{
    name: storyImage,
    blob: await zipEntryBlob(record.archive, storyEntry, 1024 * 1024),
    crc: storyEntry.crc,
  }];
  for (const [index, { file, members }] of patchArchives.entries()) {
    if (index > 0) status.textContent = `Loading character poses (${index} of ${poseMembers.length})…`;
    const response = await fetch(`./${file}?v=${patchVersion}`);
    if (!response.ok) throw new Error("The game update couldn't be loaded. Refresh and try again.");
    const patch = await openZip(await response.blob());
    for (let start = 0; start < members.length; start += 24) {
      const batch = await Promise.all(members.slice(start, start + 24).map(async name => {
        const entry = patch.entries.get("jewlid-mod/" + name);
        return {
          name: "game/" + name,
          blob: await zipEntryBlob(patch, entry, 1024 * 1024),
          crc: entry.crc,
        };
      }));
      additions.push(...batch);
    }
  }
  const gameZip = appendZipEntries(game, additions);
  return { ...record, gameZip, patchVersion };
}

async function activateGame(record) {
  sessionGame = undefined;
  try {
    await storeGame(record);
  } catch (error) {
    if (error.name !== "QuotaExceededError") throw error;
    sessionGame = record;
  }
  launch.target = sessionGame ? "_blank" : "_self";
  if (heroPlay) heroPlay.target = launch.target;
  await notifyWorker(sessionGame);
  showReady(true);
  status.textContent = sessionGame
    ? "Ready. Launch the game in a new tab. Keep this launcher tab open while playing. Your browser has limited storage, so select the ZIP again next visit."
    : "Ready. Launch the game and choose New Game.";
}

async function importGame(file) {
  if (!file) return;
  fileInput.disabled = true;
  remove.disabled = true;
  status.textContent = "Reading your ZIP…";
  try {
    if (file.size > 550 * 1024 * 1024) throw new Error("This ZIP is too large for the browser launcher.");
    const archive = await openZip(file);
    const entry = [...archive.entries.keys()].find(name => {
      if (name !== "renpy.js" && !name.endsWith("/renpy.js")) return false;
      const prefix = name.slice(0, -"renpy.js".length);
      return archive.entries.has(prefix + "index.html") && archive.entries.has(prefix + "game.zip");
    });
    if (!entry) throw new Error(supportedSource);
    const prefix = entry.slice(0, -"renpy.js".length);
    const entries = new Map(
      [...archive.entries].filter(([name]) => name.startsWith(prefix))
        .map(([name, fileEntry]) => [name.slice(prefix.length), fileEntry])
        .filter(([name]) => isPortFile(name))
    );

    status.textContent = "Checking the web-port files…";
    let gameFile;
    let html;
    for (const [name, expected] of Object.entries(digests)) {
      if (!entries.has(name)) throw new Error(supportedSource);
      const content = await zipEntryBlob(archive, entries.get(name));
      if (await digest(content) !== expected) {
        throw new Error("This ZIP is a different build or already patched. " + supportedSource);
      }
      if (name === "game.zip") gameFile = content;
      if (name === "index.html") html = (await content.text()).replace(registerPwa, "");
    }

    status.textContent = "Installing Wali Wali…";
    const record = { archive: { blob: file, directoryOffset: archive.directoryOffset }, entries, html };
    await activateGame(await addPatch(record, gameFile));
    launch.focus();
  } catch (error) {
    status.textContent = error.name === "QuotaExceededError"
      ? "Your browser ran out of space. Free some storage and try again."
      : error.message || "The browser couldn't import this ZIP.";
  } finally {
    fileInput.value = "";
    fileInput.disabled = false;
    remove.disabled = false;
  }
}

async function start() {
  if (!navigator.serviceWorker || !window.indexedDB || !window.DecompressionStream || !crypto.subtle) {
    status.textContent = "Use a current browser with JavaScript and local site storage enabled.";
    return;
  }
  try {
    const saved = await readGame();
    if (saved && saved.patchVersion !== patchVersion) {
      status.textContent = "Updating Wali Wali…";
      const gameFile = await zipEntryBlob(saved.archive, saved.entries.get("game.zip"));
      await activateGame(await addPatch(saved, gameFile));
    } else if (saved) {
      await notifyWorker();
      showReady(true);
      status.textContent = "Your web-port files are ready in this browser.";
    }
  } catch (error) {
    status.textContent = error.message || "This browser couldn't open its local game storage.";
  } finally {
    fileInput.disabled = false;
  }
}
fileInput.addEventListener("change", () => importGame(fileInput.files[0]));
remove.addEventListener("click", async () => {
  try {
    await removeGame();
    sessionGame = undefined;
    await notifyWorker();
    showReady(false);
    status.textContent = "Web-port files removed. Your in-game save slots are kept.";
  } catch {
    status.textContent = "The browser couldn't remove these files.";
  }
});
start();
