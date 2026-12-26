// Membaca dan menulis berkas Excel (.xlsx) langsung di browser, tanpa pustaka luar.
// .xlsx adalah berkas zip berisi XML; di sini hanya bagian yang dipakai ReTalent.
(() => {
  'use strict';
  const kode = new TextEncoder(), HARI = 864e5, AWAL = Date.UTC(1899, 11, 30); // hari ke-0 menurut Excel
  const x = (s) => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const huruf = (n) => { let s = ''; for (n++; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const nomor = (s) => [...s].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

  // ── Menulis ──
  const TABEL_CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = (b) => { let c = ~0; for (const v of b) c = TABEL_CRC[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const zip = (berkas) => {
    const isi = [], daftar = []; let letak = 0;
    const kepala = (tanda, n, f) => { const v = new DataView(new ArrayBuffer(n)); v.setUint32(0, tanda, true); f(v); return new Uint8Array(v.buffer); };
    for (const [nama, teks] of berkas) {
      const n = kode.encode(nama), b = kode.encode(teks), c = crc(b);
      const umum = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 0x21, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, b.length, true); v.setUint32(o + 18, b.length, true); v.setUint16(o + 22, n.length, true); };
      isi.push(kepala(0x04034b50, 30, (v) => umum(v, 4)), n, b);
      daftar.push(kepala(0x02014b50, 46, (v) => { v.setUint16(4, 20, true); umum(v, 6); v.setUint32(42, letak, true); }), n);
      letak += 30 + n.length + b.length;
    }
    const besar = daftar.reduce((j, b) => j + b.length, 0);
    return new Blob([...isi, ...daftar, kepala(0x06054b50, 22, (v) => { v.setUint16(8, berkas.length, true); v.setUint16(10, berkas.length, true); v.setUint32(12, besar, true); v.setUint32(16, letak, true); })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  };
  // Gaya: 1 = judul, 2 = teks (agar 0812 tidak menjadi 812), 3 = tanggal, 4 = teks panjang
  const GAYA = `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF303587"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="49" applyNumberFormat="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="49" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>`;
  const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org', R = `${NS}/officeDocument/2006/relationships`;
  // lembar: [{ nama, kolom: [{ judul, lebar, tanggal, angka, pilihan }], baris: [[…]] }]; pilihan = rumus daftar, misalnya "Pilihan!$A$2:$A$9"
  const lembarXml = ({ kolom, baris, bungkus }) => {
    const sel = (v, k, b, g) => v === null || v === undefined || v === '' ? '' : kolom[k].angka && typeof v === 'number' ? `<c r="${huruf(k)}${b + 1}"><v>${v}</v></c>` : kolom[k].tanggal && b && /^\d{4}-\d\d-\d\d$/.test(v) ? `<c r="${huruf(k)}${b + 1}" s="3"><v>${(Date.parse(v) - AWAL) / HARI}</v></c>` : `<c r="${huruf(k)}${b + 1}" s="${g}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    const pilih = kolom.map((k, i) => k.pilihan ? `<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="${x(k.judul)}" error="Pilih dari daftar. Daftar ini diatur di menu Pengaturan ReTalent." sqref="${huruf(i)}2:${huruf(i)}2000"><formula1>${x(k.pilihan)}</formula1></dataValidation>` : '').filter(Boolean);
    return `${XML}<worksheet xmlns="${NS}/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${kolom.map((k, i) => `<col min="${i + 1}" max="${i + 1}" width="${k.lebar ?? 18}" style="${k.angka ? 0 : k.tanggal ? 3 : bungkus ? 4 : 2}" customWidth="1"/>`).join('')}</cols><sheetData>${[kolom.map((k) => k.judul), ...baris].map((b, i) => `<row r="${i + 1}">${b.map((v, k) => sel(v, k, i, i ? bungkus ? 4 : 2 : 1)).join('')}</row>`).join('')}</sheetData>${pilih.length ? `<dataValidations count="${pilih.length}">${pilih.join('')}</dataValidations>` : ''}</worksheet>`;
  };
  const tulis = (lembar) => zip([
    ['[Content_Types].xml', `${XML}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${lembar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${XML}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${XML}<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${lembar.map((l, i) => `<sheet name="${x(l.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${XML}<Relationships xmlns="${NS}/package/2006/relationships">${lembar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${lembar.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', XML + GAYA], ...lembar.map((l, i) => [`xl/worksheets/sheet${i + 1}.xml`, lembarXml(l)]),
  ]);

  // ── Membaca lembar pertama → { baris: [[teks | angka]], tanggal1904 } ──
  const bongkar = async (isi) => {
    const v = new DataView(isi), hasil = new Map(); let a = isi.byteLength - 22;
    while (a >= 0 && v.getUint32(a, true) !== 0x06054b50) a--;
    if (a < 0) throw new Error('zip rusak');
    for (let n = v.getUint16(a + 10, true), p = v.getUint32(a + 16, true); n--;) {
      const cara = v.getUint16(p + 10, true), besar = v.getUint32(p + 20, true), pn = v.getUint16(p + 28, true), l = v.getUint32(p + 42, true);
      const mulai = l + 30 + v.getUint16(l + 26, true) + v.getUint16(l + 28, true);
      hasil.set(new TextDecoder().decode(new Uint8Array(isi, p + 46, pn)), async () => {
        const b = new Blob([new Uint8Array(isi, mulai, besar)]); return cara ? new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : b.text();
      });
      p += 46 + pn + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return hasil;
  };
  const semua = (e, n) => [...e.getElementsByTagNameNS('*', n)];
  const teks = (e) => semua(e, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join('');
  const baca = async (isi) => {
    const z = await bongkar(isi), xml = async (n) => z.has(n) ? new DOMParser().parseFromString(await z.get(n)(), 'text/xml') : null;
    const buku = await xml('xl/workbook.xml'), tautan = await xml('xl/_rels/workbook.xml.rels'); if (!buku || !tautan) throw new Error('bukan berkas Excel');
    const idl = semua(buku, 'sheet')[0].getAttributeNS(R, 'id') ?? semua(buku, 'sheet')[0].getAttribute('r:id'), tuju = semua(tautan, 'Relationship').find((r) => r.getAttribute('Id') === idl).getAttribute('Target');
    const bersama = semua((await xml('xl/sharedStrings.xml')) ?? buku, 'si').map(teks), geser = /^(1|true)$/.test(semua(buku, 'workbookPr')[0]?.getAttribute('date1904') ?? '') ? 1462 : 0;
    const lembar = await xml(tuju.startsWith('/') ? tuju.slice(1) : 'xl/' + tuju);
    return { geser, baris: semua(lembar, 'row').map((r) => {
      const b = []; let k = -1;
      for (const c of semua(r, 'c')) {
        k = c.getAttribute('r') ? nomor(c.getAttribute('r').replace(/\d+/g, '')) : k + 1;
        const j = c.getAttribute('t'), n = semua(c, 'v')[0]?.textContent;
        b[k] = j === 's' ? bersama[+n] : j === 'inlineStr' ? teks(c) : j === 'e' ? '' : n === undefined ? '' : j === 'str' ? n : j === 'b' ? (n === '1' ? 'Ya' : 'Tidak') : +n;
      }
      return Array.from(b, (s) => s ?? '');
    }) };
  };
  const tanggal = (n) => new Date(AWAL + Math.floor(n) * HARI).toISOString().slice(0, 10);
  window.Excel = { tulis, baca, tanggal };
})();
