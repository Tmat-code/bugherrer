// Lille zip-skriver uden afhængigheder (P84). Gemmer filerne ukomprimeret ("stored"),
// hvilket alle zip-programmer og Cloudflare Pages kan læse. Kopien er kun et par MB.

const CRC_TABEL = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABEL[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function lavZip(filer: { navn: string; data: Buffer }[]): Buffer {
  const dele: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  // Fast dato (1-1-2027 00:00) i DOS-format - indholdet bærer selv sin dato i kopi.json.
  const dosTid = 0;
  const dosDato = ((2027 - 1980) << 9) | (1 << 5) | 1;
  for (const f of filer) {
    const navn = Buffer.from(f.navn, 'utf8');
    const crc = crc32(f.data);
    const lok = Buffer.alloc(30);
    lok.writeUInt32LE(0x04034b50, 0);
    lok.writeUInt16LE(20, 4);
    lok.writeUInt16LE(0x0800, 6); // UTF-8-navne
    lok.writeUInt16LE(0, 8);
    lok.writeUInt16LE(dosTid, 10);
    lok.writeUInt16LE(dosDato, 12);
    lok.writeUInt32LE(crc, 14);
    lok.writeUInt32LE(f.data.length, 18);
    lok.writeUInt32LE(f.data.length, 22);
    lok.writeUInt16LE(navn.length, 26);
    lok.writeUInt16LE(0, 28);
    dele.push(lok, navn, f.data);

    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(0, 10);
    cen.writeUInt16LE(dosTid, 12);
    cen.writeUInt16LE(dosDato, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(f.data.length, 20);
    cen.writeUInt32LE(f.data.length, 24);
    cen.writeUInt16LE(navn.length, 28);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, navn);
    offset += 30 + navn.length + f.data.length;
  }
  const cenStr = central.reduce((a, b) => a + b.length, 0);
  const slut = Buffer.alloc(22);
  slut.writeUInt32LE(0x06054b50, 0);
  slut.writeUInt16LE(filer.length, 8);
  slut.writeUInt16LE(filer.length, 10);
  slut.writeUInt32LE(cenStr, 12);
  slut.writeUInt32LE(offset, 16);
  return Buffer.concat([...dele, ...central, slut]);
}
