# StreamApp · Frontend

Ein kleiner Filmkatalog mit Suche, regionalen Streaming-Anbietern und einer persönlichen Watchlist. Gäste können Filme suchen. Nach der Anmeldung erscheint „Merken“. Die gespeicherten Filme sind mit demselben Konto auch auf einem anderen Gerät verfügbar.

## Lokal starten

Starte das [Backend und PostgreSQL](https://github.com/Carlshg/StreamApp-BackEnd) und führe im Frontend-Ordner mit Node.js 24 aus:

```sh
npm ci
npm run dev
```

Öffne [localhost:5173](http://localhost:5173). Vite verarbeitet die React-Komponenten mit JSX, lädt Änderungen beim Entwickeln nach und leitet lokale Anfragen an `/api` zu Spring auf Port 8080 weiter. Mit `npm run build` erzeugt es die statischen Dateien in `dist/`.

## Aufbau

- `src/main.jsx` verbindet Katalog, Konto und Watchlist. `Catalog.jsx` zeichnet die Filmliste, `Dialogs.jsx` enthält Filmdetails und Anmeldung.
- Das Layout steht in `src/style.css`. Kopfzeile, Suche, Filmzeilen und Formulare verwenden Flexbox.
- `src/watchlist.js` liest und ändert die Watchlist über die angemeldete Sitzung. Alte Browserlisten werden keinem Konto automatisch zugeordnet.
- Die UI-Texte für Deutsch und Englisch liegen in `src/locales/`. Die Sprache ist unabhängig vom Angebotsland.

## Browsertests

Starte Backend und Frontend im Demomodus. Führe einmal `npx playwright install chromium` und dann `npm run test:e2e` aus. Alternativ kann `CHROMIUM_PATH` auf Chromium zeigen. Die Tests legen eigene Konten an.

## Bildquellen

Die Fotos illustrieren den fiktiven Katalog. Die sechs lokalen Zuschnitte stammen von Unsplash. [Blaue Stunde](https://images.unsplash.com/photo-1519501025264-65ba15a82390) · [Die letzte Welle](https://images.unsplash.com/photo-1475924156734-496f6cac6ec1) · [Hinter den Dünen](https://images.unsplash.com/photo-1509316785289-025f5b846b35) · [Lichtjahre](https://images.unsplash.com/photo-1462331940025-496dfbfc7564) · [Nordgrat](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b) · [Zwischen den Bäumen](https://images.unsplash.com/photo-1441974231531-c6227db76b6e) · [Unsplash-Lizenz](https://unsplash.com/license)
