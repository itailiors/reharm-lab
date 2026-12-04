/*
 * Just enough of a zip reader for a compressed MusicXML (.mxl): the central directory, then each
 * entry stored or deflated. The browser inflates it (DecompressionStream "deflate-raw", Safari 16.4+),
 * so there's no library to ship.
 */

const u16 = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8);
const u32 = (b: Uint8Array, o: number) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;

async function inflate(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") throw new Error("This browser can't open compressed MusicXML (.mxl). Export it as an uncompressed .musicxml instead.");
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** The files of a zip, by name. Throws a readable Error if the bytes aren't a zip. */
export async function unzip(bytes: Uint8Array): Promise<Map<string, Uint8Array>> {
  const bad = () => new Error("That compressed file looks damaged.");
  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--) {
    if (u32(bytes, i) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw bad();
  const count = u16(bytes, end + 10);
  let p = u32(bytes, end + 16);
  const out = new Map<string, Uint8Array>();
  const utf8 = new TextDecoder();
  for (let i = 0; i < count; i++) {
    if (u32(bytes, p) !== 0x02014b50) throw bad();
    const method = u16(bytes, p + 10);
    const size = u32(bytes, p + 20);
    if (u32(bytes, p + 24) > 50_000_000) throw new Error("That compressed file is too big to be a score.");
    const nameLen = u16(bytes, p + 28);
    const extraLen = u16(bytes, p + 30);
    const commentLen = u16(bytes, p + 32);
    const local = u32(bytes, p + 42);
    const name = utf8.decode(bytes.subarray(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith("/")) continue;
    if (u32(bytes, local) !== 0x04034b50) throw bad();
    const start = local + 30 + u16(bytes, local + 26) + u16(bytes, local + 28);
    const data = bytes.subarray(start, start + size);
    if (data.length !== size) throw bad();
    if (method === 0) out.set(name, data);
    else if (method === 8) out.set(name, await inflate(data));
    else throw new Error("That compressed file uses a method this app can't open.");
  }
  return out;
}
