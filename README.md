# ReOutfitted

Ein Kleiderschrank im Browser, der Outfits vorschlägt. Ausprobieren: **[doudieh.de/reoutfitted](https://doudieh.de/reoutfitted/#beispiel)**

![Vorschlag aus dem Beispielschrank](docs/bildschirmfoto.png)

## Woher die App kommt

Die Idee hatte ich am Anfang meines Studiums: Aus dem, was schon im Schrank liegt, soll ein passendes Outfit entstehen. Der älteste Stand hier ist ein Entwurf vom Juni 2025 mit Datenbank, zu finden unter [`entwurf-2025`](entwurf-2025). Im April 2026 folgte ein Prototyp, der Kombinationen schon bewertet hat, im Dezember 2026 diese App, komplett neu aufgebaut. Programmiert ist sie mit Hilfe von KI (Claude), Idee und Anforderungen stammen von mir.

## Was sie kann

- Kleidung anlegen, bearbeiten und löschen, mit Foto oder mit einer Zeichnung in der gewählten Farbe. Pflicht sind nur Name und Kategorie.
- Den Schrank durchsuchen und nach Kategorie, Anlass und Saison filtern.
- Ein Outfit für Wetter, Regen und Anlass vorschlagen, mit kurzen Gründen. Einzelne Teile lassen sich festhalten oder austauschen.
- Outfits speichern und vermerken, was heute getragen wurde.
- Alles als JSON-Datei sichern und wieder einlesen.
- Deutsch und Englisch, hell und dunkel, am Handy und am Computer.

Zum Ausprobieren gibt es einen Beispielschrank mit zwölf gezeichneten Teilen, der sich mit einem Klick wieder entfernen lässt.

## Wie der Vorschlag rechnet

Die Rechnung steht in [`src/logik/vorschlag.js`](src/logik/vorschlag.js), ohne Oberfläche und mit Tests.

1. Jedes Teil bekommt Punkte: passt die Wärme zum Wetter, ist es bei Regen regenfest, passt es zum Anlass. Kürzlich Getragenes bekommt Abzug.
2. Je Kategorie kommen nur die besten zwölf Teile weiter, damit auch ein großer Schrank schnell bleibt.
3. Daraus werden Kombinationen gebildet: Oberteil und Hose, Shorts oder Rock (oder ein Kleid), Schuhe, bei Kälte oder Regen dazu Jacke oder Mantel.
4. Paare zählen nach Farbe und Stil. Neutrale Farben passen zu allem, bei den übrigen entscheidet der Abstand im Farbkreis. Bei mehr als zwei kräftigen Farben oder zwei Mustern gibt es Abzug.
5. Unter den etwa gleich guten Kombinationen entscheidet der Zufall.

Für Farben zählt die erste gewählte Farbe eines Teils.

## Wo die Daten liegen

Alles liegt in der IndexedDB deines Browsers, auch die Fotos. Sie werden vor dem Speichern auf höchstens 900 Pixel verkleinert. Die App hat keinen Server, lädt nichts von fremden Adressen und zählt nichts mit. Die Sicherungsdatei enthält alle Angaben und Fotos unverschlüsselt.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/logik` | Vorschlag und Prüfung der Sicherungsdatei, ohne Oberfläche |
| `src/ansichten`, `src/komponenten` | Oberfläche in React |
| `src/speicher.js` | Zugriff auf IndexedDB |
| `src/texte.js` | alle Texte in beiden Sprachen |
| `tests` | Tests der Logik |
| `entwurf-2025` | der ältere Stand mit FastAPI und SQLite |

## Starten

Du brauchst Node 22.12 oder neuer.

```sh
npm ci
npm run dev      # Entwicklung
npm test         # Tests
npm run build    # fertige Dateien in dist/
npm run preview  # den Build ansehen
```

Der Build nutzt relative Pfade und läuft deshalb auch in einem Unterordner.

## Grenzen

- Keine Konten und kein Abgleich zwischen Geräten. Für den Umzug gibt es die Sicherungsdatei.
- Browser können gespeicherte Daten löschen, etwa beim Aufräumen oder im privaten Modus. Eine Sicherung schützt davor.
- Der Vorschlag folgt einfachen Regeln, kein maschinelles Lernen. Er ist nur so gut wie die eingetragenen Angaben.
- Das Wetter wählst du selbst.
- Accessoires lassen sich anlegen, kommen im Vorschlag aber noch nicht vor.
- Die Saison dient zum Filtern, nicht zum Rechnen.

## English summary

ReOutfitted is a wardrobe app that runs entirely in the browser and suggests outfits from your own clothes, based on weather, rain and occasion, with short reasons for each suggestion. The idea dates back to the start of my studies. The oldest version here is a draft from June 2025 with a database (see `entwurf-2025`), followed by a prototype in April 2026 and this complete rebuild in December 2026. It was programmed with the help of AI (Claude); the idea and the requirements are mine. Data and photos stay in IndexedDB; there is no server and no tracking. The interface is available in German and English. Run `npm ci` and `npm run dev`.

## Lizenz

[MIT](LICENSE). Die Schrift Geist steht unter der SIL Open Font License.
