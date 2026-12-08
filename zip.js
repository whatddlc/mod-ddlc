const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
const DIRECTORY_END = 0x06054b50;
const DIRECTORY_FILE = 0x02014b50;
const LOCAL_FILE = 0x04034b50;

function requireZip(condition, message = "This ZIP is incomplete or unsupported.") {
  if (!condition) throw new Error(message);
}

async function dataView(blob, start, end) {
  return new DataView(await blob.slice(start, end).arrayBuffer());
}

export async function openZip(blob) {
  const tailStart = Math.max(0, blob.size - 65_557);
  const tail = await dataView(blob, tailStart);
  let end = tail.byteLength - 22;
  for (; end >= 0; end--) {
    if (tail.getUint32(end, true) === DIRECTORY_END &&
        end + 22 + tail.getUint16(end + 20, true) === tail.byteLength) break;
  }
  requireZip(end >= 0, "Choose a complete ZIP archive.");
  const count = tail.getUint16(end + 10, true);
  const directoryLength = tail.getUint32(end + 12, true);
  const directoryOffset = tail.getUint32(end + 16, true);
  requireZip(tail.getUint16(end + 4, true) === 0 && tail.getUint16(end + 6, true) === 0 &&
    tail.getUint16(end + 8, true) === count && count < 10_000 &&
    directoryLength < 16 * 1024 * 1024 && directoryOffset + directoryLength <= tailStart + end);
  const directory = await dataView(blob, directoryOffset, directoryOffset + directoryLength);
  const entries = new Map();
  let offset = 0;
  for (let i = 0; i < count; i++) {
    requireZip(offset + 46 <= directory.byteLength && directory.getUint32(offset, true) === DIRECTORY_FILE);
    const nameLength = directory.getUint16(offset + 28, true);
    const endName = offset + 46 + nameLength;
    const next = endName + directory.getUint16(offset + 30, true) + directory.getUint16(offset + 32, true);
    requireZip(next <= directory.byteLength);
    const name = decoder.decode(new Uint8Array(directory.buffer, offset + 46, nameLength));
    if (!name.endsWith("/")) {
      requireZip(!/[\\\0]/.test(name) && name.split("/").every(part => part && part !== "." && part !== ".."));
      requireZip(!entries.has(name), "The ZIP has duplicate file entries.");
      entries.set(name, {
        offset: directory.getUint32(offset + 42, true),
        compressed: directory.getUint32(offset + 20, true),
        size: directory.getUint32(offset + 24, true),
        crc: directory.getUint32(offset + 16, true),
        method: directory.getUint16(offset + 10, true),
        flags: directory.getUint16(offset + 8, true),
      });
    }
    offset = next;
  }
  return { blob, entries, directoryOffset, directory, count };
}

export async function zipEntryStream(archive, entry, limit = 90 * 1024 * 1024) {
  requireZip(entry && entry.size <= limit && !(entry.flags & 1),
    "A required ZIP entry is missing, too large, or encrypted.");
  const { blob, directoryOffset } = archive;
  const header = await dataView(blob, entry.offset, entry.offset + 30);
  requireZip(header.byteLength === 30 && header.getUint32(0, true) === LOCAL_FILE &&
    header.getUint16(8, true) === entry.method);
  const start = entry.offset + 30 + header.getUint16(26, true) + header.getUint16(28, true);
  requireZip(start + entry.compressed <= directoryOffset);
  const packed = blob.slice(start, start + entry.compressed);
  if (entry.method === 0) {
    requireZip(entry.size === entry.compressed);
    return packed.stream();
  }
  requireZip(entry.method === 8, "This ZIP uses an unsupported compression format.");
  let produced = 0;
  return packed.stream().pipeThrough(new DecompressionStream("deflate-raw"))
    .pipeThrough(new TransformStream({
      transform(chunk, controller) {
        produced += chunk.byteLength;
        requireZip(produced <= entry.size);
        controller.enqueue(chunk);
      },
      flush() { requireZip(produced === entry.size); },
    }));
}

export async function zipEntryBlob(archive, entry, limit) {
  return new Response(await zipEntryStream(archive, entry, limit)).blob();
}

export function appendZipEntries(archive, additions) {
  let offset = archive.directoryOffset;
  const files = [archive.blob.slice(0, offset)];
  const directory = [archive.directory.buffer];
  for (const { name, blob, crc } of additions) {
    requireZip(!archive.entries.has(name));
    const filename = encoder.encode(name);
    const local = new DataView(new ArrayBuffer(30 + filename.length));
    local.setUint32(0, LOCAL_FILE, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint16(12, 0x0021, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, blob.size, true);
    local.setUint32(22, blob.size, true);
    local.setUint16(26, filename.length, true);
    new Uint8Array(local.buffer, 30).set(filename);

    const central = new DataView(new ArrayBuffer(46 + filename.length));
    central.setUint32(0, DIRECTORY_FILE, true);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(8, 0x0800, true);
    central.setUint16(14, 0x0021, true);
    central.setUint32(16, crc, true);
    central.setUint32(20, blob.size, true);
    central.setUint32(24, blob.size, true);
    central.setUint16(28, filename.length, true);
    central.setUint32(42, offset, true);
    new Uint8Array(central.buffer, 46).set(filename);

    files.push(local.buffer, blob);
    directory.push(central.buffer);
    offset += local.byteLength + blob.size;
  }
  const count = archive.count + additions.length;
  const directoryLength = directory.reduce((sum, part) => sum + part.byteLength, 0);
  requireZip(count < 65_535 && offset + directoryLength < 0xffffffff);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, DIRECTORY_END, true);
  end.setUint16(8, count, true);
  end.setUint16(10, count, true);
  end.setUint32(12, directoryLength, true);
  end.setUint32(16, offset, true);
  return new Blob([...files, ...directory, end.buffer], { type: "application/zip" });
}
