type PanelConfig = {
  ratedPowerKw: number; // e.g. 0.4 for 400W panel
  efficiency: number; // e.g. 0.20
  tiltDeg: number; // e.g. 20
  azimuthDeg: number; // 0 = north (southern hemisphere), 90 = east
  systemLoss: number; // e.g. 0.85 (15% losses)
};

type Location = {
  lat: number;
  lon: number;
};

type OutputRow = {
  time: string;
  kwh: number;
};

// Melbourne
const MELBOURNE: Location = {
  lat: -37.8136,
  lon: 144.9631,
};

// --- Solar position (simplified but good enough) ---
function solarDeclination(dayOfYear: number): number {
  return 23.45 * Math.sin((2 * Math.PI * (284 + dayOfYear)) / 365);
}

function solarHourAngle(hour: number): number {
  return (hour - 12) * 15; // degrees
}

function solarElevation(lat: number, decl: number, hourAngle: number): number {
  const rad = Math.PI / 180;

  const sinElev =
    Math.sin(lat * rad) * Math.sin(decl * rad) +
    Math.cos(lat * rad) * Math.cos(decl * rad) * Math.cos(hourAngle * rad);

  return Math.asin(sinElev) / rad;
}

// --- Clear sky irradiance approximation ---
function clearSkyIrradiance(elevationDeg: number): number {
  if (elevationDeg <= 0) return 0;

  // simple atmospheric attenuation model
  const sinElev = Math.sin((elevationDeg * Math.PI) / 180);
  return 1000 * Math.pow(sinElev, 1.2); // W/m²
}

// --- Panel angle correction ---
function panelFactor(elevationDeg: number, tiltDeg: number): number {
  const rad = Math.PI / 180;

  const incidence = Math.cos((90 - elevationDeg - tiltDeg) * rad);

  return Math.max(0, incidence);
}

// --- Main generator ---
export function generateDailyProfile(
  dayOfYear: number,
  panel: PanelConfig,
  location: Location,
  seasonalFactor: number, // 0 = winter low, 1 = summer clear
): OutputRow[] {
  const rows: OutputRow[] = [];

  const decl = solarDeclination(dayOfYear);

  for (let i = 0; i < 48; i++) {
    const hour = i * 0.5;

    const ha = solarHourAngle(hour);
    const elev = solarElevation(location.lat, decl, ha);

    const irradiance = clearSkyIrradiance(elev);

    const panelAdj = panelFactor(elev, panel.tiltDeg);

    // seasonal interpolation (simple scaling)
    const seasonalScale = 0.4 + 0.6 * seasonalFactor;
    // winter ~40%, summer ~100%

    const powerKw =
      (irradiance / 1000) *
      panel.ratedPowerKw *
      panelAdj *
      panel.systemLoss *
      seasonalScale;

    const kwh = powerKw * 0.5; // 30 min interval

    rows.push({
      time: `${String(Math.floor(hour)).padStart(2, "0")}:${hour % 1 ? "30" : "00"}`,
      kwh,
    });
  }

  return rows;
}
