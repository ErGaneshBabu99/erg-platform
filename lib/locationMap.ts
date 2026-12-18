import { geoMercator, geoPath, geoDistance, type GeoProjection } from 'd3-geo'
import type { Feature, FeatureCollection, Geometry, Position } from 'geojson'
import { svgMetadata, svgHiddenText } from './exportHelpers'

/* ---------- data types ---------- */
export type MuniMeta = { id: string; name: string; type: string; wards: number[] }
export type DistrictMeta = { id: string; name: string; munis: MuniMeta[] }
export type ProvinceMeta = { code: number; name: string; districts: DistrictMeta[] }
type FC = FeatureCollection<Geometry, any>
export type NepalData = { provinces: FC; districts: FC }
export type DistrictData = { id: string; munis: FC; wards: FC }
export type MapRequest = {
  province: ProvinceMeta
  district: DistrictMeta
  muni: MuniMeta
  ward: number
  nepal: NepalData
  districtData: DistrictData
  projectName?: string // optional: footer is skipped when empty
  projectCoords?: { lat: number; lng: number } | null // optional: plots yellow star on map & legend
}

export const MAP_W = 1100
export const MAP_H = 850

const PROV_COLOR: Record<number, string> = {
  1: '#ffff4d', 2: '#b5ece0', 3: '#ffffff', 4: '#a9b4f0', 5: '#c6f2d6', 6: '#c8b0f0', 7: '#f5c8a8',
}
const PINK = '#ff80c0', GREEN = '#d9f0a3', BLUE = '#c5eef4', GREY = '#e3e3e3'
const SERIF = "Georgia, 'Times New Roman', serif"
const SANS = "Arial, Helvetica, sans-serif"

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function muniLabel(name: string, type: string) {
  const t: Record<string, string> = {
    Nagarpalika: 'Municipality', Gaunpalika: 'Rural Municipality',
    Upamahanagarpalika: 'Sub-Metropolitan City', Mahanagarpalika: 'Metropolitan City',
  }
  return `${name} ${t[type] ?? 'Municipality'}`
}

/* ---------- geometry helpers ---------- */
type Box = { x: number; y: number; w: number; h: number }
const fc = (features: Feature<Geometry, any>[]): FC => ({ type: 'FeatureCollection', features })
const one = (f: Feature<Geometry, any>): FC => fc([f])

function polygonsOf(g: Geometry): Position[][][] {
  if (g.type === 'Polygon') return [g.coordinates]
  if (g.type === 'MultiPolygon') return g.coordinates
  return []
}

// point inside polygon, far from edges (simple pole-of-inaccessibility search, pixel space)
function labelPoint(g: Geometry, proj: GeoProjection): [number, number] {
  let best: Position[][] | null = null, bestA = -1
  for (const poly of polygonsOf(g)) {
    const ring = poly[0].map((c) => proj(c as [number, number]) as [number, number])
    let a = 0
    for (let i = 0; i < ring.length; i++) { const [x1, y1] = ring[i], [x2, y2] = ring[(i + 1) % ring.length]; a += x1 * y2 - x2 * y1 }
    if (Math.abs(a) > bestA) { bestA = Math.abs(a); best = poly.map((r) => r.map((c) => proj(c as [number, number]) as unknown as Position)) }
  }
  if (!best) return [0, 0]
  const rings = best as number[][][]
  const segs: [number, number, number, number][] = []
  for (const r of rings) for (let i = 0; i < r.length - 1; i++) segs.push([r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]])
  const inside = (px: number, py: number) => {
    let c = false
    for (const [x1, y1, x2, y2] of segs) if ((y1 > py) !== (y2 > py) && px < ((x2 - x1) * (py - y1)) / (y2 - y1) + x1) c = !c
    return c
  }
  const dist = (px: number, py: number) => {
    let d = Infinity
    for (const [x1, y1, x2, y2] of segs) {
      const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy
      let t = l ? ((px - x1) * dx + (py - y1) * dy) / l : 0
      t = Math.max(0, Math.min(1, t))
      d = Math.min(d, Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)))
    }
    return d
  }
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity
  for (const [x1, y1] of segs) { minx = Math.min(minx, x1); maxx = Math.max(maxx, x1); miny = Math.min(miny, y1); maxy = Math.max(maxy, y1) }
  let bx = (minx + maxx) / 2, by = (miny + maxy) / 2, bd = -1
  let step = Math.max(maxx - minx, maxy - miny) / 18
  let cx0 = minx, cx1 = maxx, cy0 = miny, cy1 = maxy
  for (let it = 0; it < 4; it++) {
    for (let x = cx0; x <= cx1; x += step) for (let y = cy0; y <= cy1; y += step) {
      if (!inside(x, y)) continue
      const d = dist(x, y)
      if (d > bd) { bd = d; bx = x; by = y }
    }
    cx0 = bx - step; cx1 = bx + step; cy0 = by - step; cy1 = by + step; step /= 4
  }
  return [bx, by]
}

