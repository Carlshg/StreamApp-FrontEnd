import { useState } from 'react'
import world from '@svg-maps/world'
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch'
import { useLocale } from './i18n'

// Die Karte zeichnet manche Inseln einzeln. Für die API gehören sie zu einem gemeinsamen Gebiet.
function region(id) {
  if (id.startsWith('um-')) return 'UM'
  if (id === 'go' || id === 'ju') return 'TF'
  return id.toUpperCase()
}

export default function AvailabilityMap({ countries, onCountry }) {
  const { t, lang, countryName } = useLocale()
  const [hovered, setHovered] = useState('')
  const available = new Set(countries)
  const sorted = [...countries].sort((a, b) => countryName(a).localeCompare(countryName(b), lang))

  return <section className="availability" aria-label={t.onDemandIn}>
    {/* Beim Ziehen und Zoomen verschiebt sich nur die Karte, die Buttons bleiben erreichbar. */}
    <TransformWrapper maxScale={32} doubleClick={{ disabled: true }} keyboard={{ disabled: false }}>
      {({ zoomIn, zoomOut, resetTransform }) => <>
        <div className="row map-tools">
          <strong>{t.onDemandIn}</strong>
          <div className="row">
            <button type="button" aria-label={t.zoomOut} onClick={() => zoomOut(0.5)}>−</button>
            <button type="button" aria-label={t.zoomIn} onClick={() => zoomIn(0.5)}>+</button>
            <button type="button" onClick={() => resetTransform()}>{t.resetMap}</button>
          </div>
        </div>
        <div className="map-frame" onPointerLeave={() => setHovered('')}>
          <TransformComponent wrapperStyle={{ width: '100%' }} contentStyle={{ width: '100%' }}>
            <svg viewBox={world.viewBox} role="img" aria-label={t.onDemandIn}
              onPointerOver={event => setHovered(event.target.dataset.country || '')}>
              {world.locations.map(({ id, path }) => {
                const code = region(id)
                // Ein Klick lädt dieselbe Detailansicht wie die Länderauswahl oben im Dialog.
                return <path key={id} d={path} data-country={code} aria-label={countryName(code)}
                  className={available.has(code) ? 'available' : undefined} onClick={() => onCountry(code)} />
              })}
            </svg>
          </TransformComponent>
          {hovered && <span role="tooltip">{countryName(hovered)}</span>}
        </div>
      </>}
    </TransformWrapper>
    {/* Auch kleine Inseln lassen sich so per Tastatur oder auf dem Handy auswählen. */}
    <div className="row available-countries">
      {sorted.map(code => <button type="button" key={code} className="title"
        onClick={() => onCountry(code)}>{countryName(code)}</button>)}
    </div>
    <small><a href="https://mapsvg.com/maps/world">MapSVG</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
  </section>
}
