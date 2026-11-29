const API = "https://transport.integration.sl.se/v1";
const SITE_NAME = "Hallunda";
const REFRESH_MS = 60000; // SL/Trafiklab caches departure responses for about 60 seconds.
let siteId = null;
let loading = false;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function formatTime(value) {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("sv-SE",{hour:"2-digit",minute:"2-digit"});
}
function minutesUntil(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return Math.max(0, Math.round((d.getTime()-Date.now())/60000));
}
function relative(value) {
  const mins = minutesUntil(value);
  if (mins === null) return "";
  if (mins <= 0) return "Nu";
  if (mins === 1) return "1 min";
  return `${mins} min`;
}
async function getSiteId() {
  if (siteId) return siteId;
  const response = await fetch(`${API}/sites?expand=true`);
  if (!response.ok) throw new Error("Kunde inte hämta SL:s stationslista.");
  const sites = await response.json();
  const match = sites.find(s => (s.name || "").toLocaleLowerCase("sv-SE") === SITE_NAME.toLocaleLowerCase("sv-SE"));
  if (!match) throw new Error("Hittade inte stationen Tullinge i SL:s stationsregister.");
  siteId = match.id;
  return siteId;
}
function render(data) {
  const list = (data.departures || []).filter(d => d.line && d.line.transport_mode === "METRO");
  list.sort((a,b) => new Date(a.expected || a.scheduled) - new Date(b.expected || b.scheduled));
  if (!list.length) {
    $("departures").innerHTML = `<div class="empty">Inga kommande pendeltågsavgångar hittades just nu.</div>`;
  } else {
    $("departures").innerHTML = list.slice(0,12).map(d => {
      const expected = d.expected || d.scheduled;
      const scheduled = d.scheduled;
      const delayed = expected && scheduled && Math.abs(new Date(expected)-new Date(scheduled)) > 60000;
      const cancelled = String(d.state || "").toUpperCase().includes("CANCEL");
      const line = d.line.designation || d.line.name || "Tåg";
      const platform = d.stop_point?.designation ? `Spår ${d.stop_point.designation}` : (d.stop_point?.name || "Pendeltåg");
      const timeText = d.display || relative(expected);
      return `<article class="departure ${cancelled ? "cancelled" : ""}">
        <div class="line">${esc(line)}</div>
        <div><div class="destination">${esc(d.destination || d.direction || "Okänd destination")}</div>
        <div class="meta">${esc(platform)}${d.via ? " · via " + esc(d.via) : ""}${cancelled ? " · INSTÄLLD" : ""}</div></div>
        <div class="time"><strong class="${delayed ? "delay" : ""}">${esc(timeText)}</strong><span>${formatTime(expected)}</span></div>
      </article>`;
    }).join("");
  }
  const notices = (data.stop_deviations || []).map(x => x.message).filter(Boolean);
  $("disruptions").hidden = !notices.length;
  $("disruptions").innerHTML = notices.length ? `<strong>Trafikinformation</strong><br>${notices.map(esc).join("<br>")}` : "";
}
async function loadDepartures() {
  if (loading) return;
  loading = true;
  $("status").textContent = "Uppdaterar avgångar…";
  $("refresh").classList.add("spinning");
  try {
    const id = await getSiteId();
    const response = await fetch(`${API}/sites/${id}/departures`);
    if (!response.ok) throw new Error(`SL:s API svarade med felkod ${response.status}.`);
    const data = await response.json();
    render(data);
    $("status").textContent = "Avgångar hämtade från SL.";
    $("updated").textContent = `Senast uppdaterad ${new Date().toLocaleTimeString("sv-SE",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}`;
  } catch (error) {
    $("status").textContent = error.message || "Kunde inte hämta avgångar. Kontrollera internetanslutningen.";
    if (!$("departures").children.length) $("departures").innerHTML = `<div class="empty">Avgångstavlan kunde inte laddas. Tryck på uppdatera för att försöka igen.</div>`;
  } finally {
    loading = false;
    $("refresh").classList.remove("spinning");
  }
}
$("refresh").addEventListener("click", loadDepartures);
$("clock").textContent = new Date().toLocaleDateString("sv-SE",{weekday:"short",day:"numeric",month:"short"});
loadDepartures();
setInterval(loadDepartures, REFRESH_MS);

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}