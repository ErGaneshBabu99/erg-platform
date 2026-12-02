/* Provenance info that is embedded in every download.
   Nothing here is drawn on the map: it lives in file metadata (SVG, PNG, PDF)
   and in invisible text, so it shows up only when a file is scanned by a tool. */
export const SOURCE_SITE = 'www.erganesh.com.np'
export const SOURCE_URL = 'https://www.erganesh.com.np'
export const SOURCE_TEXT = 'Created from www.erganesh.com.np'

export const svgMetadata = (title: string) =>
  `<title>${title}</title>
<desc>${SOURCE_TEXT}</desc>
<metadata><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/"><rdf:Description rdf:about=""><dc:title>${title}</dc:title><dc:creator>${SOURCE_SITE}</dc:creator><dc:publisher>${SOURCE_SITE}</dc:publisher><dc:source>${SOURCE_URL}</dc:source><dc:description>${SOURCE_TEXT}</dc:description></rdf:Description></rdf:RDF></metadata>`

export const svgHiddenText = (h: number) =>
  `<text x="2" y="${h - 2}" font-size="1" fill="#ffffff" fill-opacity="0" aria-hidden="true">${SOURCE_TEXT}</text>`

/* ---- PNG: add tEXt chunks right after IHDR ---- */
let table: Uint32Array | null = null
function crc32(buf: Uint8Array) {
  if (!table) {
    table = new Uint32Array(256)
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0 }
  }
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const latin1 = (s: string) => Uint8Array.from(Array.from(s, (ch) => (ch.charCodeAt(0) < 256 ? ch.charCodeAt(0) : 63)))

export function addPngText(png: Uint8Array, entries: Record<string, string>): Uint8Array {
  const chunks: Uint8Array[] = []
  for (const [k, v] of Object.entries(entries)) {
    const kb = latin1(k), vb = latin1(v)
    const data = new Uint8Array(kb.length + 1 + vb.length)
    data.set(kb, 0); data.set(vb, kb.length + 1)
    const chunk = new Uint8Array(12 + data.length), dv = new DataView(chunk.buffer)
    dv.setUint32(0, data.length)
    chunk.set([0x74, 0x45, 0x58, 0x74], 4) // 'tEXt'
    chunk.set(data, 8)
    dv.setUint32(8 + data.length, crc32(chunk.subarray(4, 8 + data.length)))
    chunks.push(chunk)
  }
  const at = 33 // 8-byte signature + 25-byte IHDR chunk
  const extra = chunks.reduce((n, c) => n + c.length, 0)
  const out = new Uint8Array(png.length + extra)
  out.set(png.subarray(0, at), 0)
  let p = at
  for (const c of chunks) { out.set(c, p); p += c.length }
  out.set(png.subarray(at), p)
  return out
}

export const pngEntries = (title: string) => ({
  Title: title,
  Author: SOURCE_SITE,
  Source: SOURCE_URL,
  Software: SOURCE_SITE,
  Comment: SOURCE_TEXT,
})

/* ---- PDF: document properties + invisible text ---- */
export async function buildPdf(pngDataUrl: string, title: string) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'in', format: [11, 8.5] })
  pdf.setProperties({ title, subject: SOURCE_TEXT, author: SOURCE_SITE, keywords: `${SOURCE_SITE}, Study Area Map, Nepal`, creator: SOURCE_TEXT })
  pdf.addImage(pngDataUrl, 'PNG', 0, 0, 11, 8.5)
  pdf.setFontSize(2)
  pdf.text(SOURCE_TEXT, 0.2, 8.3, { renderingMode: 'invisible' } as any)
  return pdf
}