function niceKm(maxKm: number) {
  const opts = [0.25, 0.5, 1, 2, 4, 5, 10, 20, 30, 40, 50, 100, 200, 400, 500]
  let b = opts[0]
  for (const o of opts) if (o <= maxKm) b = o
  return b
}

/* ---------- drawing pieces ---------- */
function frame(b: Box, title: string, id: string) {
  return {
    open: `<clipPath id="${id}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"/></clipPath>
<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="#fff" stroke="#000" stroke-width="1"/>
<g clip-path="url(#${id})">`,
    close: `</g>
<text x="${b.x + 12}" y="${b.y + 24}" font-family="${SERIF}" font-weight="bold" font-size="17">${esc(title)}</text>`,
  }
}

function northArrow(b: Box) {
  const x = b.x + b.w - 22, y = b.y + 14
  return `<g><text x="${x}" y="${y + 8}" text-anchor="middle" font-family="${SANS}" font-weight="bold" font-size="12">N</text>
<path d="M${x} ${y + 12} L${x - 5} ${y + 34} L${x} ${y + 29} L${x + 5} ${y + 34} Z" fill="#000"/></g>`
}

function starPoints(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = (Math.PI / 5) * i - Math.PI / 2
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

function starMarker(proj: GeoProjection, coords: { lat: number; lng: number } | null | undefined, outerR = 7, innerR = 3): string {
  if (!coords) return ''
  const pt = proj([coords.lng, coords.lat])
  if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return ''
  return `<polygon points="${starPoints(pt[0], pt[1], outerR, innerR)}" fill="#facc15" stroke="#000" stroke-width="0.9" stroke-linejoin="round"/>`
}

function legend(b: Box, items: { label: string; fill: string; shape?: 'rect' | 'star' }[], fs = 8.5) {
  const lh = fs + 6, h = items.length * lh + 14
  const y0 = b.y + b.h - h - 8, x0 = b.x + 12
  let s = `<text x="${x0}" y="${y0 + 9}" font-family="${SERIF}" font-weight="bold" font-size="${fs + 1}">Legend</text>`
  items.forEach((it, i) => {
    const y = y0 + 14 + i * lh
    if (it.shape === 'star') {
      const cx = x0 + 9
      const cy = y + (fs + 1) / 2
      const rOut = (fs + 1) * 0.56
      const rIn = rOut * 0.44
      s += `<polygon points="${starPoints(cx, cy, rOut, rIn)}" fill="${it.fill}" stroke="#000" stroke-width=".6" stroke-linejoin="round"/>`
    } else {
      s += `<rect x="${x0}" y="${y}" width="18" height="${fs + 1}" fill="${it.fill}" stroke="#000" stroke-width=".6"/>`
    }
    s += `<text x="${x0 + 24}" y="${y + fs}" font-family="${SANS}" font-size="${fs}">${esc(it.label)}</text>`
  })
  return s
}

function scaleBar(b: Box, proj: GeoProjection, left: number) {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2
  const p1 = proj.invert!([cx, cy]), p2 = proj.invert!([cx + 100, cy])
  if (!p1 || !p2) return ''
  const kmPerPx = (geoDistance(p1, p2) * 6371.0088) / 100
  const maxPx = b.w * 0.36
  const km = niceKm(maxPx * kmPerPx)
  const L = km / kmPerPx, seg = L / 4
  const x0 = left, y0 = b.y + b.h - 22
  let s = ''
  for (let i = 0; i < 4; i++) s += `<rect x="${x0 + i * seg}" y="${y0}" width="${seg}" height="4" fill="${i % 2 ? '#fff' : '#000'}" stroke="#000" stroke-width=".6"/>`
  const lab = (v: number, x: number) => `<text x="${x}" y="${y0 - 3}" text-anchor="middle" font-family="${SANS}" font-size="7.5">${+v.toFixed(2)}</text>`
  s += lab(0, x0) + lab(km / 2, x0 + L / 2) + lab(km, x0 + L)
  s += `<text x="${x0 + L + 5}" y="${y0 + 5}" font-family="${SANS}" font-size="7.5">km</text>`
  return s
}

function fit(b: Box, data: FC, m = { t: 36, r: 34, bt: 50, l: 14 }): GeoProjection {
  return geoMercator().fitExtent([[b.x + m.l, b.y + m.t], [b.x + b.w - m.r, b.y + b.h - m.bt]], data as any)
}

/* ---------- the four panels ---------- */
export function buildMapSvg(r: MapRequest): string {
  const W = 484, H = 336
  const P = {
    nepal: { x: 60.5, y: 72, w: W, h: H } as Box,
    dist: { x: 555.5, y: 72, w: W, h: H } as Box,
    muni: { x: 60.5, y: 437, w: W, h: H } as Box,
    ward: { x: 555.5, y: 437, w: W, h: H } as Box,
  }
  const muniName = muniLabel(r.muni.name, r.muni.type)
  const wardFeat = r.districtData.wards.features.find((f) => f.properties.m === r.muni.id && f.properties.w === r.ward)
  const muniWards = r.districtData.wards.features.filter((f) => f.properties.m === r.muni.id)
  const muniFeat = r.districtData.munis.features.find((f) => f.properties.id === r.muni.id)
  const distFeat = r.nepal.districts.features.find((f) => f.properties.id === r.district.id)
  if (!wardFeat || !muniFeat || !distFeat) throw new Error('Selected area not found in map data')
  const pathFor = (proj: GeoProjection) => geoPath(proj)
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${MAP_W}" height="${MAP_H}" viewBox="0 0 ${MAP_W} ${MAP_H}">
${svgMetadata(esc(`Study Area Map: ${muniName}-${r.ward}, ${r.district.name}, ${r.province.name}`))}
<rect width="${MAP_W}" height="${MAP_H}" fill="#fff"/>
<text x="${MAP_W / 2}" y="46" text-anchor="middle" font-family="${SANS}" font-weight="bold" font-size="30">Study Area Map</text>`

  /* 1 — Nepal */
  {
    const f = frame(P.nepal, 'Nepal', 'c1')
    const proj = fit(P.nepal, r.nepal.provinces, { t: 30, r: 14, bt: 20, l: 14 }), path = pathFor(proj)
    svg += f.open
    for (const p of r.nepal.provinces.features) svg += `<path d="${path(p)}" fill="${PROV_COLOR[p.properties.code]}" stroke="none"/>`
    for (const d of r.nepal.districts.features) svg += `<path d="${path(d)}" fill="none" stroke="#000" stroke-width=".35"/>`
    for (const p of r.nepal.provinces.features) svg += `<path d="${path(p)}" fill="none" stroke="#000" stroke-width="1"/>`
    svg += `<path d="${path(distFeat)}" fill="${PINK}" stroke="#000" stroke-width=".8"/>`
    // inset with the selected district
    const ib = { x: P.nepal.x + 300, y: P.nepal.y + 48, w: 120, h: 120 }
    const ip = geoMercator().fitExtent([[ib.x + 10, ib.y + 10], [ib.x + ib.w - 10, ib.y + ib.h - 22]], one(distFeat) as any)
    svg += `<rect x="${ib.x}" y="${ib.y}" width="${ib.w}" height="${ib.h}" fill="#fff" stroke="#000"/>
<path d="${geoPath(ip)(distFeat)}" fill="${PINK}" stroke="#000" stroke-width=".8"/>
<text x="${ib.x + ib.w / 2}" y="${ib.y + ib.h - 7}" text-anchor="middle" font-family="${SERIF}" font-size="8">${esc(r.district.name)}</text>`
    // red arrow pointing from selected district on Nepal map to the inset box
    const [dx, dy] = path.centroid(distFeat as any)
    if (Number.isFinite(dx) && Number.isFinite(dy)) {
      const tx = Math.max(ib.x, Math.min(dx, ib.x + ib.w))
      const ty = Math.max(ib.y, Math.min(dy, ib.y + ib.h))
      const vx = tx - dx, vy = ty - dy
      const dist = Math.hypot(vx, vy)
      if (dist > 14) {
        const ux = vx / dist, uy = vy / dist
        const gap = 2
        const ex = tx - ux * gap, ey = ty - uy * gap
        const headLen = 10, headHalf = 4.2
        const bx = ex - ux * headLen, by = ey - uy * headLen
        const px = -uy * headHalf, py = ux * headHalf
        svg += `<line x1="${dx.toFixed(1)}" y1="${dy.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>
<polygon points="${ex.toFixed(1)},${ey.toFixed(1)} ${(bx + px).toFixed(1)},${(by + py).toFixed(1)} ${(bx - px).toFixed(1)},${(by - py).toFixed(1)}" fill="#dc2626"/>`
      }
    }
    svg += scaleBar(P.nepal, proj, P.nepal.x + 215)
    svg += f.close + northArrow(P.nepal)
    const items = [{ label: `${r.district.name} District`, fill: PINK }].concat(
      r.nepal.provinces.features.map((p) => ({ label: `${p.properties.name} Province`, fill: PROV_COLOR[p.properties.code] })))
    svg += legend(P.nepal, items, 7)
  }

  /* 2 — District */
  {
    const f = frame(P.dist, `${r.district.name} District`, 'c2')
    const munis = r.districtData.munis
    const proj = fit(P.dist, munis, { t: 34, r: 34, bt: 56, l: 14 }), path = pathFor(proj)
    svg += f.open
    const many = munis.features.length
    const fs = many > 22 ? 4.5 : many > 12 ? 5.5 : 6.8
    for (const m of munis.features) {
      const sel = m.properties.id === r.muni.id
      svg += `<path d="${path(m)}" fill="${sel ? GREEN : m.properties.park ? GREY : PINK}" stroke="#000" stroke-width="${sel ? 1 : 0.5}"/>`
    }
    for (const m of munis.features) {
      if (m.properties.id === r.muni.id) continue
      const [x, y] = labelPoint(m.geometry, proj)
      if (m.properties.park) {
        svg += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="${SERIF}" font-style="italic" fill="#475569" font-size="${fs}">${esc(m.properties.name)}</text>`
      } else {
        svg += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="${SERIF}" font-size="${fs}">${esc(m.properties.name)}</text>`
      }
    }
    {
      const [x, y] = labelPoint(muniFeat.geometry, proj)
      svg += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="${SERIF}" font-weight="bold" font-size="${fs}">${esc(r.muni.name)}</text>`
    }
    svg += starMarker(proj, r.projectCoords, 5.2, 2.3)
    const hasPark = munis.features.some((m) => m.properties.park)
    const distLegend: { label: string; fill: string; shape?: 'rect' | 'star' }[] = [
      { label: muniName, fill: GREEN },
      { label: `${r.district.name} District`, fill: PINK },
    ]
    if (hasPark) distLegend.push({ label: 'National Park / Reserve', fill: GREY })
    if (r.projectCoords) distLegend.push({ label: 'Project Site', fill: '#facc15', shape: 'star' })
    svg += scaleBar(P.dist, proj, P.dist.x + 215)
    svg += f.close + northArrow(P.dist)
    svg += legend(P.dist, distLegend)
  }

  /* 3 — Municipality with wards */
  {
    const f = frame(P.muni, muniName, 'c3')
    const proj = fit(P.muni, fc(muniWards)), path = pathFor(proj)
    svg += f.open
    let hasNonWard = false
    for (const w of muniWards) {
      const wn = w.properties.w
      const isRealWard = wn >= 1 && wn <= 35
      if (!isRealWard) hasNonWard = true
      const sel = isRealWard && wn === r.ward
      svg += `<path d="${path(w)}" fill="${!isRealWard ? GREY : sel ? BLUE : GREEN}" stroke="#000" stroke-width="${sel ? 1 : 0.5}"/>`
    }
    for (const w of muniWards) {
      const wn = w.properties.w
      if (wn < 1 || wn > 35) continue
      const [x, y] = labelPoint(w.geometry, proj)
      svg += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="${SERIF}" font-size="8">${wn}</text>`
    }
    svg += starMarker(proj, r.projectCoords, 6.2, 2.7)
    const muniLegend: { label: string; fill: string; shape?: 'rect' | 'star' }[] = [
      { label: `Ward No.${r.ward}`, fill: BLUE },
      { label: muniName, fill: GREEN },
    ]
    if (hasNonWard) muniLegend.push({ label: 'Protected / Park Area', fill: GREY })
    if (r.projectCoords) muniLegend.push({ label: 'Project Site', fill: '#facc15', shape: 'star' })
    svg += scaleBar(P.muni, proj, P.muni.x + 215)
    svg += f.close + northArrow(P.muni)
    svg += legend(P.muni, muniLegend)
  }

  /* 4 — Ward */
  {
    const f = frame(P.ward, `${muniName}-${r.ward}`, 'c4')
    const proj = fit(P.ward, one(wardFeat), { t: 40, r: 40, bt: 56, l: 30 }), path = pathFor(proj)
    svg += f.open + `<path d="${path(wardFeat)}" fill="${BLUE}" stroke="#000" stroke-width="1"/>`
    const [x, y] = labelPoint(wardFeat.geometry, proj)
    svg += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="${SERIF}" font-size="9">${r.ward}</text>`
    svg += starMarker(proj, r.projectCoords, 7.5, 3.3)
    const wardLegend: { label: string; fill: string; shape?: 'rect' | 'star' }[] = [
      { label: `Ward No.${r.ward}`, fill: BLUE },
    ]
    if (r.projectCoords) wardLegend.push({ label: 'Project Site', fill: '#facc15', shape: 'star' })
    svg += scaleBar(P.ward, proj, P.ward.x + 215)
    svg += f.close + northArrow(P.ward)
    svg += legend(P.ward, wardLegend)
  }

  const name = (r.projectName ?? '').trim()
  if (name) svg += `<text x="${MAP_W / 2}" y="${MAP_H - 22}" text-anchor="middle" font-family="${SANS}" font-size="13">Name of Project: ${esc(name)}</text>`
  return svg + svgHiddenText(MAP_H) + '</svg>'
}

/* ---------- browser export helpers ---------- */
export async function svgToCanvas(svg: string, scale = 3): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  const img = new Image()
  img.src = url
  await img.decode()
  const c = document.createElement('canvas')
  c.width = MAP_W * scale; c.height = MAP_H * scale
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(img, 0, 0, c.width, c.height)
  URL.revokeObjectURL(url)
  return c
}
