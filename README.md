# StreamApp · Frontend

Schlichter Streaming-Guide mit React und Vite. Die Titelsuche verwendet den TMDB-Katalog, wenn im Backend ein Read Access Token gesetzt ist. Ohne Token zeigt sie sechs Beispielfilme. Die Detailansicht zeigt die Anbieter im gewählten Land. Über das Plus am Cover merkst du dir einen Film auf diesem Gerät.

## Lokal starten

Starte zuerst das [StreamApp-Backend](https://github.com/Carlshg/StreamApp-BackEnd) auf Port 8080. Öffne dann ein zweites Terminal in diesem Repo. Für das Frontend eignet sich Node.js ab Version 24. Das Backend benötigt ein JDK ab Version 21.

```sh
npm ci
npm run dev
```

Öffne [localhost:5173](http://localhost:5173). Vite leitet `/api` an das lokale Backend weiter. Die Zieladresse steht in `vite.config.js`. Für eine Veröffentlichung kannst du mit `npm run build` das Verzeichnis `dist/` erzeugen und unter derselben Domain `/api` zum Backend leiten.

## Weiterentwickeln

- **Oberfläche** – `src/main.jsx` verbindet Katalog, Länderansicht und Watchlist. `Catalog.jsx` enthält die Filmkarten, `Dialogs.jsx` die Film- und Profilansicht.
- **Lokalisierung** – Die UI-Texte stehen in `src/locales/de.json` und `en.json`. Beim ersten Besuch wird eine unterstützte Browsersprache übernommen, sonst Deutsch. Die manuelle Auswahl bleibt im Browser gespeichert. Die API erhält die Sprache separat vom Land und liefert übersetzte Filmdaten.
- **Daten** – Die Watchlist verwendet stabile Film-IDs im lokalen Browserspeicher. Unter „Anmelden“ kannst du ein Konto erstellen, dich mit E-Mail und Passwort anmelden und wieder abmelden. Die Watchlist gehört weiterhin zum Browser. TMDB-Cover kommen vom Bilddienst. Die lokalen Democover liegen unter `public/poster/<film-id>.webp`.
- **Browsertests** – Bei laufendem Frontend und Backend im Demomodus (ohne TMDB-Token) einmal `npx playwright install chromium` ausführen, anschließend `npm run test:e2e`. Alternativ kann `CHROMIUM_PATH` auf einen installierten Chromium-Browser zeigen.

## Bildquellen

Die Fotos illustrieren den fiktiven Katalog. Die sechs lokalen Zuschnitte stammen von Unsplash. [Blaue Stunde](https://images.unsplash.com/photo-1519501025264-65ba15a82390) · [Die letzte Welle](https://images.unsplash.com/photo-1475924156734-496f6cac6ec1) · [Hinter den Dünen](https://images.unsplash.com/photo-1509316785289-025f5b846b35) · [Lichtjahre](https://images.unsplash.com/photo-1462331940025-496dfbfc7564) · [Nordgrat](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b) · [Zwischen den Bäumen](https://images.unsplash.com/photo-1441974231531-c6227db76b6e) · [Unsplash-Lizenz](https://unsplash.com/license)

Die lokal eingebundene Weltkarte verwendet die Landflächen von Natural Earth im Maßstab 1:110 Millionen. [Natural Earth](https://www.naturalearthdata.com/downloads/110m-physical-vectors/)
