HALLUNDA AVGÅNGAR – STARTPAKET

Detta är en första PWA-version för iPhone. Den visar tunnelbaneavgångar från Hallunda via SL:s officiella Transport API.

VIKTIGT
- Hallunda är en pendeltågsstation, inte en tunnelbanestation.
- Appen hämtar stations-ID automatiskt från SL:s /sites-endpoint.
- Avgångar uppdateras var 60:e sekund. Trafiklab anger att avgångsdata cachas omkring 60 sekunder.
- Appen visar Trafiklab/SL-attribution i sidfoten.
- API:et är ett SL/Trafiklab-gränssnitt utan API-nyckel enligt aktuell dokumentation.
- Det här är en klientbaserad prototyp. Om SL ändrar API:et eller webbläsarens CORS-regler kan en liten proxy behövas.

TESTA PÅ DATOR
1. Packa upp zip-filen.
2. Starta en lokal webbserver i mappen, t.ex. `python3 -m http.server 8000`.
3. Öppna http://localhost:8000 i webbläsaren.
   (Service worker/installationsfunktioner kräver localhost eller HTTPS.)

PUBLICERA FÖR IPHONE
1. Lägg filerna på en HTTPS-webbserver, exempelvis GitHub Pages eller Netlify.
2. Öppna den publicerade adressen i Safari på iPhone.
3. Tryck Dela → Lägg till på hemskärmen.
4. Öppna appen från hemskärmen.

FÖRSTA VERSIONEN
- Fast station: Hallunda
- Avgångar sorterade på förväntad avgångstid
- Destination, linje, spår/plattform, klockslag och relativa minuter
- Trafikinformation från stationen när SL skickar sådan
- Manuell uppdatering och automatisk uppdatering var 60:e sekund

KÄLLOR / DOKUMENTATION
https://www.trafiklab.se/api/other-apis/sl/transport/
https://www.trafiklab.se/sv/api/our-apis/trafiklab-realtime-apis/timetables/
