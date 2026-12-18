'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  MapPin,
  Download,
  FileText,
  Image as ImageIcon,
  FileCode2,
  Share2,
  Check,
  Maximize2,
  X,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import {
  buildMapSvg,
  svgToCanvas,
  muniLabel,
  type ProvinceMeta,
  type DistrictMeta,
  type MuniMeta,
  type NepalData,
  type DistrictData,
} from '@/lib/locationMap'
import { addPngText, pngEntries, buildPdf } from '@/lib/exportHelpers'

const DATA = '/map-data'
const SHORT: Record<string, string> = {
  Gaunpalika: 'Rural Municipality',
  Nagarpalika: 'Municipality',
  Upamahanagarpalika: 'Sub-Metropolitan',
  Mahanagarpalika: 'Metropolitan',
}

const QUICK_EXAMPLES = [
  { label: 'Kathmandu 10', query: 'Kathmandu', ward: 10 },
  { label: 'Pokhara 1', query: 'Pokhara', ward: 1 },
  { label: 'Phidim 12', query: 'Phidim', ward: 12 },
  { label: 'Bharatpur 10', query: 'Bharatpur', ward: 10 },
]

type Place = { p: ProvinceMeta; d: DistrictMeta; m: MuniMeta }

export default function LocationMapGenerator() {
  const [index, setIndex] = useState<ProvinceMeta[]>([])
  const [nepal, setNepal] = useState<NepalData | null>(null)
  const [pCode, setPCode] = useState<number | ''>('')
  const [dId, setDId] = useState('')
  const [mId, setMId] = useState('')
  const [ward, setWard] = useState<number | ''>('')
  const [projectName, setProjectName] = useState('')
  const [coordsInput, setCoordsInput] = useState('')
  const [dData, setDData] = useState<DistrictData | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const cache = useRef<Record<string, DistrictData>>({})

  /* ---------- load index + Nepal outline ---------- */
  useEffect(() => {
    Promise.all([
      fetch(`${DATA}/index.json`).then((r) => r.json()),
      fetch(`${DATA}/nepal.json`).then((r) => r.json()),
    ])
      .then(([i, n]) => {
        setIndex(i)
        setNepal(n)
      })
      .catch(() => setError('Map data could not be loaded. Please refresh the page.'))
  }, [])

  /* ---------- restore selection from the link (?p=4&d=gorkha&m=gorkha--gorkha&w=8) ---------- */
  const restored = useRef(false)
  useEffect(() => {
    if (!index.length || restored.current) return
    restored.current = true
    const q = new URLSearchParams(window.location.search)
    const p = index.find((x) => String(x.code) === q.get('p'))
    const d = p?.districts.find((x) => x.id === q.get('d'))
    const m = d?.munis.find((x) => x.id === q.get('m'))
    if (p) setPCode(p.code)
    if (d) setDId(d.id)
    if (m) setMId(m.id)
    const w = Number(q.get('w'))
    if (m && m.wards.includes(w)) setWard(w)
    if (q.get('n')) setProjectName(q.get('n')!)
    if (q.get('c')) setCoordsInput(q.get('c')!)
  }, [index])

  const province = index.find((p) => p.code === pCode)
  const district = province?.districts.find((d) => d.id === dId)
  const muni = district?.munis.find((m) => m.id === mId)

  useEffect(() => {
    if (!restored.current) return
    const q = new URLSearchParams()
    if (pCode !== '') q.set('p', String(pCode))
    if (dId) q.set('d', dId)
    if (mId) q.set('m', mId)
    if (ward !== '') q.set('w', String(ward))
    if (projectName.trim()) q.set('n', projectName.trim())
    if (coordsInput.trim()) q.set('c', coordsInput.trim())
    const s = q.toString()
    window.history.replaceState(null, '', s ? `?${s}` : window.location.pathname)
  }, [pCode, dId, mId, ward, projectName, coordsInput])

  /* ---------- district boundaries (cached) ---------- */
  useEffect(() => {
    if (!dId) {
      setDData(null)
      return
    }
    if (cache.current[dId]) {
      setDData(cache.current[dId])
      return
    }
    setDData(null)
    fetch(`${DATA}/district/${dId}.json`)
      .then((r) => r.json())
      .then((d) => {
        cache.current[dId] = d
        setDData(d)
      })
      .catch(() => setError('District data could not be loaded.'))
  }, [dId])

  /* ---------- search across all municipalities ---------- */
  const places = useMemo<Place[]>(
    () => index.flatMap((p) => p.districts.flatMap((d) => d.munis.map((m) => ({ p, d, m })))),
    [index]
  )
  const parsed = useMemo(() => {
    const t = query.trim().toLowerCase()
    const m = t.match(/^(.*?)(?:\s+(?:ward\s*(?:no\.?)?\s*)?(\d{1,2}))?$/)
    return { text: (m?.[1] ?? t).trim(), ward: m?.[2] ? Number(m[2]) : null }
  }, [query])

  const results = useMemo(() => {
    if (parsed.text.length < 2) return []
    const t = parsed.text
    return places
      .filter((x) => x.m.name.toLowerCase().includes(t) || x.d.name.toLowerCase() === t)
      .sort(
        (a, b) =>
          Number(b.m.name.toLowerCase().startsWith(t)) -
            Number(a.m.name.toLowerCase().startsWith(t)) ||
          a.m.name.localeCompare(b.m.name)
      )
      .slice(0, 8)
  }, [places, parsed])

  const pick = (x: Place, overrideWard?: number) => {
    setPCode(x.p.code)
    setDId(x.d.id)
    setMId(x.m.id)
    const targetWard = overrideWard ?? parsed.ward
    setWard(targetWard && x.m.wards.includes(targetWard) ? targetWard : '')
    setQuery('')
    setOpen(false)
  }

  const pickExample = (ex: { query: string; ward: number }) => {
    const match = places.find((x) =>
      x.m.name.toLowerCase().startsWith(ex.query.toLowerCase())
    )
    if (match) pick(match, ex.ward)
  }

  const parsedCoords = useMemo(() => {
    const raw = coordsInput.trim()
    if (!raw) return { coords: null, error: '' }
    const parts = raw.split(/[\s,;]+/).filter(Boolean)
    if (parts.length !== 2) {
      return { coords: null, error: 'Enter as: Latitude, Longitude (e.g. 27.714724, 85.318106)' }
    }
    const lat = Number(parts[0])
    const lng = Number(parts[1])
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return { coords: null, error: 'Invalid coordinate values.' }
    }
    return { coords: { lat, lng }, error: '' }
  }, [coordsInput])

  /* ---------- the map ---------- */
  const svg = useMemo(() => {
    if (!nepal || !province || !district || !muni || !dData || ward === '') return ''
    try {
      return buildMapSvg({
        province,
        district,
        muni,
        ward,
        nepal,
        districtData: dData,
        projectName,
        projectCoords: parsedCoords.coords,
      })
    } catch {
      return ''
    }
  }, [nepal, province, district, muni, dData, ward, projectName, parsedCoords.coords])

  const title =
    muni && ward !== ''
      ? `Study Area Map: ${muniLabel(muni.name, muni.type)}-${ward}, ${district?.name}, ${province?.name}`
      : 'Study Area Map'
  const base =
    muni && ward !== ''
      ? `${muni.name}-${ward}_Location_Map`.replace(/\s+/g, '_')
      : 'Location_Map'

  const save = (blob: Blob, name: string) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1500)
  }

  const pngBytes = useCallback(async () => {
    const c = await svgToCanvas(svg, 3)
    const blob: Blob = await new Promise((res) => c.toBlob((b) => res(b!), 'image/png'))
    return {
      canvas: c,
      bytes: addPngText(new Uint8Array(await blob.arrayBuffer()), pngEntries(title)),
    }
  }, [svg, title])

  const run = async (kind: string, fn: () => Promise<void>) => {
    setBusy(kind)
    try {
      await fn()
    } finally {
      setBusy('')
    }
  }

  const downloadSvg = () =>
    save(new Blob([svg], { type: 'image/svg+xml' }), `${base}.svg`)
  const downloadPng = () =>
    run('png', async () => {
      const { bytes } = await pngBytes()
      save(new Blob([bytes as unknown as BlobPart], { type: 'image/png' }), `${base}.png`)
    })
  const downloadPdf = () =>
    run('pdf', async () => {
      const c = await svgToCanvas(svg, 3)
      const pdf = await buildPdf(c.toDataURL('image/png'), title)
      pdf.save(`${base}.pdf`)
    })

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  const reset = () => {
    setPCode('')
    setDId('')
    setMId('')
    setWard('')
    setProjectName('')
    setCoordsInput('')
    setQuery('')
  }

  const field =
    'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-600/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400'
  const label =
    'mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600'
  const step = (n: number, done: boolean) => (
    <span
      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
        done ? 'bg-navy-700 text-white' : 'bg-slate-200 text-slate-600'
      }`}
    >
      {done ? '✓' : n}
    </span>
  )

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-4 sm:p-6 shadow-2xl backdrop-blur-sm text-slate-900">
      <div className="grid gap-6 lg:grid-cols-[370px_1fr]">
        {/* ---------------- controls ---------------- */}
        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 lg:sticky lg:top-20 lg:self-start">
          {/* Quick search */}
          <div className="relative">
            <label htmlFor="map-quick-search" className={label}>
              <Search className="h-3.5 w-3.5 text-navy-600" />
              Quick Search (Municipality + Ward)
            </label>
            <input
              id="map-quick-search"
              className={field}
              value={query}
              placeholder="e.g. Phidim 12, Kathmandu 10, Pokhara 1"
              onChange={(e) => {
                setQuery(e.target.value)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 150)}
            />
            {open && results.length > 0 && (
              <ul className="absolute z-30 mt-1.5 max-h-72 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                {results.map((x) => (
                  <li key={x.m.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick(x)}
                      className="block w-full px-3.5 py-2.5 text-left text-sm transition hover:bg-navy-50"
                    >
                      <span className="font-semibold text-slate-900">{x.m.name}</span>
                      {parsed.ward && x.m.wards.includes(parsed.ward) && (
                        <span className="ml-1.5 rounded bg-navy-100 px-1.5 py-0.5 text-xs font-semibold text-navy-800">
                          Ward {parsed.ward}
                        </span>
                      )}
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {SHORT[x.m.type] ?? x.m.type} · {x.d.name} · {x.p.name}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Quick sample pills */}
            {!svg && index.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  Try:
                </span>
                {QUICK_EXAMPLES.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => pickExample(ex)}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 transition hover:border-navy-400 hover:bg-navy-50 hover:text-navy-800"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            or choose step by step
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <div>
            <label htmlFor="map-province" className={label}>
              {step(1, !!province)} Province
            </label>
            <select
              id="map-province"
              className={field}
              value={pCode}
              onChange={(e) => {
                setPCode(e.target.value ? +e.target.value : '')
                setDId('')
                setMId('')
                setWard('')
              }}
            >
              <option value="">Select province</option>
              {index.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="map-district" className={label}>
              {step(2, !!district)} District
            </label>
            <select
              id="map-district"
              className={field}
              disabled={!province}
              value={dId}
              onChange={(e) => {
                setDId(e.target.value)
                setMId('')
                setWard('')
              }}
            >
              <option value="">Select district</option>
              {province?.districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="map-muni" className={label}>
              {step(3, !!muni)} Municipality / Rural Municipality
            </label>
            <select
              id="map-muni"
              className={field}
              disabled={!district}
              value={mId}
              onChange={(e) => {
                setMId(e.target.value)
                setWard('')
              }}
            >
              <option value="">Select municipality</option>
              {district?.munis.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({SHORT[m.type] ?? m.type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={label}>{step(4, ward !== '')} Ward No.</label>
            {muni ? (
              <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {muni.wards.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWard(w)}
                    className={`h-9 min-w-9 rounded-lg border px-2.5 text-sm font-semibold transition ${
                      ward === w
                        ? 'border-navy-700 bg-navy-700 text-white shadow-sm'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-navy-400 hover:bg-navy-50'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-200 bg-white/70 px-3.5 py-2.5 text-xs text-slate-400">
                Select a municipality first to see ward numbers
              </p>
            )}
          </div>

          <div>
            <label htmlFor="map-project-name" className={label}>
              Name of Project{' '}
              <span className="font-normal normal-case text-slate-400">(optional)</span>
            </label>
            <input
              id="map-project-name"
              className={field}
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Proposed Water Supply Project"
            />
          </div>

          <div>
            <label htmlFor="map-project-coords" className={label}>
              Project Coordinates (Lat, Lng){' '}
              <span className="font-normal normal-case text-slate-400">(optional)</span>
            </label>
            <input
              id="map-project-coords"
              className={field}
              value={coordsInput}
              onChange={(e) => setCoordsInput(e.target.value)}
              placeholder="e.g. 27.71472397379781, 85.31810623961033"
            />
            {parsedCoords.error && (
              <p className="mt-1 text-xs text-red-600">{parsedCoords.error}</p>
            )}
            {parsedCoords.coords && (
              <p className="mt-1 text-xs text-emerald-700 font-medium">
                ★ Yellow star plotted at {parsedCoords.coords.lat.toFixed(6)}, {parsedCoords.coords.lng.toFixed(6)}
              </p>
            )}
          </div>

          {/* Export buttons */}
          <div className="space-y-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={downloadPdf}
              disabled={!svg || !!busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <FileText className="h-4 w-4" />
              {busy === 'pdf' ? 'Preparing PDF…' : 'Download Report-Ready PDF'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={downloadPng}
                disabled={!svg || !!busy}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
              >
                <ImageIcon className="h-4 w-4 text-slate-500" />
                {busy === 'png' ? 'Preparing…' : 'PNG (HD)'}
              </button>
              <button
                type="button"
                onClick={downloadSvg}
                disabled={!svg || !!busy}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
              >
                <FileCode2 className="h-4 w-4 text-slate-500" />
                SVG (Vector)
              </button>
            </div>

            <div className="flex items-center justify-between pt-1">
              {svg ? (
                <button
                  type="button"
                  onClick={copyShareLink}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-700 hover:text-navy-900"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-green-600" />
                      <span className="text-green-700">Link copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" />
                      Copy shareable link
                    </>
                  )}
                </button>
              ) : (
                <span />
              )}

              {(pCode !== '' || query) && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* ---------------- preview ---------------- */}
        <section className="min-w-0 flex flex-col">
          {error && (
            <p className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <nav
              className="flex flex-wrap items-center gap-1.5 text-sm text-slate-600"
              aria-label="Selected administrative hierarchy"
            >
              {[
                province?.name,
                district && `${district.name} District`,
                muni && muniLabel(muni.name, muni.type),
                ward !== '' ? `Ward ${ward}` : '',
              ]
                .filter(Boolean)
                .map((t, i, a) => (
                  <span key={i} className="flex items-center gap-1.5">
                    <span
                      className={
                        i === a.length - 1
                          ? 'rounded-full bg-navy-50 px-2.5 py-0.5 font-semibold text-navy-800'
                          : ''
                      }
                    >
                      {t}
                    </span>
                    {i < a.length - 1 && <span className="text-slate-300">›</span>}
                  </span>
                ))}
              {!province && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-navy-600" />
                  4-Panel Study Area Map Preview (Nepal → District → Municipality → Ward)
                </span>
              )}
            </nav>

            {svg && (
              <button
                type="button"
                onClick={() => setFullscreen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Expand Preview
              </button>
            )}
          </div>

          <div
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            style={{ aspectRatio: '1100 / 850' }}
          >
            {svg ? (
              <div
                className="h-full w-full"
                dangerouslySetInnerHTML={{
                  __html: svg.replace(
                    /width="\d+" height="\d+"/,
                    'width="100%" height="100%"'
                  ),
                }}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-50/50 p-8 text-center">
                {ward !== '' && !dData ? (
                  <>
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-navy-700" />
                    <p className="text-sm font-medium text-slate-600">
                      Loading district & ward boundaries…
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
                      <Download className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-slate-800">
                        Your 4-Panel Study Area Map will appear here
                      </p>
                      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                        No QGIS, ArcGIS, or shapefiles required. Search a municipality on
                        the left or pick Province, District, Municipality, and Ward to
                        generate a print-ready map in seconds.
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Fullscreen Preview Modal */}
      {fullscreen && svg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded Study Area Map Preview"
        >
          <div className="relative flex max-h-[95vh] w-full max-w-6xl flex-col rounded-2xl bg-white p-3 sm:p-4 shadow-2xl">
            <div className="mb-2 flex items-center justify-between gap-3 px-1">
              <p className="truncate text-sm font-semibold text-slate-800">{title}</p>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close expanded preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div
              className="flex-1 overflow-auto rounded-xl border border-slate-200 bg-white"
              style={{ aspectRatio: '1100 / 850' }}
            >
              <div
                className="h-full w-full"
                dangerouslySetInnerHTML={{
                  __html: svg.replace(
                    /width="\d+" height="\d+"/,
                    'width="100%" height="100%"'
                  ),
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
