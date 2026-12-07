/* =====================================================================
   IEC Suite — Data Asset Builder: minimal PDF writer.
   ---------------------------------------------------------------------
   Renders the SAME block structure the Markdown renderer consumes
   (headings, paragraphs, tables, lists) into a valid, text-based
   PDF — standard Helvetica, wrapped text, paginated — with no
   external dependency (the repo carries only @vercel/blob, and the
   export must work inside a plain serverless function). Bold is
   marked with **pairs** in the source text, matching the Markdown
   renderer's convention, and rendered in Helvetica-Bold.

   An `img` block ({ t: 'img', dataUri, w, h }) embeds a PNG
   (8-bit, non-interlaced, colour types grey/RGB/RGBA; alpha
   flattened onto white) as an image XObject — the executed
   partner instruments carry DrMorgan's script signature this
   way (Dec 6, 2026 — the signature image of record,
   api/_assets/iec-signature.png).
   ===================================================================== */

import zlib from 'node:zlib';

/* Minimal PNG decoder: 8-bit non-interlaced, colour types 0
   (grey), 2 (RGB), 6 (RGBA). Returns { width, height, rgb }
   with 8-bit RGB bytes, or null when undecodable. */
function decodePng(dataUri) {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUri || '').trim());
  if (!m) return null;
  const buf = Buffer.from(m[1], 'base64');
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) return null;
  let pos = 8;
  let width = 0; let height = 0; let bitDepth = 0; let colorType = 0; let interlace = 0;
  const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('latin1', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }
  if (!width || !height || bitDepth !== 8 || interlace !== 0) return null;
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 0;
  if (!channels) return null;
  let raw;
  try { raw = zlib.inflateSync(Buffer.concat(idat)); } catch { return null; }
  const stride = width * channels;
  if (raw.length < (stride + 1) * height) return null;
  const px = Buffer.alloc(width * height * channels);
  let prev = Buffer.alloc(stride);
  for (let row = 0; row < height; row++) {
    const filter = raw[row * (stride + 1)];
    const line = raw.subarray(row * (stride + 1) + 1, (row + 1) * (stride + 1));
    const out = px.subarray(row * stride, (row + 1) * stride);
    const bpp = channels;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? out[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      const v = line[i];
      let pred = 0;
      if (filter === 1) pred = a;
      else if (filter === 2) pred = b;
      else if (filter === 3) pred = Math.floor((a + b) / 2);
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - c);
        pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[i] = (v + pred) & 0xff;
    }
    prev = Buffer.from(out);
  }
  const rgb = Buffer.alloc(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    if (channels === 3) {
      rgb[i * 3] = px[i * 3]; rgb[i * 3 + 1] = px[i * 3 + 1]; rgb[i * 3 + 2] = px[i * 3 + 2];
    } else if (channels === 4) {
      const a = px[i * 4 + 3] / 255;
      rgb[i * 3] = Math.round(px[i * 4] * a + 255 * (1 - a));
      rgb[i * 3 + 1] = Math.round(px[i * 4 + 1] * a + 255 * (1 - a));
      rgb[i * 3 + 2] = Math.round(px[i * 4 + 2] * a + 255 * (1 - a));
    } else {
      rgb[i * 3] = px[i]; rgb[i * 3 + 1] = px[i]; rgb[i * 3 + 2] = px[i];
    }
  }
  return { width, height, rgb };
}

const PAGE = { w: 612, h: 792, margin: 54 };
const LINE = 13.5;

