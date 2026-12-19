# StreamApp · Next.js-Frontend

Ein kleiner Filmkatalog mit Suche, regionalen Streaming-Anbietern und einer persönlichen Watchlist. Gäste können Filme suchen. Nach der Anmeldung erscheint „Merken“. Die gespeicherten Filme sind mit demselben Konto auch auf einem anderen Gerät verfügbar.

## Lokal starten

Starte das [Backend und PostgreSQL](https://github.com/Carlshg/StreamApp-BackEnd) und führe im Frontend-Ordner mit Node.js 24 aus:

```sh
npm ci
npm run dev
```

Öffne [localhost:3000](http://localhost:3000). Next.js leitet `/api` an Spring Boot auf Port 8080 weiter. Der Browser verwendet für Anmeldung und Watchlist dieselbe Adresse wie für die Oberfläche. Bei abweichender Backend-Adresse setze `BACKEND_URL` vor dem Dev-Start oder vor dem Build.

Sobald im Backend die Auth0-Domain eingetragen ist, erscheint unter **Anmelden** der Button **Social Login über Auth0**. Die Auswahl der Anbieter läuft über Auth0 Universal Login. Die Rückleitung geht an `http://localhost:3000/api/auth/callback/auth0`. Die [Auth0-Einstellungen im Backend](https://github.com/Carlshg/StreamApp-BackEnd#social-login-%C3%BCber-auth0) beschreiben die Einrichtung.

Für den Produktionsmodus:

```sh
npm run build
npm start
```

## Aufbau

- Der App Router hat zwei Seiten: `src/app/page.jsx` für den Katalog (`/`) und `src/app/watchlist/page.jsx` für die persönliche Watchlist (`/watchlist`).
- `src/app/layout.jsx` bindet das gemeinsame Layout ein. `src/AppShell.jsx` verwaltet Sitzung und Navigation. `src/MovieGuide.jsx` zeigt die Filmliste, `src/Dialogs.jsx` Filmdetails und Konto.
- Das Layout steht in `src/style.css`. Kopfzeile, Suche, Filmzeilen und Formulare verwenden Flexbox.
- `src/watchlist.js` liest und ändert die Watchlist über die angemeldete Sitzung. Alte Browserlisten werden keinem Konto automatisch zugeordnet.
- Die UI-Texte für Deutsch und Englisch liegen in `src/locales/`. Die Sprache ist unabhängig vom Angebotsland.

## Film auswählen

Im Dialog gruppiert `Providers.jsx` Abo, kostenlose Streams, Leihe und Kauf nach Anbieter. Die Links öffnen nach Möglichkeit die Titelsuche, sonst die Website des Dienstes. Bei unbekannten Diensten führt der mit „über TMDB“ gekennzeichnete Link zur regionalen Angebotsseite des Films.

Für On-Demand zählen Abo und kostenlose Streams, auch mit Werbung. Fehlen sie im gewählten Land, markiert `AvailabilityMap.jsx` die verfügbaren Länder blau. Mit Mausrad, zwei Fingern oder den Zoomtasten lässt sich die Karte vergrößern. Ein Klick auf ein Land oder seinen Namen wechselt die Region im offenen Dialog und im Katalog.

Im Demomodus zeigt „Nordgrat“ bei Auswahl von Deutschland eine Leihe und die Karte mit Österreich und Frankreich. „Zwischen den Bäumen“ zeigt die Kaufmeldung.

## Browsertests

Starte Backend und Frontend im Demomodus. Führe einmal `npx playwright install chromium` und dann `npm run test:e2e` aus. Alternativ kann `CHROMIUM_PATH` auf Chromium zeigen. Die Tests legen eigene Konten an.

## Bildquellen

Die eingefärbte Weltkarte basiert auf [MapSVG](https://mapsvg.com/maps/world) in der Fassung von [Victor Cazanave](https://github.com/VictorCazanave/svg-maps/tree/master/packages/world) unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Die Fotos illustrieren den fiktiven Katalog. Die sechs lokalen Zuschnitte stammen von Unsplash. [Blaue Stunde](https://images.unsplash.com/photo-1519501025264-65ba15a82390) · [Die letzte Welle](https://images.unsplash.com/photo-1475924156734-496f6cac6ec1) · [Hinter den Dünen](https://images.unsplash.com/photo-1509316785289-025f5b846b35) · [Lichtjahre](https://images.unsplash.com/photo-1462331940025-496dfbfc7564) · [Nordgrat](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b) · [Zwischen den Bäumen](https://images.unsplash.com/photo-1441974231531-c6227db76b6e) · [Unsplash-Lizenz](https://unsplash.com/license)
