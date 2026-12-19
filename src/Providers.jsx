import { useLocale } from './i18n'

// Wo es keine passende Suchadresse gibt, öffne ich die Website des Anbieters.
const sites = new Map([
  ['Disney+', 'https://www.disneyplus.com/'],
  ['Paramount Plus', 'https://www.paramountplus.com/'],
  ['Paramount+', 'https://www.paramountplus.com/'],
  ['HBO Max', 'https://www.hbomax.com/'],
  ['Max', 'https://www.hbomax.com/'],
  ['Hulu', 'https://www.hulu.com/'],
  ['Peacock', 'https://www.peacocktv.com/'],
  ['WOW', 'https://www.wowtv.de/'],
  ['Sky Go', 'https://www.sky.de/sky-go'],
  ['RTL+', 'https://plus.rtl.de/'],
  ['RTL Plus', 'https://plus.rtl.de/'],
  ['Joyn', 'https://www.joyn.de/'],
  ['Joyn Plus', 'https://www.joyn.de/'],
  ['MagentaTV', 'https://web.magentatv.de/'],
  ['Pluto TV', 'https://pluto.tv/'],
  ['Tubi TV', 'https://tubitv.com/'],
  ['Rakuten TV', 'https://www.rakuten.tv/'],
])

function providerUrl(provider, title, country) {
  // TMDB nennt pro Land die Anbieter. Wo es geht, öffne ich gleich die Suche nach diesem Film.
  const query = encodeURIComponent(title)
  switch (provider) {
    case 'Netflix':
    case 'Netflix Standard with Ads':
      return 'https://www.netflix.com/search?q=' + query
    case 'Amazon Video':
    case 'Amazon Prime Video':
    case 'Amazon Prime Video with Ads':
    case 'Prime Video':
      return 'https://www.primevideo.com/search?phrase=' + query
    case 'Apple TV':
    case 'Apple TV+':
    case 'Apple TV Store':
      return 'https://tv.apple.com/' + country.toLowerCase() + '/search?term=' + query
    case 'ARTE':
    case 'Arte':
      return 'https://www.arte.tv/' + (country === 'FR' ? 'fr' : 'de') + '/search/?q=' + query
    case 'ARD Mediathek':
      return 'https://www.ardmediathek.de/suche/' + query
    case 'ZDF':
      return 'https://www.zdf.de/suche?q=' + query
    case 'YouTube':
      return 'https://www.youtube.com/results?search_query=' + query
    case 'Google Play Movies':
      return 'https://play.google.com/store/search?c=movies&q=' + query
    case 'Crunchyroll':
      return 'https://www.crunchyroll.com/search?q=' + query
    case 'MUBI':
      return 'https://mubi.com/search?query=' + query
    default:
      return sites.get(provider)
  }
}

export default function Providers({ movie, country }) {
  const { t } = useLocale()
  // Ein Anbieter kann denselben Film z. B. zum Leihen und Kaufen anbieten. Ein Link reicht dafür.
  const providers = new Map()
  for (const { provider, kind } of movie.offers) {
    if (!providers.has(provider)) providers.set(provider, [])
    providers.get(provider).push(t[kind])
  }

  if (!providers.size) return <p>{t.noOffers}</p>
  return <ul className="providers row">
    {Array.from(providers, ([provider, kinds]) => {
      // Für unbekannte Dienste führt der regionale TMDB-Link zu den Angeboten für genau diesen Film.
      const direct = providerUrl(provider, movie.title, country)
      const url = direct || movie.watchUrl
      return <li key={provider}>
        {url ? <a href={url} target="_blank" rel="noopener noreferrer">
          {provider}{!direct && ' (' + t.viaTmdb + ')'}
        </a> : provider}
        <small>{kinds.join(' · ')}</small>
      </li>
    })}
  </ul>
}