function escapePdfText(s) {
  return String(s ?? "")
    .replace(/[^\x20-\x7E]/g, ch => (ch === "—" ? "-" : ch === "–" ? "-" : ch === "•" ? "-" : "?"))
    .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/* Split a paragraph into styled runs: **bold** segments vs plain. */
function runs(text) {
  const parts = String(text ?? "").split("**");
  return parts.map((p, i) => ({ text: p, bold: i % 2 === 1 })).filter(r => r.text.length);
}

function wrapRuns(runList, maxChars) {
  const lines = [];
  let line = [];
  let len = 0;
  const pushWord = (word, bold) => {
    if (len + word.length + (len ? 1 : 0) > maxChars && line.length) {
      lines.push(line); line = []; len = 0;
    }
    if (line.length && len) line.push({ text: " ", bold });
    line.push({ text: word, bold });
    len += word.length + (len ? 1 : 0);
  };
  for (const r of runList) {
    for (const word of r.text.split(/\s+/).filter(Boolean)) {
      if (word.length > maxChars) {
        for (let i = 0; i < word.length; i += maxChars) pushWord(word.slice(i, i + maxChars), r.bold);
      } else pushWord(word, r.bold);
    }
  }
  if (line.length) lines.push(line);
  return lines.length ? lines : [[]];
}

export function blocksToPdf(blocks, title, options = {}) {
  const pages = [];
  const pageImgs = [];
  let ops = [];
  let y = PAGE.h - PAGE.margin;

  const watermarkOp = () => {
    const text = String(options.watermark || "").trim();
    if (!text) return "";
    /* A pale diagonal label rendered before the page content. The
       document body also carries the full status label in text, so
       the watermark is a visual reinforcement—not the only notice. */
    return `0.93 0.94 0.96 rg BT /F2 24 Tf 0.7071 0.7071 -0.7071 0.7071 105 285 Tm (${escapePdfText(text)}) Tj ET`;
  };
  const newPage = () => {
    const wm = watermarkOp();
    pages.push((wm ? `${wm}\n` : "") + ops.join("\n"));
    pageImgs.push(curImgs);
    curImgs = new Set();
    ops = [];
    y = PAGE.h - PAGE.margin;
  };
  const need = h => { if (y - h < PAGE.margin) newPage(); };
  /* Embedded images: one XObject per distinct data URI, shared
     across pages; pageImgs[i] is the set of image names the
     i-th page's content stream references. */
  const imageCache = new Map();
  let curImgs = new Set();
  const getImage = (dataUri) => {
    if (imageCache.has(dataUri)) return imageCache.get(dataUri);
    const decoded = decodePng(dataUri);
    if (!decoded) throw new Error("blocksToPdf: undecodable PNG image block");
    const img = {
      name: `Im${imageCache.size + 1}`,
      width: decoded.width,
      height: decoded.height,
      data: zlib.deflateSync(decoded.rgb)
    };
    imageCache.set(dataUri, img);
    return img;
  };
  const drawImage = (b) => {
    const img = getImage(b.dataUri);
    const w = b.w || img.width;
    const h = b.h || img.height;
    need(h + 4);
    const top = y;
    ops.push(`q ${w} 0 0 ${h} ${PAGE.margin} ${(top - h).toFixed(1)} cm /${img.name} Do Q`);
    curImgs.add(img.name);
    y = top - h - 4;
  };
  const textLine = (lineRuns, x, size, color) => {
    let cx = x;
    for (const r of lineRuns) {
      const font = r.bold ? "F2" : "F1";
      const w = r.text.length * size * 0.52;
      ops.push(`BT /${font} ${size} Tf ${color} rg ${cx.toFixed(1)} ${y.toFixed(1)} Td (${escapePdfText(r.text)}) Tj ET`);
      cx += w;
    }
    y -= LINE;
  };
  const para = (text, size, color, indent = 0) => {
    const maxChars = Math.floor((PAGE.w - PAGE.margin * 2 - indent) / (size * 0.52));
    for (const line of wrapRuns(runs(text), maxChars)) {
      need(LINE);
      textLine(line, PAGE.margin + indent, size, color);
    }
    y -= 4;
  };
  const heading = (text, size) => {
    need(LINE * 2.4);
    y -= size * 0.7;
    const maxChars = Math.floor((PAGE.w - PAGE.margin * 2) / (size * 0.52));
    for (const line of wrapRuns([{ text, bold: true }], maxChars)) {
      need(LINE * 1.4);
      textLine(line, PAGE.margin, size, "0.10 0.11 0.16");
    }
    y -= 5;
  };
  const table = (head, rows) => {
    const cols = head.length;
    const width = PAGE.w - PAGE.margin * 2;
    const colW = width / cols;
    const size = cols > 5 ? 6.5 : cols > 3 ? 7.5 : 8.5;
    const charW = size * 0.52;
    const cellLines = cell => wrapRuns(runs(String(cell ?? "")), Math.max(4, Math.floor(colW / charW) - 1));
    const drawRow = (cells, boldAll, bg) => {
      const wrapped = cells.map(cellLines);
      const h = Math.max(...wrapped.map(w => w.length)) * (LINE * 0.82) + 5;
      need(h);
      const top = y;
      if (bg) ops.push(`0.93 0.94 0.96 rg ${PAGE.margin} ${(top - h).toFixed(1)} ${width} ${h} re f`);
      wrapped.forEach((lines, ci) => {
        let ly = top - LINE * 0.82;
        for (const line of lines) {
          let cx = PAGE.margin + ci * colW + 3;
          for (const r of line) {
            const rr = boldAll ? { ...r, bold: true } : r;
            ops.push(`BT /${rr.bold ? "F2" : "F1"} ${size} Tf 0.10 0.11 0.16 rg ${cx.toFixed(1)} ${ly.toFixed(1)} Td (${escapePdfText(rr.text)}) Tj ET`);
            cx += rr.text.length * charW;
          }
          ly -= LINE * 0.82;
        }
      });
      y = top - h;
      ops.push(`0.80 0.82 0.86 RG 0.6 w ${PAGE.margin} ${y.toFixed(1)} m ${(PAGE.margin + width).toFixed(1)} ${y.toFixed(1)} l S`);
    };
    drawRow(head, true, true);
    for (const row of rows) drawRow(row, false, false);
    y -= 8;
  };

  ops.push(`BT /F2 15 Tf 0.10 0.11 0.16 rg ${PAGE.margin} ${y} Td (${escapePdfText(title || "Specimen Package")}) Tj ET`);
  y -= 22;

  for (const b of blocks || []) {
    if (b.t === "h2") heading(b.text, 13.5);
    else if (b.t === "h3") heading(b.text, 11);
    else if (b.t === "p") para(b.text.replace(/^- /, "• "), 9.5, "0.16 0.18 0.24");
    else if (b.t === "list") for (const item of b.items) para(`• ${item}`, 9.5, "0.16 0.18 0.24", 10);
    else if (b.t === "table") table(b.head, b.rows);
    else if (b.t === "img") drawImage(b);
  }
  {
    const wm = watermarkOp();
    pages.push((wm ? `${wm}\n` : "") + ops.join("\n"));
    pageImgs.push(curImgs);
  }

  /* Optional footer, stamped AFTER layout — the total page count
     is known only once every page exists, so "Page X of Y" can
     only be stamped here, onto the finished page streams (the
     house pattern for signed instruments: the plan summary and
     the data-asset exports pass no footer and are unchanged). */
  if (options.footer) {
    const total = pages.length;
    for (let i = 0; i < total; i++) {
      const label = `${options.footer} - Page ${i + 1} of ${total}`;
      const x = Math.max(PAGE.margin, (PAGE.w - label.length * 8 * 0.52) / 2);
      pages[i] += `\nBT /F1 8 Tf 0.45 0.47 0.52 rg ${x.toFixed(1)} 30 Td (${escapePdfText(label)}) Tj ET`;
    }
  }

  /* assemble the PDF object graph */
  const objects = [];
  const add = body => { objects.push(body); return objects.length; };
  const font1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const font2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const imageIds = new Map();
  for (const img of imageCache.values()) {
    const id = add(`<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /FlateDecode /Length ${img.data.length} >>\nstream\n${img.data.toString("latin1")}\nendstream`);
    imageIds.set(img.name, id);
  }
  const pageIds = [];
  const contentIds = pages.map(p => add(`<< /Length ${p.length} >>\nstream\n${p}\nendstream`));
  pages.forEach((_, i) => {
    const xo = [...(pageImgs[i] || [])].map(n => `/${n} ${imageIds.get(n)} 0 R`).join(" ");
    const xoPart = xo ? ` /XObject << ${xo} >>` : "";
    pageIds.push(add(`<< /Type /Page /Parent 0 0 R /MediaBox [0 0 ${PAGE.w} ${PAGE.h}] /Resources << /Font << /F1 ${font1} 0 R /F2 ${font2} 0 R >>${xoPart} >> /Contents ${contentIds[i]} 0 R >>`));
  });
  const pagesId = add(`<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`);
  /* fix the parent references now that the Pages id is known */
  pageIds.forEach(id => {
    objects[id - 1] = objects[id - 1].replace("/Parent 0 0 R", `/Parent ${pagesId} 0 R`);
  });
  const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefAt = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

export const _internals = { blocksToPdf, wrapRuns, runs, escapePdfText };
