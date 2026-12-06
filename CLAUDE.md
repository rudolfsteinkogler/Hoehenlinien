# Höhenlinien – Blog zum Three Peaks Bike Race 2027

Statische Webseite für GitHub Pages (kein Build-Schritt). Leser: Familie und Freunde von Rudolf.

## Aufbau
- `index.html` Startseite · `renntagebuch.html` · `drei-gipfel.html` · `kopfsache.html` · `training.html` · `equipment.html`
- Einzelbeiträge liegen flach im Hauptordner: `geschichte-<titel>.html`, `ausfahrt-<JJJJ-MM-TT>-<ort>.html`, im Rennen `etappe-<n>-<ort>.html`
- `assets/style.css` gemeinsame Stile · `assets/site.js` Rennmodus, Countdown, Live-Tracking-Link, Karten
- `assets/strecken.json` Streckendaten für die Karten (je Strecke: lat, lon, ele, gr = Steigung in %, km, Highlights)
- `fotos/` Bilder, fürs Web verkleinert (längste Seite max. 1400 px, JPEG ~72 %)
- Karten: `<div class="karte" data-track="ID"></div>` plus Leaflet-Einbindung im `<head>` (siehe `drei-gipfel.html`)

## Neuer Eintrag (Ablauf)
1. Strava-Aktivität über den Strava-Connector holen (Zusammenfassung, Streams `location`, `altitude`, `distance`).
2. Strecke für `assets/strecken.json` aufbereiten: auf 100 m neu abtasten, Höhe gleitend glätten (5 Punkte), Steigung über ±200 m, Highlights mit Nummer und Name.
3. Fotos vom Nutzer im Chat übernehmen, verkleinern, nach `fotos/` legen.
4. Text aus Rudolfs Stichworten schreiben: Ich-Form, schlicht, für Familie und Freunde, keine Fachbegriffe ohne Erklärung, nichts erfinden, was er nicht gesagt hat oder was nicht in den Daten steht.
5. Seite nach Vorlage der bestehenden Beiträge anlegen, auf `training.html` (Ausfahrten in die Wochenliste einsortieren), `kopfsache.html` (Geschichten), `renntagebuch.html` (Etappen) und in „Neu im Blog“ auf `index.html` verlinken.
6. Entwurf zeigen und erst nach Rudolfs OK committen und pushen.

## Regeln
- Zahlen ohne Rückfrage aktualisieren und veröffentlichen (Rudolfs Wunsch): Trainingswochen auf `training.html` (neue KW ergänzen), Jahressumme „2026 bis jetzt“ und „Seit Trainingsstart“ auf `index.html` immer aus Strava nachziehen. Alle anderen Änderungen weiterhin erst nach OK.
- Die eigene Rennroute bleibt bis zum Start geheim: vor dem 3. Juli 2027 keine Karten von Fahrten auf der geplanten Rennroute.
- Farben: Hintergrund #FAFAF7, Text #1C1C1A, Akzent #C2410C, Strecke #E0662E. Schrift Inter und IBM Plex Mono.
- Termine und Tracking-Link stehen gesammelt oben in `assets/site.js`.
- Testen des Rennmodus: Seite mit `?rennmodus=an` aufrufen.
