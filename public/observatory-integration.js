/* Restore the chart most recently cast on this device for Blueprint and Journey. */
function loadObservatorySummary() {
  try {
    const saved = JSON.parse(localStorage.getItem('inner-orbit:imported-birth:v1') || 'null');
    const summary = JSON.parse(sessionStorage.getItem('inner-orbit:chart-summary') || 'null');
    if (!saved || !summary || JSON.stringify(saved) !== JSON.stringify(summary.input)) return;
    const { chart } = summary;
    if (!chart || chart.planets?.length !== 10 || !Number.isFinite(chart.utcMs)
      || !chart.planets.every(planet => Number.isFinite(planet.lon))) return;
    natalChart = {
      input: { date: saved.date, time: saved.time, cityLabel: chart.placeLabel, lat: saved.lat, lon: saved.lon, zone: saved.tz, unknown: !saved.timeKnown },
      utc: new Date(chart.utcMs).toISOString(),
      planets: chart.planets.map(planet => ({ name: planet.name, longitude: planet.lon, retrograde: planet.retro })),
      asc: chart.timeKnown ? chart.ascLon : null,
      mc: chart.timeKnown ? chart.mcLon : null,
      cusps: chart.timeKnown ? chart.cusps : [],
      unknown: !chart.timeKnown,
      precision: chart.ephemeris.name,
    };
    natalUpdateThemes();
  } catch { /* The Blueprint still has its labeled sample. */ }
}

function installImportedObservatory() {
  loadObservatorySummary();
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      loadObservatorySummary();
      if (['blueprint', 'insights', 'journey'].includes(state.route)) render();
    }
  });
  document.getElementById('clear-data').addEventListener('click', () => {
    try {
      localStorage.removeItem('inner-orbit:imported-birth:v1');
      sessionStorage.removeItem('inner-orbit:chart-summary');
    } catch {}
  });
  views['observatory-classic'] = views.observatory;
  views['alchemy-classic'] = () => {
    location.replace('/alchemy');
    return '<p>Opening Inner Alchemy…</p>';
  };
  for (const [route, query] of [['observatory', ''], ['expert', '?mode=deep'], ['soul-journal', '?journal=1']]) {
    views[route] = () => {
      location.replace(location.protocol === 'file:' ? 'observatory/index.html' + query : '/observatory/' + query);
      return '<p>Opening the Observatory…</p>';
    };
  }
}
