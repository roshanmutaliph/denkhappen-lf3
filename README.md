# Denkhappen LF3

Lern-App für Automobilkaufleute am Joseph-DuMont-Berufskolleg (Lernfeld 3 „Teile & Zubehör beschaffen und lagern“, Kann-Liste A–L).

**App öffnen:** https://roshanmutaliph.github.io/denkhappen-lf3/

Direkt zu einem Thema: `#recht`, `#eigentum`, `#angebotsvergleich`, `#bestellmenge`, `#bestellzeitpunkt`, `#lagerorganisation`, `#eigenfremd`, `#lagerkennzahlen`, `#zahlungsverkehr`, `#skonto`, `#schlechtleistung`, `#lieferverzug` an die Adresse anhängen.

Der Lernstand wird nur im Browser des jeweiligen Geräts gespeichert, es werden keine Daten übertragen.
App-Symbol und Link-Vorschau: `icons/`, `manifest.webmanifest` (App lässt sich auf dem Handy zum Startbildschirm hinzufügen).
Schriftart: Atkinson Hyperlegible (SIL Open Font License, siehe `fonts/OFL-LICENSE.txt`), lokal eingebunden.

## Links für die Lehrkraft

**Countdown zur Klassenarbeit:** `#ka=JJJJ-MM-TT` an die Adresse hängen, optional `&bereiche=A-C` und `&name=KA%201`.
Beispiel: `https://roshanmutaliph.github.io/denkhappen-lf3/#ka=2027-01-20&bereiche=A-C&name=KA%201`
Die App merkt sich den Termin auf dem Gerät und zeigt auf der Startseite die verbleibenden Tage und das Tagesziel (richtige Antworten pro Tag). Nach dem Termin verschwindet die Kachel. Löschen: `#ka=aus`. Schüler*innen können den Termin auch selbst unter „📅 Klassenarbeit-Termin“ eintragen.

**Klassenziel:** `#klasse=CODE` (2–16 Zeichen A–Z, 0–9, -), optional `&ziel=5000&bis=JJJJ-MM-TT`. Ausschalten: `#klasse=aus`.
Beispiel: `https://roshanmutaliph.github.io/denkhappen-lf3/#klasse=AK24B&ziel=5000`
Funktioniert erst, wenn in `index.html` bei `const KLASSE_URL='…'` die Adresse der Google-Apps-Script-Web-App steht (Code und Anleitung: `klassenziel-apps-script.gs.txt`). Übertragen werden nur Klassencode, eine zufällige Gerätekennung und die Zahl richtiger Antworten.

Beides lässt sich kombinieren: `#ka=2027-01-20&bereiche=A-C&klasse=AK24B&ziel=5000`
