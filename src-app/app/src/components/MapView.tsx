import L from 'leaflet'
import { useEffect, useRef } from 'react'
import { byId } from '../data'
import type { Flat, Marks } from '../types'

interface Props {
  flats: Flat[]
  marks: Marks
  opened: string[]
  /** changes when the map should zoom to the found flats again */
  fitToken: number
  /** "show on map" request from a card */
  focus: { id: string; n: number } | null
  /** true while the user's own map position limits the list */
  locked: boolean
  onOpen: (ids: string[]) => void
  onArea: (bounds: L.LatLngBounds) => void
}

export function MapView(props: Props) {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map>(null)
  const pins = useRef<L.LayerGroup>(null)
  const auto = useRef(false)
  const needFit = useRef(true)
  const latest = useRef(props)
  latest.current = props

  /** move the map from code, without treating it as the user's choice */
  const quietly = (move: () => void) => {
    auto.current = true
    move()
    auto.current = false
  }

  const fit = () => {
    const m = map.current!
    if (!box.current!.clientWidth) {
      needFit.current = true
      return
    }
    needFit.current = false
    m.invalidateSize()
    const points = latest.current.flats.flatMap((d) => (d.geo ? [d.geo] : []))
    if (!points.length) return
    // skip the farthest 1% on each side so one remote flat does not shrink the rest
    const span = (i: 0 | 1) => {
      const v = points.map((p) => p[i]).sort((a, b) => a - b)
      const k = Math.floor(v.length / 100)
      return [v[k], v[v.length - 1 - k]]
    }
    const [s, n] = span(0)
    const [w, e] = span(1)
    quietly(() => m.fitBounds([[s, w], [n, e]], { padding: [30, 30], maxZoom: 15, animate: false }))
  }

  useEffect(() => {
    const m = L.map(box.current!).setView([46.4, 30.72], 12)
    map.current = m
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18,
      attribution: 'Tiles &copy; Esri',
    }).addTo(m)
    pins.current = L.layerGroup().addTo(m)
    const sizeClass = () => box.current!.classList.toggle('far', m.getZoom() < 15)
    sizeClass()
    m.on('zoomend', sizeClass)
    m.on('dragend zoomend', () => {
      if (!auto.current && box.current!.clientWidth) latest.current.onArea(m.getBounds())
    })
    const resize = new ResizeObserver(() => {
      if (!box.current!.clientWidth) return
      m.invalidateSize()
      if (needFit.current || (!latest.current.locked && !latest.current.opened.length)) fit()
    })
    resize.observe(box.current!)
    return () => {
      resize.disconnect()
      m.remove()
    }
  }, [])

  useEffect(fit, [props.fitToken])

  useEffect(() => {
    const d = props.focus && byId.get(props.focus.id)
    if (!d?.geo) return
    const m = map.current!
    m.invalidateSize()
    needFit.current = false
    quietly(() => m.setView([d.geo![0], d.geo![1]], 16, { animate: false }))
  }, [props.focus])

  // one circle per place; several flats can share it
  useEffect(() => {
    const layer = pins.current!
    layer.clearLayers()
    const places = new Map<string, Flat[]>()
    for (const d of props.flats) {
      if (!d.geo) continue
      const key = `${d.geo[0].toFixed(5)},${d.geo[1].toFixed(5)}`
      places.set(key, [...(places.get(key) ?? []), d])
    }
    for (const list of places.values()) {
      const [lat, lng] = list[0].geo!
      const cheapest = list.reduce((a, d) => (d.price < a.price ? d : a))
      const fav = list.some((d) => props.marks[d.id]?.s === 'fav')
      const rough = list.every((d) => d.geo![2])
      const more = list.length > 1 ? `<i>+${list.length - 1}</i>` : ''
      const info = `${cheapest.rooms}к · ${cheapest.floor}/${cheapest.fl ?? "?"} эт · ${cheapest.area} м²`
      const icon = L.divIcon({
        className: '',
        html: `<div class="pin${fav ? ' fav' : ''}${rough ? ' rough' : ''}"><b>${cheapest.price.toLocaleString('ru')} $</b>${more}<span>${info}</span></div>`,
        iconSize: [0, 0],
      })
      L.marker([lat, lng], { icon })
        .on('click', () => latest.current.onOpen(list.map((d) => d.id)))
        .addTo(layer)
    }
  }, [props.flats, props.marks])

  // ring around the opened flat, kept clear of the side panel
  const first = props.opened[0]
  useEffect(() => {
    const d = byId.get(first)
    if (!d?.geo) return
    const m = map.current!
    const at: L.LatLngTuple = [d.geo[0], d.geo[1]]
    const ring = L.circleMarker(at, { radius: 20, color: '#e8710a', weight: 5, fillOpacity: 0.15, interactive: false }).addTo(m)
    const panel = document.getElementById('panel')
    if (panel && box.current!.clientWidth) {
      const wide = matchMedia('(min-width:900px)').matches
      quietly(() =>
        m.panInside(at, {
          paddingTopLeft: [40, 40],
          paddingBottomRight: wide ? [panel.offsetWidth + 40, 40] : [40, panel.offsetHeight + 40],
          animate: false,
        }),
      )
    }
    return () => {
      ring.remove()
    }
  }, [first])

  return <div id="map" ref={box} />
}
