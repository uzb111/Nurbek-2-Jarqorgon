const SUMMARY_URL = "../mvp_data/dashboard_summary.json";
const DATA_URL = "../mvp_data/geojson/fields_merged_manual.geojson";
const WEATHER_API_URL = "/api/open-meteo";
const WEATHER_DIRECT_URL = "https://api.open-meteo.com/v1/forecast?latitude=37.5532&longitude=67.44876&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code,soil_moisture_3_to_9cm&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,weather_code,wind_speed_10m_max,precipitation_sum,et0_fao_evapotranspiration&timezone=Asia%2FTashkent&forecast_days=7";
const OFFICIAL_PERIOD_WEATHER_URL = "https://archive-api.open-meteo.com/v1/archive?latitude=37.5532&longitude=67.44876&start_date=2025-04-01&end_date=2025-09-30&daily=precipitation_sum,et0_fao_evapotranspiration&timezone=Asia%2FTashkent";
const OFFICIAL_PERIOD_WEATHER_SNAPSHOT_URL = "../mvp_data/open_meteo_official_period_2025.json";
const DISTRICT_BALANCE_URL = "../mvp_data/district_water_balance.json";
const OFFICIAL_LIMIT_URLS = new Map([
  [2025, "../mvp_data/official_water_limit_2025.json"],
  [2026, "../mvp_data/official_water_limit_2026.json"],
]);
const SEASON_MONTHS = ["Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr"];
const IRRIGATION_RULES_URL = "../mvp_data/config/irrigation_norms.csv";
const ACTUAL_ET_URL = "../mvp_data/actual_et_by_field.json";
const ACTUAL_ET_DASHBOARD_URL = "../mvp_data/jarqorgon_wapor_aeti.json";
const DISTRICT_ANALYTICS_URL = "../mvp_data/district_analytics.json?v=20260730-orchard1";
const FIELD_COMPONENTS_URL = "../mvp_data/geojson/field_components.geojson";
const ORCHARD_FIELDS_URL = "../mvp_data/orchard_fields.json?v=20260730-orchard1";
const NETWORK_SOURCES = {
  kanal: { url: "../mvp_data/geojson/kanal.geojson", label: "Kanallar — 10", color: "#16b8e8", weight: 2.8 },
  zovur: { url: "../mvp_data/geojson/zovur.geojson", label: "Zovurlar — 586", color: "#b88248", weight: 3.2 },
};
// GitHub Pages publishes the complete static dataset. Render every available
// polygon so the public map is a full field inventory, not a preview sample.
const MAP_FEATURE_LIMIT = Number.POSITIVE_INFINITY;

const STATUS_META = {
  demo_ready_observed: { label: "Manba asosidagi hisob", color: "#17663b", className: "ready" },
  demo_ready_proxy: { label: "Taxminiy hisob", color: "#d88917", className: "provisional" },
  demo_norm_unavailable: { label: "Norma topilmadi", color: "#c95343", className: "incomplete" },
  crop_required: { label: "Ekin kiritilmagan", color: "#708078", className: "neutral" },
};
const MAP_STATUS_COLORS = { demo_ready_observed: "#00c96b", demo_ready_proxy: "#ffb000", demo_norm_unavailable: "#ff375f", crop_required: "#809087" };
const WATER_STATUS_META = {
  sufficient: { label: "Suv yetarli", color: "#00c96b", className: "" },
  limited: { label: "Suv cheklangan", color: "#f4c430", className: "limited" },
  shortage: { label: "Suv tanqis", color: "#ff7a00", className: "shortage" },
  severe: { label: "Jiddiy tanqis", color: "#e53935", className: "severe" },
};
const CROP_COEFFICIENT = { cotton: 1.15, winter_grain: 1.05, alfalfa: 1.10, maize: 1.15, vegetables: 1.05, melons: 0.95, orchard: 1.00 };
const GROUNDWATER_FACTOR = { I: 0.16, II: 0.14, III: 0.12, IV: 0.10, V: 0.08, VI: 0.06, IX: 0.04 };
const CROP_LABELS = { cotton: "Paxta", winter_grain: "Bug‘doy", alfalfa: "Beda", maize: "Makkajo‘xori", orchard: "Bog‘", melons: "Poliz", vegetables: "Sabzavot" };
const PNG_CROP_ORDER = ["cotton", "alfalfa", "maize", "vegetables", "melons", "winter_grain"];
const MAP_CROP_ORDER = ["orchard", ...PNG_CROP_ORDER];
const RECOMMENDATION_AREA_LIMIT_HA = { alfalfa: 5 };
const PRIMARY_RECOMMENDATION_CROPS = new Set(["cotton", "winter_grain"]);
const PRIMARY_RECOMMENDATION_MIN_SHARE = .80;
const PRIMARY_RECOMMENDATION_TARGET_SHARE = .81;
const PRIMARY_RECOMMENDATION_MAX_SHARE = .85;
const PRIMARY_RECOMMENDATION_MIN_FIELD_HA = 5;
const CROP_COLORS = { orchard: "#0b6338", cotton: "#00c96b", alfalfa: "#7c4dff", maize: "#ffd000", vegetables: "#ff3d71", melons: "#ff8a00", winter_grain: "#00a3ff" };
// Exact coded-value domain stored in the source FileGDB (Tuproq.Tm1/Tm2/Tm3).
const TEXTURE_LABELS = {
  1: "qumoqli", 2: "yengil qumoqli", 3: "o‘rta qumoqli", 4: "og‘ir qumoqli",
  5: "qumli", 6: "loyli", 7: "o‘rta qumoqli, 20 sm dan keyin shag‘al", 8: "og‘ir va o‘rta qumoqli",
};
const CROP_PROFILES = {
  cotton: { minBonitet: 55, textures: [2, 3, 4, 8], heat: 92 }, winter_grain: { minBonitet: 40, textures: [1, 2, 3, 4, 8], heat: 84 },
  alfalfa: { minBonitet: 50, textures: [2, 3, 4, 8], heat: 76 }, maize: { minBonitet: 55, textures: [2, 3, 4, 8], heat: 80 },
  melons: { minBonitet: 45, textures: [1, 2, 3], heat: 92 },
  vegetables: { minBonitet: 65, textures: [2, 3], heat: 62 },
};

let dashboardSummary = null;
let currentWeather = null;
let weatherLoadComplete = false;
let officialPeriodWeather = null;
let districtBalance = null;
let officialLimit = null;
const officialLimits = new Map();
let seasonAeti = null;
let analysisYear = 2026;
let irrigationRules = [];
let map = null;
let layerControl = null;
let geoLayer = null;
let fullData = null;
let selectedLayer = null;
let selectedFeature = null;
let mapPromise = null;
let splitState = { active: false, parent: null, parentLayer: null, points: [], markers: [], line: null, layer: null, parts: [], scenarioId: null };
let networkGroups = {};
let waterRouteIndex = new Map();
let fieldGeometryIndex = [];
let selectedNetworkLayer = null;
let manualCropAssignments = {};
let actualEtMetadata = null;
let fieldComponentPromise = null;
let fieldComponentIndex = new Map();
let districtNeedCache = null;
let districtAnalytics = null;
let recommendationsActive = false;
let activeRecommendationFilter = "";
const networkLoadState = new Set();
const networkSpatialCache = new Map();

const fmtInt = new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 0 });
const fmtDec = new Intl.NumberFormat("uz-UZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtPrecise = new Intl.NumberFormat("uz-UZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const number = (value) => Number(value) || 0;
const finiteValue = (value) => typeof value === "number" && Number.isFinite(value);
const sum = (items, selector) => items.reduce((total, item) => total + number(selector(item)), 0);
const text = (value, fallback = "—") => value === undefined || value === null || value === "" ? fallback : value;
const percent = (part, total) => total ? part / total * 100 : 0;
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
const getMeta = (status) => STATUS_META[status] || STATUS_META.demo_norm_unavailable;

function formatArea(hectares) {
  if (!finiteValue(hectares)) return "—";
  if (hectares > 0 && hectares < 0.01) {
    const squareMeters = hectares * 10000;
    return squareMeters < 0.1 ? "0,1 m² dan kichik" : `${fmtDec.format(squareMeters)} m²`;
  }
  const formatter = hectares < 1 ? fmtPrecise : fmtDec;
  return `${formatter.format(hectares)} ga`;
}

function completeSum(values, expectedCount) {
  return expectedCount > 0 && values?.length === expectedCount && values.every(finiteValue)
    ? values.reduce((total, value) => total + value, 0) : null;
}

function applyActualEtData(features, payload) {
  actualEtMetadata = payload?.metadata || null;
  const byField = payload?.fields || {};
  features.forEach((feature) => {
    const match = byField[feature.properties.field_id];
    if (!match) {
      feature.properties.actual_et_status = "not_matched";
      return;
    }
    Object.assign(feature.properties, {
      actual_et_status: "matched",
      actual_et_coverage_pct: match.coverage_pct,
      actual_et_source_ids: match.source_ids,
      actual_et_monthly_mm: match.monthly_mm,
      actual_et_total_mm: match.total_mm,
      actual_et_mean_monthly_mm: match.mean_monthly_mm,
      actual_et_m3: match.field_et_m3,
      actual_et_source: match.source,
    });
  });
  if (actualEtMetadata) {
    const officialPeriodMonths = ["4", "5", "6", "7", "8", "9"];
    const matched = features.filter((feature) => feature.properties.actual_et_status === "matched");
    actualEtMetadata.official_period_months = officialPeriodMonths;
    actualEtMetadata.official_period_monthly_m3 = Object.fromEntries(officialPeriodMonths.map((month) => [month, sum(matched, (feature) => {
      const properties = feature.properties;
      return number(properties.actual_et_monthly_mm?.[month]) * number(properties.maydoni) * 10;
    })]));
    actualEtMetadata.official_period_et_m3 = sum(matched, (feature) => {
      const properties = feature.properties;
      const monthlyMm = sum(officialPeriodMonths, (month) => properties.actual_et_monthly_mm?.[month]);
      return monthlyMm * number(properties.maydoni) * 10;
    });
    actualEtMetadata.official_period_groundwater_m3 = sum(matched, (feature) => {
      const properties = feature.properties;
      const monthlyMm = sum(officialPeriodMonths, (month) => properties.actual_et_monthly_mm?.[month]);
      const components = properties.soil_gmr_components || [];
      const componentArea = sum(components, (component) => component.area_ha);
      const groundwaterFactor = componentArea
        ? sum(components, (component) => number(component.area_ha) * (GROUNDWATER_FACTOR[component.gmr] ?? .08)) / componentArea
        : (GROUNDWATER_FACTOR[properties.gmr_mvp] ?? .08);
      return monthlyMm * number(properties.maydoni) * 10 * groundwaterFactor;
    });
    actualEtMetadata.matched_area_ha = sum(matched, (feature) => feature.properties.maydoni);
    actualEtMetadata.unmatched_fields = features.length - matched.length;
    actualEtMetadata.unmatched_area_ha = sum(features.filter((feature) => feature.properties.actual_et_status !== "matched"), (feature) => feature.properties.maydoni);
  }
  if (districtBalance) updateWaterBalance();
}

function weatherStats(payload) {
  const daily = payload?.daily || {};
  const current = payload?.current || {};
  const count = daily.time?.length || 0;
  const rain = completeSum(daily.precipitation_sum, count);
  const et0 = completeSum(daily.et0_fao_evapotranspiration, count);
  const maximums = daily.temperature_2m_max?.filter(finiteValue) || [];
  return {
    rain, et0, deficit: rain !== null && et0 !== null ? Math.max(et0 - rain, 0) : null,
    temperature: current.temperature_2m,
    maxTemperature: maximums.length ? Math.max(...maximums) : null,
    soil: current.soil_moisture_3_to_9cm, wind: current.wind_speed_10m, time: current.time,
  };
}

function weatherValue(value, unit, digits = 1) {
  return finiteValue(value) ? `${value.toLocaleString("uz-UZ", { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${unit}` : "—";
}

function premiumQualityMetrics() {
  if (!dashboardSummary) return [];
  const totals = dashboardSummary.totals;
  return [
    { label: "Dala geometriyasi", value: 100 },
    { label: "Dala darajasida ET mosligi", value: 0 },
    { label: "Suv yo‘li", value: percent(0, 9050) },
    { label: "GMR ma’lumoti", value: 100 - percent(totals.gmr_proxy_polygons, totals.polygons) },
    { label: "Bonitet qamrovi", value: 100 - percent(totals.bonitet_missing_polygons, totals.polygons) },
  ];
}

function renderPremiumQuality() {
  const metrics = premiumQualityMetrics();
  if (!metrics.length) return;
  const score = sum(metrics, (item) => item.value) / metrics.length;
  document.querySelector("#premium-quality-ring").style.setProperty("--quality", score);
  document.querySelector("#premium-quality-score").textContent = `${fmtInt.format(score)}%`;
  document.querySelector("#premium-quality-ring small").textContent = score >= 90 ? "Yaxshi" : score >= 75 ? "Qoniqarli" : "Tekshirish kerak";
  document.querySelector("#premium-quality-list").innerHTML = metrics.map((item) => `<div><span><i>✓</i>${escapeHtml(item.label)}</span><strong>${fmtInt.format(item.value)}%</strong></div>`).join("");
}

function renderPremiumCropDistribution(summary) {
  const colors = ["#168951", "#2e7be7", "#f2ae25", "#ef6b45", "#8bb8c5", "#8a75d6"];
  const totalArea = sum(summary.crops, (item) => item.area_ha);
  const visible = summary.crops.slice(0, 5);
  const visibleArea = sum(visible, (item) => item.area_ha);
  if (totalArea > visibleArea) visible.push({ label: "Boshqa", area_ha: totalArea - visibleArea });
  let cursor = 0;
  const stops = visible.map((item, index) => {
    const start = cursor;
    cursor += percent(item.area_ha, totalArea);
    return `${colors[index]} ${start}% ${cursor}%`;
  }).join(",");
  document.querySelector("#premium-crop-distribution").innerHTML = `<div class="crop-concept-donut" style="background:radial-gradient(circle closest-side,#fff 63%,transparent 65%),conic-gradient(${stops})"><div><strong>${fmtInt.format(totalArea)}</strong><small>ga</small></div></div><div class="crop-concept-list">${visible.map((item, index) => `<div><span><i style="background:${colors[index]}"></i>${escapeHtml(item.label)}</span><small>${fmtInt.format(item.area_ha)} ga</small><strong>${fmtDec.format(percent(item.area_ha, totalArea))}%</strong></div>`).join("")}</div>`;
  document.querySelector("#premium-crop-count").textContent = `${fmtInt.format(summary.crops.length)} toifa · ${fmtInt.format(totalArea)} ga`;
}



function renderPremiumWeather(payload, sourceLabel) {
  const { daily, current = {} } = payload;
  const days = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
  const months = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];
  const temp = (value) => finiteValue(value) ? `${fmtInt.format(value)}°` : "—";
  const forecast = document.querySelector("#premium-forecast");
  const period = daily.time.slice(0, 7);
  forecast.innerHTML = period.map((date, index) => {
    const parsed = new Date(`${date}T12:00:00Z`);
    const rain = daily.precipitation_sum?.[index];
    const code = daily.weather_code?.[index];
    const [icon, description] = forecastCondition(code, rain);
    const wind = daily.wind_speed_10m_max?.[index];
    return `<div class="forecast-day"><strong>${index === 0 ? "Bugun" : days[parsed.getUTCDay()]}</strong><small>${parsed.getUTCDate()}-${months[parsed.getUTCMonth()]}</small><span class="forecast-icon" role="img" aria-label="${description}" title="${description}">${icon}</span><b>${temp(daily.temperature_2m_max?.[index])}</b><em>${temp(daily.temperature_2m_min?.[index])}</em><span title="Sutkalik yog‘in">♢ ${weatherValue(rain, "mm")}</span><span title="Sutkalik eng kuchli shamol">≋ ${weatherValue(wind, "km/soat", 0)}</span></div>`;
  }).join("");
  const rain = completeSum(daily.precipitation_sum?.slice(0, 7), period.length);
  const meanTemperatureSum = completeSum(daily.temperature_2m_mean?.slice(0, 7), period.length);
  const meanTemperature = meanTemperatureSum === null ? null : meanTemperatureSum / period.length;
  document.querySelector("#premium-weather-summary").innerHTML = `<div><i aria-hidden="true">♨</i><span>O‘rt. harorat<strong>${weatherValue(meanTemperature, "°C")}</strong></span></div><div><i aria-hidden="true">☔</i><span>Jami yog‘ingarchilik<strong>${weatherValue(rain, "mm")}</strong></span></div><div><i aria-hidden="true">♢</i><span>Hozirgi namlik<strong>${weatherValue(current.relative_humidity_2m, "%", 0)}</strong></span></div><div><i aria-hidden="true">≋</i><span>Hozirgi shamol<strong>${weatherValue(current.wind_speed_10m, "km/soat")}</strong></span></div>`;
  document.querySelector("#premium-weather-source").textContent = sourceLabel;
}

function forecastCondition(code, rain) {
  if (!finiteValue(code)) {
    return finiteValue(rain) && rain > 0 ? ["🌧", "Yog‘ingarchilik"] : ["—", "Holat ma’lumoti yo‘q"];
  }
  if (code === 0) return ["☀", "Ochiq"];
  if (code <= 3) return ["⛅", "Bulutli"];
  if (code <= 48) return ["🌫", "Tuman"];
  if (code >= 95) return ["⛈", "Momaqaldiroq"];
  if ((code >= 71 && code <= 77) || code >= 85) return ["🌨", "Qor"];
  return ["🌧", "Yomg‘ir"];
}


function renderWeather(payload, sourceLabel, fallback = false) {
  currentWeather = payload;
  weatherLoadComplete = true;
  const stats = weatherStats(payload);
  document.querySelector("#weather-temp").textContent = weatherValue(stats.temperature, "°C");
  document.querySelector("#weather-rain").textContent = weatherValue(stats.rain, "mm");
  document.querySelector("#weather-et0").textContent = weatherValue(stats.et0, "mm");
  document.querySelector("#weather-deficit").textContent = weatherValue(stats.deficit, "mm");
  document.querySelector("#weather-soil").textContent = weatherValue(stats.soil, "m³/m³", 2);
  document.querySelector("#weather-wind").textContent = weatherValue(stats.wind, "km/soat");
  document.querySelector("#weather-observed-at").textContent = stats.time ? `${stats.time.replace("T", " ")} (Toshkent)` : "Vaqt mavjud emas";
  const source = document.querySelector("#weather-source");
  source.textContent = sourceLabel;
  source.classList.toggle("offline", fallback);
  renderPremiumWeather(payload, sourceLabel);
  renderConclusions();
  if (districtBalance) updateWaterBalance();
  updateRecommendationControl();
  if (selectedFeature) { renderFieldDecision(selectedFeature.properties); renderRouteReport(selectedFeature.properties); }
}

async function loadWeather() {
  const forecast = document.querySelector("#premium-forecast");
  forecast.innerHTML = '<p class="chart-loading">Ob-havo yuklanmoqda…</p>';
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  const urls = local ? [WEATHER_DIRECT_URL, WEATHER_API_URL] : [WEATHER_DIRECT_URL];
  for (const url of urls) {
    try {
      const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error(`Open-Meteo: ${response.status}`);
      const payload = await response.json();
      if (!payload.daily?.time?.length) throw new Error("Open-Meteo prognoz qatorlari mavjud emas");
      renderWeather(payload, "Open-Meteo · Jarqo‘rg‘on, 37,55° sh.k. / 67,45° sh.u.");
      return;
    } catch (error) {
      console.warn(error);
    }
  }
  forecast.innerHTML = '<p class="chart-loading" role="status">Jonli ob-havo yuklanmadi. <button class="report-button" type="button">Qayta yuklash</button></p>';
  forecast.querySelector("button").addEventListener("click", loadWeather);
  document.querySelector("#weather-source").textContent = "Jonli prognoz mavjud emas";
  document.querySelector("#premium-weather-source").textContent = "Open-Meteo";
  weatherLoadComplete = true;
  updateRecommendationControl();
}

function barRows(items, total, limit = 6) {
  const visible = items.slice(0, limit);
  const maximum = Math.max(...visible.map((item) => item.water_m3), 1);
  return visible.map((item) => `<div class="bar-row"><span>${escapeHtml(item.label)}</span><div class="bar-track"><div class="bar-fill" style="width:${item.water_m3 / maximum * 100}%"></div></div><span class="bar-value">${fmtDec.format(item.water_m3 / 1e6)}</span></div>`).join("");
}

function simpleRows(items, total, limit = 6) {
  return items.slice(0, limit).map((item) => {
    const share = percent(item.water_m3, total);
    return `<div class="simple-row"><div class="simple-row-head"><strong>${escapeHtml(item.label)}</strong><span>${fmtDec.format(item.water_m3 / 1e6)} mln m³ · ${fmtDec.format(share)}%</span></div><div class="bar-track"><div class="bar-fill" style="width:${share}%"></div></div></div>`;
  }).join("");
}

function renderDashboard(summary) {
  dashboardSummary = summary;
  const t = summary.totals;
  document.querySelector("#kpi-features").textContent = fmtInt.format(t.polygons);
  document.querySelector("#kpi-fields").textContent = `${fmtInt.format(t.fields)} mantiqiy dala`;
  document.querySelector("#kpi-area").textContent = fmtInt.format(t.area_ha);
  document.querySelector("#kpi-water").textContent = `${(t.planned_water_m3 == null ? "—" : fmtDec.format(t.planned_water_m3 / 1e6))} mln m³`;
  document.querySelector("#kpi-norm").textContent = `${(t.weighted_norm_m3ha == null ? "—" : fmtInt.format(t.weighted_norm_m3ha))} m³/ga o‘rtacha`;
  document.querySelector("#kpi-review").textContent = fmtInt.format(t.estimated_polygons);
  document.querySelector("#crop-bars").innerHTML = t.planned_water_m3 == null ? "<p>Mahalliy suv rejasi topilmadi.</p>" : barRows(summary.crops, t.planned_water_m3);
  document.querySelector("#gmr-bars").innerHTML = t.planned_water_m3 == null ? "<p>GMR kesimida suv hajmi topilmadi.</p>" : simpleRows(summary.gmrs, t.planned_water_m3, 6);

  const observedShare = percent(t.observed_polygons, t.polygons);
  const donut = document.querySelector("#quality-donut");
  donut.style.setProperty("--observed", observedShare);
  document.querySelector("#quality-percent").textContent = `${fmtDec.format(observedShare)}%`;
  document.querySelector("#quality-legend").innerHTML = `<div class="legend-item"><i style="background:#17663b"></i><span>Manba asosida</span><strong>${fmtInt.format(t.observed_polygons)}</strong><small>${(t.observed_water_m3 == null ? "—" : fmtDec.format(t.observed_water_m3 / 1e6))} mln m³</small></div><div class="legend-item"><i style="background:#d88917"></i><span>Taxminiy</span><strong>${fmtInt.format(t.estimated_polygons)}</strong><small>${(t.estimated_water_m3 == null ? "—" : fmtDec.format(t.estimated_water_m3 / 1e6))} mln m³</small></div>`;
  const observedWaterShare = percent(t.observed_water_m3, t.planned_water_m3);
  document.querySelector("#water-composition").innerHTML = t.planned_water_m3 == null ? "<p>Mahalliy suv hisobi topilmadi.</p>" : `<div class="composition-track"><div class="composition-observed" style="width:${observedWaterShare}%"></div><div class="composition-estimated" style="width:${100 - observedWaterShare}%"></div></div><div class="composition-legend"><div><span>Manba asosidagi suv</span><strong>${(t.observed_water_m3 == null ? "—" : fmtDec.format(t.observed_water_m3 / 1e6))} mln m³</strong><small>${fmtDec.format(observedWaterShare)}% jami hajmdan</small></div><div><span>Taxminiy suv</span><strong>${(t.estimated_water_m3 == null ? "—" : fmtDec.format(t.estimated_water_m3 / 1e6))} mln m³</strong><small>${fmtDec.format(100 - observedWaterShare)}% jami hajmdan</small></div></div>`;
  if (document.body.classList.contains("dashboard-mode")) {
    document.querySelector("#data-status").textContent = `${fmtInt.format(t.polygons)} poligon · tahlil tayyor`;
  }
  document.querySelector("#premium-area").textContent = fmtInt.format(t.area_ha);
  document.querySelector("#premium-fields").textContent = `SHP · ${fmtInt.format(t.fields)} DALA`;
  renderPremiumCropDistribution(summary);
  renderPremiumQuality();
  renderConclusions();
}

function renderDistrictCropAssignment(features = []) {
  const total = districtAnalytics?.field_area?.fields || features.length;
  const assigned = features.filter((feature) => feature.properties.crop_group_mvp).length;
  const share = percent(assigned, total);
  document.querySelector("#district-assignment-label").textContent = `${fmtInt.format(assigned)} / ${fmtInt.format(total)} dala`;
  document.querySelector("#district-assignment-bar").style.width = `${Math.min(share, 100)}%`;
  if (!assigned) {
    document.querySelector("#district-assignment-note").textContent = "Xaritada ssenariy uchun ekin kiriting. Tanlov ushbu sahifa ochiq turganda saqlanadi.";
    return;
  }
  const allocation = MAP_CROP_ORDER.map((group) => {
    const matching = features.filter((feature) => feature.properties.crop_group_mvp === group);
    return { group, fields: matching.length, area: sum(matching, (feature) => feature.properties.maydoni) };
  }).filter((item) => item.fields);
  document.querySelector("#district-assignment-note").textContent = allocation.map((item) => `${CROP_LABELS[item.group]}: ${fmtInt.format(item.fields)} dala / ${fmtDec.format(item.area)} ga`).join(" · ");
}

function renderDistrictAnalytics(data) {
  districtAnalytics = data;
  const bonitet = data.bonitet;
  document.querySelector(".bonitet-ring").style.setProperty("--bonitet", bonitet.average);
  document.querySelector("#district-bonitet-average").textContent = fmtDec.format(bonitet.average);
  document.querySelector("#district-bonitet-min").textContent = fmtInt.format(bonitet.minimum);
  document.querySelector("#district-bonitet-max").textContent = fmtInt.format(bonitet.maximum);
  document.querySelector("#district-field-min").textContent = formatArea(data.field_area.minimum_ha);
  document.querySelector("#district-field-median").textContent = formatArea(data.field_area.median_ha);
  document.querySelector("#district-field-max").textContent = formatArea(data.field_area.maximum_ha);
  document.querySelector("#district-bonitet-note").textContent = `${fmtInt.format(bonitet.source_polygons)} tuproq poligoni va ${fmtInt.format(bonitet.covered_area_ha)} ga qamrov bo‘yicha maydon-vaznli baho.`;

  const textureColors = { 1: "#d5b46d", 2: "#e0a755", 3: "#65b97b", 4: "#258b63", 5: "#e3c98e", 6: "#5e6170", 7: "#9a8870", 8: "#397b60" };
  document.querySelector("#district-soil-profile").innerHTML = data.soil_profile.map((layer) => `<div class="soil-depth-row"><div class="soil-depth-heading"><strong>${escapeHtml(layer.depth)}</strong><span>${escapeHtml(layer.dominant.label)} · ${fmtDec.format(layer.dominant.share_pct)}%</span></div><div class="soil-profile-track">${layer.distribution.map((item) => `<i style="width:${item.share_pct}%;background:${textureColors[item.code]}" title="${escapeHtml(item.label)}: ${fmtDec.format(item.share_pct)}%"></i>`).join("")}</div><p>${layer.distribution.map((item) => `${escapeHtml(item.label)} ${fmtDec.format(item.share_pct)}%`).join(" · ")}</p></div>`).join("");
  const textureCodes = [...new Map(data.soil_profile.flatMap((layer) => layer.distribution).map((item) => [item.code, item])).values()].sort((first, second) => first.code - second.code);
  document.querySelector("#district-texture-key").innerHTML = textureCodes.map((item) => `<span><i style="background:${textureColors[item.code]}"></i>${escapeHtml(item.label)}</span>`).join("");

  const groundwater = data.groundwater;
  document.querySelector("#district-groundwater-average").textContent = fmtInt.format(groundwater.average_mm);
  document.querySelector("#district-groundwater-min").textContent = `${fmtInt.format(groundwater.minimum_mm)} mm`;
  document.querySelector("#district-groundwater-max").textContent = `${fmtInt.format(groundwater.maximum_mm)} mm`;
  document.querySelector("#district-groundwater-bands").innerHTML = groundwater.bands.map((band) => `<div><strong>${fmtDec.format(band.share_pct)}%</strong><span>${escapeHtml(band.label)}</span><small>${fmtInt.format(band.measurements)} o‘lchov</small></div>`).join("");
  document.querySelector("#district-gmr-note").textContent = `${data.gmr.length} rayon · ${fmtInt.format(data.field_area.total_ha)} ga`;
  document.querySelector("#district-gmr-distribution").innerHTML = data.gmr.map((item) => `<div><span>GMR ${escapeHtml(item.gmr)}</span><div><i style="width:${item.share_pct}%"></i></div><strong>${fmtDec.format(item.share_pct)}%</strong><small>${fmtInt.format(item.area_ha)} ga · ${fmtInt.format(item.fields)} dala</small></div>`).join("");

  const recommendation = data.recommendation;
  document.querySelector("#district-recommendation-area").textContent = recommendation.total_area_ha == null ? "—" : fmtInt.format(recommendation.total_area_ha);
  document.querySelector("#district-recommendation-bars").innerHTML = recommendation.crops.map((crop) => `<div><div class="recommendation-bar-heading"><span><i style="background:${crop.color}"></i>${escapeHtml(crop.label)}</span><strong>${fmtInt.format(crop.area_ha)} ga</strong><small>${fmtInt.format(crop.fields)} dala · ${fmtDec.format(crop.share_pct)}%</small></div><div class="recommendation-track"><i style="width:${Math.max(crop.share_pct, .25)}%;background:${crop.color}"></i></div></div>`).join("");
  const orchard = recommendation.crops.find((crop) => crop.group === "orchard");
  if (!orchard) document.querySelector("#district-recommendation-note").textContent = "Mahalliy sug‘orish me’yorlari va suv hisobi topilmagani sabab tavsiya hisoblanmadi.";
  if (orchard) {
    const priority = recommendation.orchard_priority;
    document.querySelector("#district-recommendation-note").textContent = `${fmtInt.format(orchard.fields)} doimiy bog‘ (${fmtInt.format(orchard.area_ha)} ga) uchun ${fmtDec.format(number(priority?.water_need_m3) / 1e6)} mln m³ suv ajratildi; boshqa ekinlar yer, suv va ob-havo sharoitiga mos joylashtirildi.`;
  }
  renderDistrictCropAssignment(fullData?.features || []);

  document.querySelector("#district-land-area").textContent = fmtInt.format(data.field_area.total_ha);
  document.querySelector("#district-field-count").textContent = `${fmtInt.format(data.field_area.fields)} ta mantiqiy dala`;
  document.querySelector("#district-canal-count").textContent = fmtInt.format(data.infrastructure.canals.features);
  document.querySelector("#district-canal-length").textContent = `${fmtDec.format(data.infrastructure.canals.length_km)} km`;
  document.querySelector("#district-drain-count").textContent = fmtInt.format(data.infrastructure.drains.features);
  document.querySelector("#district-drain-length").textContent = `${fmtDec.format(data.infrastructure.drains.length_km)} km`;
  document.querySelector("#district-station-count").textContent = fmtInt.format(data.infrastructure.groundwater_stations);
}

async function loadDistrictAnalytics() {
  try {
    const response = await fetch(DISTRICT_ANALYTICS_URL.replace("20260730-orchard1","20261205-local"), { cache: "no-store" });
    if (!response.ok) throw new Error(`Tuman analitikasi: ${response.status}`);
    renderDistrictAnalytics(await response.json());
  } catch (error) {
    document.querySelector("#district-intelligence-status").textContent = "Tuman analitikasi yuklanmadi";
    console.warn(error);
  }
}

function balanceMillions(value) { return fmtDec.format(number(value) / 1e6); }
function premiumMillions(value) { return fmtPrecise.format(number(value) / 1e6); }

function setBalanceInputs() {
  const total = officialLimit?.total_limit_m3;
  document.querySelector("#input-water-limit").value = finiteValue(total) ? (total / 1e6).toFixed(6) : "";
  document.querySelector("#input-water-supplied").value = "";
  document.querySelector("#input-water-used").value = "";
  updateWaterBalance();
}
function updateBalancePeriodLabel() {
  document.querySelector("#balance-period").textContent = officialLimit ? `${officialLimit.period.start} — ${officialLimit.period.end} · rasmiy limit · barcha iste’molchilar` : `${analysisYear}-yil · rasmiy limit mavjud emas`;
}
function renderOfficialLimit(data) {
  officialLimit = data;
  const total = data?.total_limit_m3;
  const rows = data?.monthly_limits?.filter((item) => finiteValue(item.limit_m3)) || [];
  const maximum = Math.max(...rows.map(item => item.limit_m3), 1);
  document.querySelector("#official-limit-card").hidden = !data;
  document.querySelector("#official-limit-title").textContent = data?.period.label || "Rasmiy limit";
  document.querySelector("#official-limit-total").textContent = finiteValue(total) ? `${premiumMillions(total)} mln m³` : "—";
  document.querySelector("#official-limit-note").textContent = data?.source.note || "Rasmiy suv limiti ma’lumoti mavjud emas.";
  document.querySelector("#official-limit-months").innerHTML = rows.map(item => `<div class="official-month"><div><strong>${escapeHtml(item.month)}</strong><span>${premiumMillions(item.limit_m3)} mln m³</span></div><div class="official-track"><i style="width:${item.limit_m3 / maximum * 100}%"></i></div></div>`).join("");
  document.querySelector("#balance-limit-status").textContent = data ? `Rasmiy limit · ${analysisYear}` : "Rasmiy limit mavjud emas";
  document.querySelector("#balance-limit-status").classList.remove("estimated");
  document.querySelector("#limit-input-source").textContent = "mln m³ · boshlang‘ich qiymat Kengash qaroridan";
  document.querySelector("#premium-limit").textContent = finiteValue(total) ? premiumMillions(total) : "—";
  document.querySelector("#premium-period").textContent = `${analysisYear}-yil, aprel–sentabr`;
  updateBalancePeriodLabel();
  setBalanceInputs();
}

function renderSeasonCharts() {
  window.AgroWaterTrends?.render({ year: analysisYear, officialLimit, aeti: seasonAeti });
}

function setAnalysisYear(year) {
  analysisYear = OFFICIAL_LIMIT_URLS.has(year) ? year : 2026;
  document.querySelector("#analysis-year").value = String(analysisYear);
  document.querySelector("#overview-map-link").href = `?view=map&year=${analysisYear}`;
  renderOfficialLimit(officialLimits.get(analysisYear) || null);
  renderSeasonCharts();
  const field = selectedFeature?.properties;
  if (field) window.AgroFieldAeti?.render(field.field_id || field.feature_id, analysisYear);
}

async function loadOfficialLimit(year) {
  try {
    const response = await fetch(OFFICIAL_LIMIT_URLS.get(year), { cache: "no-store" });
    if (!response.ok) throw new Error(`${year}-yil rasmiy limiti yuklanmadi`);
    const data = await response.json();
    officialLimits.set(year, data);
    if (year === analysisYear) {
      renderOfficialLimit(data);
      renderSeasonCharts();
    }
  } catch (error) {
    console.warn(error);
  }
}

function updateWaterBalance() {
  const put = (id, value) => { document.querySelector("#" + id).textContent = value; };
  const read = id => {
    const input = document.querySelector("#" + id);
    return input.value !== "" && input.validity.valid ? Number(input.value) * 1e6 : null;
  };
  const limit = read("input-water-limit"), supplied = read("input-water-supplied"), used = read("input-water-used");
  const data = seasonAeti;
  const rows = SEASON_MONTHS.map((label, index) => ({
    label, values: data?.months?.[`${analysisYear}-${String(index + 4).padStart(2, "0")}`],
  }));
  const fullPeriod = rows.every(({ values }) => values?.coverage_pct >= 99.99 && finiteValue(values.volume_m3));
  const et = fullPeriod ? sum(rows, ({ values }) => values.volume_m3) : null;
  const areaHa = data?.union_ha;
  const aetiDepth = et !== null && finiteValue(areaHa) && areaHa > 0 ? et / (areaHa * 10) : null;
  const show = value => value == null ? "—" : premiumMillions(value);
  const share = (v, denominator) => v == null || !denominator ? "Ma’lumot topilmadi" : fmtDec.format(percent(v,denominator)) + "% · qo‘lda kiritilgan qiymat";
  put("balance-limit",show(limit)); put("balance-supplied",show(supplied)); put("balance-used",show(used));
  put("balance-supply-share",share(supplied,limit)); put("balance-use-share",share(used,supplied));
  put("balance-loss",supplied != null && used != null && supplied >= used ? show(supplied-used) + " mln m³" : "—");
  put("balance-actual-et",show(et)); put("premium-real-et",show(et));
  put("balance-et-source","FAO WaPOR v3 · dala konturlari");
  put("balance-et-badge","Sun’iy yo‘ldosh modeli · AETI");
  put("premium-et-note",finiteValue(areaHa) ? `WaPOR · ${fmtInt.format(areaHa)} ga · ≈300 m` : "WaPOR qamrovi mavjud emas");
  put("premium-et-total",et == null ? "To‘liq mavsum natijasi mavjud emas" : `Aprel–sentabr: ${show(et)} mln m³`);
  put("premium-fulfillment",aetiDepth === null ? "—" : fmtDec.format(aetiDepth));
  put("premium-saving",aetiDepth === null ? "To‘liq mavsum mavjud emas" : "Dala konturlari bo‘yicha o‘rtacha");
  put("balance-conclusion","To‘liq suv balansi uchun o‘lchovlar yetishmaydi");
  put("balance-equation","WaPOR AETI = Σ (oylik piksel mm × dala bilan kesishgan piksel maydoni m² ÷ 1 000). Bu sug‘orish uchun olingan yoki yetkazilgan suv hajmi emas.");
  put("balance-excluded","ET faqat xaritadagi dala konturlari birlashmasidan hisoblandi. Rastr ~300 m; har dala uchun mustaqil o‘lchov emas.");
  const rain = data?.weather?.[analysisYear]?.rain_mm;
  const et0 = data?.weather?.[analysisYear]?.et0_mm;
  put("balance-rain",rain == null ? "—" : fmtDec.format(rain) + " mm");
  const items = rows.filter(({ values }) => finiteValue(values?.volume_m3)).map(({ label, values }) => ({ label, water_m3: values.volume_m3 }));
  const maxEt=Math.max(1,...items.map(x=>x.water_m3));
  document.querySelector("#premium-monthly-et").innerHTML = items.length ? items.map(item=>`<div class="monthly-et-column"><strong>${show(item.water_m3)}</strong><div><i style="height:${item.water_m3/maxEt*100}%"></i></div><span>${item.label}</span></div>`).join("") : '<div class="chart-loading">Jarqo‘rg‘on AETI yuklanmadi</div>';
  document.querySelector("#balance-crop-et").innerHTML=barRows(items,et,6);
  const flow = [["Ssenariy limiti", limit, "limit"], ["Yetkazilgan suv", supplied, "supplied"], ["Ishlatilgan suv", used, "used"]];
  const maximum = Math.max(1, ...flow.map(([, value]) => value ?? 0));
  document.querySelector("#balance-flow").innerHTML = flow.map(([label, value, type]) => `
    <div class="flow-row"><span>${label}</span><div class="flow-track" aria-hidden="true">
    ${value > 0 ? `<div class="flow-fill ${type}" style="width:${value / maximum * 100}%"></div>` : ""}
    </div><strong>${value === null ? "—" : `${show(value)} mln m³`}</strong></div>`).join("");
  const notes=[
    "Suv limiti rasmiy qarordan; amalda yetkazilgan va ishlatilgan suv uchun ochiq hisobot topilmadi.",
    "WaPOR AETI yog‘in va sug‘orishdan kelgan namlikni ajratmaydi; uni limitga bo‘lib bajarilish foizi chiqarilmaydi.",
    rain != null && et0 != null ? `Open-Meteo ERA5 nuqtasi: aprel–sentabr yog‘in ${fmtDec.format(rain)} mm; ET₀ ${fmtDec.format(et0)} mm.` : ""
  ];
  document.querySelector("#premium-management-summary").innerHTML=notes.filter(Boolean).map(line=>`<div><span>${escapeHtml(line)}</span></div>`).join("");
}


async function loadIrrigationRules() {
  try {
    const response = await fetch(IRRIGATION_RULES_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`Sug‘orish qoidalari yuklanmadi: ${response.status}`);
    const lines = (await response.text()).trim().split(/\r?\n/);
    const headers = lines.shift().split(",");
    irrigationRules = lines.map((line) => Object.fromEntries(line.split(",").map((value, index) => [headers[index], value])));
    if (fullData) {
      for (const feature of fullData.features) if (manualCropAssignments[feature.properties.field_id]) applyManualCrop(feature.properties,manualCropAssignments[feature.properties.field_id]);
      if (geoLayer) geoLayer.setStyle(styleFor);
    }
    if (splitState.parts.length) {
      splitState.parts.forEach(applySplitCropRule);
      renderSplitLayer();
    }
    if (selectedFeature) selectField(selectedFeature, selectedLayer);
    updateRecommendationControl();
  } catch (error) {
    console.error(error);
  }
}

function loadManualCropAssignments() {
  manualCropAssignments = {};
}

function highestNormRule(rules) {
  return [...rules].sort((first, second) => number(second.seasonal_norm_m3ha) - number(first.seasonal_norm_m3ha))[0] || null;
}

function nearestComponentRule(component, cropGroup) {
  const exact = highestNormRule(irrigationRules.filter((rule) => rule.gmr === component.gmr && rule.crop_group === cropGroup));
  if (exact) return { rule: exact, exact: true };
  const order = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
  const target = order.indexOf(component.gmr);
  const candidates = irrigationRules.filter((rule) => rule.crop_group === cropGroup);
  candidates.sort((first, second) => Math.abs(order.indexOf(first.gmr) - target) - Math.abs(order.indexOf(second.gmr) - target) || number(second.seasonal_norm_m3ha) - number(first.seasonal_norm_m3ha));
  return candidates[0] ? { rule: candidates[0], exact: false } : null;
}

function isFixedOrchard(properties) {
  return properties?.land_use_fixed === "orchard" || properties?.crop_mvp_source === "observed_orchard";
}

function applyOrchardInventory(features, payload) {
  const orchardFields = payload?.fields || {};
  features.forEach((feature) => {
    const match = orchardFields[feature.properties.field_id];
    if (!match) return;
    Object.assign(feature.properties, {
      land_use_fixed: "orchard",
      orchard_overlap_pct: number(match.overlap_pct),
      orchard_overlap_area_ha: number(match.overlap_area_ha),
      orchard_source_ids: match.source_ids || [],
      crop_group_mvp: "orchard",
      crop_mvp: CROP_LABELS.orchard,
      crop_mvp_source: "observed_orchard",
      crop_mvp_confidence: number(match.overlap_pct),
    });
  });
}

function clearFieldCrop(properties) {
  if (isFixedOrchard(properties)) {
    applyFixedOrchard(properties);
    return;
  }
  districtNeedCache = null;
  Object.assign(properties, {
    crop_group_mvp: null, crop_mvp: null, crop_mvp_source: "manual_required",
    crop_mvp_confidence: null, norm_m3ha_mvp: null, planned_water_m3_mvp: null,
    seasonal_need_m3: null, irrigation_count_mvp: null, irrigation_start_mvp: null,
    irrigation_end_mvp: null, crop_norm_components: [], demo_norm_status: "crop_required",
    delivery_calc_status: "crop_required", source_share_m3: null, route_loss_m3_scn: null,
    delivery_est_m3: null, delivery_cover_pct: null,
  });
}

function applyCropNorm(properties, cropGroup, source) {
  const sourceComponents = properties.soil_gmr_components?.length ? properties.soil_gmr_components : [{
    area_ha: number(properties.maydoni), gmr: properties.gmr_mvp, bonitet: properties.bonitet,
    tm1: properties.Tm1, tm2: properties.Tm2, tm3: properties.Tm3, ss: properties.SS,
  }];
  const calculated = sourceComponents.map((component) => {
    const match = nearestComponentRule(component, cropGroup);
    const norm = number(match?.rule?.seasonal_norm_m3ha);
    return {
      ...component, rule_gmr: match?.rule?.gmr || null, exact_rule: Boolean(match?.exact), norm_m3ha: norm,
      water_m3: number(component.area_ha) * norm, irrigation_pattern: match?.rule?.irrigation_pattern || null,
      start: match?.rule?.start_month_day || null, end: match?.rule?.end_month_day || null,
      source: match?.rule?.source || null,
    };
  });
  const totalNeed = sum(calculated, (component) => component.water_m3);
  const patterns = [...new Set(calculated.map((component) => component.irrigation_pattern).filter(Boolean))];
  const starts = calculated.map((component) => component.start).filter(Boolean).sort();
  const ends = calculated.map((component) => component.end).filter(Boolean).sort();
  districtNeedCache = null;
  Object.assign(properties, {
    crop_group_mvp: cropGroup, crop_mvp: CROP_LABELS[cropGroup], crop_mvp_source: source,
    crop_mvp_confidence: 100, crop_norm_components: calculated,
    norm_m3ha_mvp: number(properties.maydoni) ? totalNeed / number(properties.maydoni) : null,
    planned_water_m3_mvp: totalNeed, seasonal_need_m3: totalNeed,
    allocation_reference_need_m3: totalNeed,
    irrigation_count_mvp: patterns.join(" / ") || null,
    irrigation_start_mvp: starts[0] || null, irrigation_end_mvp: ends[ends.length - 1] || null,
    norm_source: [...new Set(calculated.map((component) => component.source).filter(Boolean))].join("; "),
    demo_norm_status: totalNeed ? (source === "observed_orchard" ? "demo_ready_observed" : "demo_ready_proxy") : "demo_norm_unavailable",
    delivery_calc_status: totalNeed && properties.water_route ? "scenario_ready" : "norm_unavailable",
  });
}

function applyFixedOrchard(properties) {
  applyCropNorm(properties, "orchard", "observed_orchard");
}

function applyManualCrop(properties, cropGroup) {
  if (isFixedOrchard(properties)) { applyFixedOrchard(properties); return; }
  if (!cropGroup || !PNG_CROP_ORDER.includes(cropGroup)) { clearFieldCrop(properties); return; }
  applyCropNorm(properties, cropGroup, "manual_user");
}

function applyStoredCropAssignments(features) {
  features.forEach((feature) => {
    if (isFixedOrchard(feature.properties)) applyFixedOrchard(feature.properties);
    else applyManualCrop(feature.properties, manualCropAssignments[feature.properties.field_id] || "");
  });
}

function updateManualCropControls(properties = null) {
  const select = document.querySelector("#manual-crop-select");
  const splitButton = document.querySelector("#toolbar-start-split");
  const splitNote = splitButton.querySelector("small");
  const label = document.querySelector("#manual-crop-selected-field");
  if (!properties) {
    select.value = ""; select.disabled = true; splitButton.disabled = true; label.textContent = "Avval xaritadan dalani tanlang";
    splitNote.textContent = "Avval dalani tanlang";
    return;
  }
  const fixedOrchard = isFixedOrchard(properties);
  select.value = fixedOrchard ? "" : properties.crop_group_mvp || "";
  select.disabled = fixedOrchard;
  splitButton.disabled = fixedOrchard || !irrigationRules.length;
  splitNote.textContent = fixedOrchard ? "Doimiy bog‘ konturi" : irrigationRules.length ? "Ikki nuqta bilan kesish" : "Sug‘orish me’yorlari mavjud emas";
  const selectionName = properties.split_status === "scenario" ? `Qism ${properties.split_part}` : `Dala ${String(properties.field_id || properties.feature_id).slice(0, 8)}`;
  label.textContent = fixedOrchard ? `${selectionName} · doimiy bog‘ · ekin almashtirilmaydi` : `${selectionName} · ${formatArea(properties.maydoni)}`;
}

function assignCropToSelectedField() {
  if (!selectedFeature) return;
  const properties = selectedFeature.properties;
  if (isFixedOrchard(properties)) {
    updateManualCropControls(properties);
    document.querySelector("#map-hint").textContent = "Bu poligon manba konturi bo‘yicha doimiy bog‘. Unga boshqa ekin kiritish bloklangan.";
    return;
  }
  const cropGroup = document.querySelector("#manual-crop-select").value;
  if (properties.split_status === "scenario") {
    properties.crop_group_mvp = cropGroup || null;
    applySplitCropRule(selectedFeature);
    renderSplitLayer();
    renderCropLegend();
    const replacementLayer = splitLayerForField(properties.field_id);
    if (replacementLayer) selectField(selectedFeature, replacementLayer);
    renderDistrictCropAssignment(fullData?.features || []);
    return;
  }
  if (cropGroup) manualCropAssignments[properties.field_id] = cropGroup;
  else delete manualCropAssignments[properties.field_id];
  applyManualCrop(properties, cropGroup);
  if (selectedLayer) selectedLayer.bindPopup(popupHtml(properties));
  if (geoLayer) geoLayer.setStyle(styleFor);
  renderCropLegend();
  selectField(selectedFeature, selectedLayer);
  renderDistrictCropAssignment(fullData?.features || []);
}

function currentDistrictUsedM3() {
  if (!districtBalance) return 0;
  const input = number(document.querySelector("#input-water-used")?.value) * 1e6;
  return input || districtBalance.editable_defaults.used_m3;
}

function currentAllocationFeatures() {
  if (!fullData?.features?.length) return [];
  const splitParentId = splitState.parts.length ? splitState.parent?.properties?.field_id : null;
  const features = fullData.features.filter((feature) => (feature.properties.water_route || isFixedOrchard(feature.properties)) && feature.properties.field_id !== splitParentId);
  if (splitState.parts.length) features.push(...splitState.parts.filter((feature) => feature.properties.water_route));
  return features;
}

function currentDistrictNeed() {
  if (districtNeedCache) return districtNeedCache;
  const fallback = number(fullData?.features?.find((feature) => number(feature.properties.district_need_m3))?.properties?.district_need_m3)
    || number(districtBalance?.field_totals?.planned_water_m3);
  const fallbackOrchard = number(districtBalance?.crop_groups?.find((group) => group.group === "orchard")?.etc_m3);
  if (!fullData?.features?.length) return { value: Math.max(fallback - fallbackOrchard, 0), orchardNeed: fallbackOrchard, totalNeed: fallback, mode: "static", assigned: 0, eligible: 0 };
  const allocationFeatures = currentAllocationFeatures();
  let complete = true, assigned = 0;
  let orchardNeed = 0, cultivationNeed = 0;
  allocationFeatures.forEach((feature) => {
    const properties = feature.properties;
    const current = number(properties.seasonal_need_m3);
    const reference = number(properties.allocation_reference_need_m3);
    if (current) assigned += 1;
    if (!current && !reference) complete = false;
    const need = current || reference;
    if (isFixedOrchard(properties)) orchardNeed += need;
    else cultivationNeed += need;
  });
  const dynamicTotal = orchardNeed + cultivationNeed;
  const resolvedOrchardNeed = orchardNeed || fallbackOrchard;
  districtNeedCache = complete && dynamicTotal > 0
    ? { value: cultivationNeed, orchardNeed, totalNeed: dynamicTotal, mode: "dynamic", assigned, eligible: allocationFeatures.length }
    : { value: Math.max(fallback - resolvedOrchardNeed, 0), orchardNeed: resolvedOrchardNeed, totalNeed: fallback, mode: "static", assigned, eligible: allocationFeatures.length };
  return districtNeedCache;
}

function deliveryScenario(properties) {
  if (properties.delivery_calc_status !== "scenario_ready") return null;
  const activeLimit = number(document.querySelector("#input-water-limit")?.value) * 1e6 || number(properties.official_limit_m3);
  const need = number(properties.seasonal_need_m3);
  const denominator = currentDistrictNeed();
  const orchard = isFixedOrchard(properties);
  const districtNeed = orchard ? denominator.orchardNeed : denominator.value;
  const orchardBudget = Math.min(activeLimit, denominator.orchardNeed);
  const allocationBudget = orchard ? orchardBudget : Math.max(activeLimit - orchardBudget, 0);
  const lossPct = number(properties.route_loss_pct_scn);
  if (!activeLimit || !need || !districtNeed) return null;
  const sourceShare = allocationBudget * need / districtNeed;
  const delivery = sourceShare * (1 - lossPct / 100);
  return { activeLimit, allocationBudget, orchardBudget, sourceShare, lossPct, lossM3: sourceShare - delivery, delivery, coverage: delivery / need, need, districtNeed, totalNeed: denominator.totalNeed, denominatorMode: denominator.mode, priority: orchard ? "orchard_first" : "after_orchards" };
}

function fieldWaterAnalysis(properties) {
  const delivery = deliveryScenario(properties);
  if (delivery) {
    const coverage = delivery.coverage;
    const key = coverage >= 1 ? "sufficient" : coverage >= .85 ? "limited" : coverage >= .65 ? "shortage" : "severe";
    const area = Math.max(number(properties.maydoni), .001);
    return { key, coverage, availableM3Ha: delivery.delivery / area, demandM3Ha: delivery.need / area, rainMm: 0, groundwaterMm: 0, delivery };
  }
  if (!districtBalance) return null;
  const crop = districtBalance.crop_groups.find((group) => group.group === properties.crop_group_mvp);
  const etcMm = crop?.etc_mm || 0;
  const rainMm = districtBalance.weather.effective_rain_m3 / districtBalance.field_totals.area_ha / 10;
  const groundwaterMm = etcMm * (GROUNDWATER_FACTOR[properties.gmr_mvp] ?? .08);
  const demandM3Ha = Math.max((etcMm - rainMm - groundwaterMm) * 10, 1);
  const availableM3Ha = currentDistrictUsedM3() / districtBalance.field_totals.area_ha;
  const coverage = availableM3Ha / demandM3Ha;
  const key = coverage >= 1 ? "sufficient" : coverage >= .85 ? "limited" : coverage >= .65 ? "shortage" : "severe";
  return { key, coverage, availableM3Ha, demandM3Ha, rainMm, groundwaterMm, etcMm };
}

function textureScore(texture, preferred) {
  if (!texture) return 60;
  if (preferred.includes(texture)) return 100;
  // FileGDB codes 1–4 form the loam gradient. Codes 5–8 are categorical,
  // therefore their numeric distance must never be treated as soil similarity.
  if (texture >= 1 && texture <= 4) {
    const loamPreferences = preferred.filter((value) => value >= 1 && value <= 4);
    const distance = loamPreferences.length ? Math.min(...loamPreferences.map((value) => Math.abs(value - texture))) : Infinity;
    return distance === 1 ? 72 : 45;
  }
  if (texture === 5) return preferred.includes(1) ? 72 : 45; // qumli ↔ qumoqli
  if (texture === 6) return preferred.includes(4) ? 72 : 45; // loyli ↔ og‘ir qumoqli
  if (texture === 7) return preferred.some((value) => value === 2 || value === 3) ? 55 : 40;
  if (texture === 8) return preferred.some((value) => value === 3 || value === 4) ? 90 : 50;
  return 45;
}

function soilSuitability(bonitet, minimum) {
  if (!bonitet) return 55;
  return bonitet >= minimum ? Math.min(100, 78 + (bonitet - minimum) * 1.2) : Math.max(25, 78 - (minimum - bonitet) * 3.5);
}

function rulesForField(properties) {
  return PNG_CROP_ORDER.map((cropGroup) => nearestComponentRule({ gmr: properties.gmr_mvp }, cropGroup)?.rule).filter(Boolean);
}

function cropRecommendations(properties) {
  return (cropCandidatesForField(properties) || []).slice(0, 3).map((item) => ({
    ...item, name: CROP_LABELS[item.group] || item.group,
    minBonitet: (CROP_PROFILES[item.group] || { minBonitet: 50 }).minBonitet,
  }));
}

function cropCandidatesForField(properties) {
  if (isFixedOrchard(properties)) return [];
  if (!districtBalance || !irrigationRules.length) return null;
  const components = properties.soil_gmr_components?.length ? properties.soil_gmr_components : [{
    area_ha: number(properties.maydoni), gmr: properties.gmr_mvp, bonitet: properties.bonitet,
    tm1: properties.Tm1, tm2: properties.Tm2, tm3: properties.Tm3, ss: properties.SS,
  }];
  const area = sum(components, (component) => component.area_ha) || number(properties.maydoni);
  if (!area) return null;
  const routeEfficiency = properties.water_route ? Math.max(0, 1 - number(properties.route_loss_pct_scn) / 100) : 0.75;
  const orchardNeed = currentDistrictNeed().orchardNeed;
  const cultivationArea = sum(fullData?.features || [], (feature) => isFixedOrchard(feature.properties) ? 0 : feature.properties.maydoni) || districtBalance.field_totals.area_ha;
  const availableM3Ha = Math.max(currentDistrictUsedM3() - orchardNeed, 0) / cultivationArea * routeEfficiency;
  const hot = currentWeather ? weatherStats(currentWeather).maxTemperature >= 40 : false;
  return PNG_CROP_ORDER.map((group) => {
    const profile = CROP_PROFILES[group] || { minBonitet: 50, textures: [2, 3], heat: 75 };
    const calculated = components.map((component) => {
      const match = nearestComponentRule(component, group);
      return { component, norm: number(match?.rule?.seasonal_norm_m3ha), matched: Boolean(match?.rule) };
    });
    if (!calculated.every((item) => item.matched)) return null;
    const need = sum(calculated, (item) => number(item.component.area_ha) * item.norm);
    const norm = need / area;
    const soilScore = sum(calculated, (item) => number(item.component.area_ha) * soilSuitability(number(item.component.bonitet) || number(properties.bonitet), profile.minBonitet)) / area;
    const textureLayerScores = [
      { key: "tm1", property: "Tm1", label: "0–30 sm", weight: .50 },
      { key: "tm2", property: "Tm2", label: "30–100 sm", weight: .30 },
      { key: "tm3", property: "Tm3", label: "100–200 sm", weight: .20 },
    ].map((layer) => ({
      ...layer,
      score: sum(calculated, (item) => number(item.component.area_ha) * textureScore(number(item.component[layer.key]) || number(properties[layer.property]), profile.textures)) / area,
    }));
    const mechanicalScore = sum(textureLayerScores, (layer) => layer.score * layer.weight);
    const officialWaterScore = Math.min(100, percent(availableM3Ha, norm));
    const actualEtDemandM3Ha = number(properties.actual_et_total_mm) * 10;
    const actualEtScore = properties.actual_et_status === "matched" && actualEtDemandM3Ha
      ? Math.min(100, percent(availableM3Ha, actualEtDemandM3Ha))
      : officialWaterScore;
    const waterScore = officialWaterScore * .70 + actualEtScore * .30;
    const climateScore = hot ? profile.heat : 85;
    const contributions = {
      water: waterScore * .45,
      bonitet: soilScore * .30,
      texture: mechanicalScore * .15,
      climate: climateScore * .10,
    };
    return {
      group, score: Math.round(sum(Object.values(contributions), (value) => value)), norm,
      waterScore, soilScore, mechanicalScore, climateScore, textureLayerScores, contributions,
    };
  }).filter(Boolean).sort((first, second) => second.score - first.score);
}

function recommendedCropForField(properties) {
  return (cropCandidatesForField(properties) || [])[0] || null;
}

function tmCandidateForField(properties) {
  const candidates = cropCandidatesForField(properties) || [];
  return candidates.find((candidate) => candidate.group === properties.crop_group_mvp) || candidates[0] || null;
}

function renderFieldTmProfile(properties) {
  const candidate = tmCandidateForField(properties);
  const ring = document.querySelector("#field-tm-ring");
  const score = candidate ? Math.round(candidate.mechanicalScore) : null;
  ring.style.setProperty("--tm-score", score || 0);
  ring.style.setProperty("--tm-color", !score ? "#7d8d84" : score >= 80 ? "#147a49" : score >= 60 ? "#d28a16" : "#cf4d43");
  document.querySelector("#field-tm-score").textContent = score === null ? "—" : score;
  document.querySelector("#field-soil-dominant").textContent = candidate
    ? `${CROP_LABELS[candidate.group]} uchun Tm mosligi`
    : "Tuproqning mexanik tarkibi";
  const dominant = TEXTURE_LABELS[number(properties.Tm1)] || "aniqlanmagan";
  document.querySelector("#field-soil-profile-summary").textContent = `Dominant: ${dominant} · Tm1 · 0–30 sm: ${TEXTURE_LABELS[number(properties.Tm1)] || "—"} · Tm2 · 30–100 sm: ${TEXTURE_LABELS[number(properties.Tm2)] || "—"} · Tm3 · 100–200 sm: ${TEXTURE_LABELS[number(properties.Tm3)] || "—"} · sizot ${properties.SS ? `${fmtInt.format(number(properties.SS) * 1000)} mm` : "—"}`;
}

function updateRecommendationControl() {
  const button = document.querySelector("#recommend-crops");
  if (!button) return;
  const ready = Boolean(fullData && districtBalance && irrigationRules.length && weatherLoadComplete);
  const filter = document.querySelector("#recommend-crop-filter");
  filter.disabled = !ready;
  const selectedGroup = filter.value;
  const selectedLabel = selectedGroup ? CROP_LABELS[selectedGroup] : "barcha ekinlar";
  button.disabled = !ready;
  button.classList.toggle("is-active", recommendationsActive);
  document.querySelector("#recommend-crops-icon").textContent = recommendationsActive ? "+" : "✦";
  document.querySelector("#recommend-crops-label").textContent = recommendationsActive ? "Tavsiyani o‘chirish" : "Tavsiya";
  document.querySelector("#recommend-crops-note").textContent = ready
    ? recommendationsActive ? `${activeRecommendationFilter ? CROP_LABELS[activeRecommendationFilter] : "Barcha ekinlar"} · faol` : `${selectedLabel} uchun hisoblash`
    : "Mahalliy suv ma’lumotlari berilmagan";
}

function refreshRecommendationView() {
  geoLayer?.setStyle(styleFor);
  renderCropLegend();
  if (splitState.parts.length) renderSplitLayer();
  if (selectedFeature) {
    const replacement = selectedFeature.properties.split_status === "scenario" ? splitLayerForField(selectedFeature.properties.field_id) : selectedLayer;
    if (replacement) selectField(selectedFeature, replacement);
  }
  renderDistrictCropAssignment(fullData?.features || []);
  updateRecommendationControl();
}

function clearSystemRecommendations() {
  if (!fullData) return;
  let cleared = 0;
  fullData.features.forEach((feature) => {
    if (feature.properties.crop_mvp_source !== "system_recommendation") return;
    clearFieldCrop(feature.properties);
    cleared += 1;
  });
  splitState.parts.forEach((feature) => {
    if (feature.properties.crop_mvp_source === "system_recommendation") clearFieldCrop(feature.properties);
  });
  recommendationsActive = false;
  activeRecommendationFilter = "";
  refreshRecommendationView();
  document.querySelector("#map-hint").textContent = `Tizim tavsiyasi o‘chirildi: ${fmtInt.format(cleared)} dala yana bo‘sh. Qo‘lda kiritilgan ekinlar saqlandi.`;
}

function recommendationCandidateIsSuitable(candidate) {
  return candidate && candidate.score >= 65 && candidate.mechanicalScore >= 60 && candidate.soilScore >= 50;
}

function recommendationCandidateIsAllowed(plan, candidate) {
  return candidate && (!PRIMARY_RECOMMENDATION_CROPS.has(candidate.group) || plan.area >= PRIMARY_RECOMMENDATION_MIN_FIELD_HA);
}

function recommendationTargetAreas(dashboardArea) {
  const sourceRows = districtBalance.crop_groups.filter((item) => PNG_CROP_ORDER.includes(item.group));
  const sourceArea = new Map(sourceRows.map((item) => [item.group, number(item.area_ha)]));
  const primarySourceArea = [...PRIMARY_RECOMMENDATION_CROPS].reduce((total, group) => total + (sourceArea.get(group) || 0), 0);
  const primaryTargetArea = dashboardArea * PRIMARY_RECOMMENDATION_TARGET_SHARE;
  const targets = new Map(PNG_CROP_ORDER.map((group) => [group, 0]));
  PRIMARY_RECOMMENDATION_CROPS.forEach((group) => targets.set(group, primaryTargetArea * (sourceArea.get(group) || 0) / primarySourceArea));
  const hardMinorArea = Object.entries(RECOMMENDATION_AREA_LIMIT_HA).reduce((total, [group, limit]) => {
    const target = Math.min(sourceArea.get(group) || limit, limit);
    targets.set(group, target);
    return total + target;
  }, 0);
  const scalableMinorGroups = PNG_CROP_ORDER.filter((group) => !PRIMARY_RECOMMENDATION_CROPS.has(group) && RECOMMENDATION_AREA_LIMIT_HA[group] === undefined);
  const scalableSourceArea = scalableMinorGroups.reduce((total, group) => total + (sourceArea.get(group) || 0), 0);
  const scalableTargetArea = Math.max(dashboardArea - primaryTargetArea - hardMinorArea, 0);
  scalableMinorGroups.forEach((group) => targets.set(group, scalableTargetArea * (sourceArea.get(group) || 0) / scalableSourceArea));
  return targets;
}

function applyCropRecommendations() {
  if (!fullData || !districtBalance || !irrigationRules.length) {
    document.querySelector("#map-hint").textContent = "Tavsiya uchun dala, suv balansi va PNG qoidalari yuklanishi kutilmoqda.";
    return;
  }
  if (recommendationsActive) {
    clearSystemRecommendations();
    return;
  }
  const requestedGroup = document.querySelector("#recommend-crop-filter")?.value || "";
  const recommendableFeatures = fullData.features.filter((feature) => !isFixedOrchard(feature.properties));
  const dashboardArea = sum(recommendableFeatures, (feature) => feature.properties.maydoni);
  const targetAreas = recommendationTargetAreas(dashboardArea);
  const assignedAreas = new Map(PNG_CROP_ORDER.map((group) => [group, 0]));
  const canAssign = (group, area) => {
    const assigned = assignedAreas.get(group) || 0;
    const hardLimit = RECOMMENDATION_AREA_LIMIT_HA[group];
    if (hardLimit !== undefined) return assigned + area <= hardLimit + 1e-9;
    return assigned + area <= (targetAreas.get(group) || 0) * 1.015;
  };
  const plans = recommendableFeatures.filter((feature) => feature.properties.crop_mvp_source !== "manual_user").map((feature) => ({ feature, area: number(feature.properties.maydoni), candidates: cropCandidatesForField(feature.properties) || [] })).filter((plan) => plan.candidates.length);
  const pairs = plans.flatMap((plan) => plan.candidates.filter((candidate) => recommendationCandidateIsAllowed(plan, candidate)).map((candidate) => ({ plan, candidate }))).sort((first, second) => second.candidate.score - first.candidate.score);
  const assignments = new Map();
  if (requestedGroup) {
    plans.map((plan) => ({ plan, candidate: plan.candidates.find((item) => item.group === requestedGroup) }))
      .filter((item) => recommendationCandidateIsSuitable(item.candidate) && recommendationCandidateIsAllowed(item.plan, item.candidate))
      .sort((first, second) => second.candidate.score - first.candidate.score || second.candidate.mechanicalScore - first.candidate.mechanicalScore || first.plan.area - second.plan.area)
      .forEach(({ plan, candidate }) => {
        if (!canAssign(requestedGroup, plan.area)) return;
        assignments.set(plan.feature, candidate);
        assignedAreas.set(requestedGroup, (assignedAreas.get(requestedGroup) || 0) + plan.area);
      });
  } else {
    [...PNG_CROP_ORDER].sort((first, second) => (targetAreas.get(first) || 0) - (targetAreas.get(second) || 0)).forEach((group) => {
      const target = targetAreas.get(group) || 0;
      const options = plans.map((plan) => ({ plan, candidate: plan.candidates.find((item) => item.group === group) })).filter((item) => item.candidate && recommendationCandidateIsAllowed(item.plan, item.candidate) && !assignments.has(item.plan.feature));
      const withinTarget = options.filter((item) => item.plan.area <= (RECOMMENDATION_AREA_LIMIT_HA[group] ?? target * 1.015));
      const pool = RECOMMENDATION_AREA_LIMIT_HA[group] !== undefined ? withinTarget : (withinTarget.length ? withinTarget : options);
      const selected = pool.sort((first, second) => second.candidate.score - first.candidate.score || first.plan.area - second.plan.area)[0];
      if (!selected) return;
      assignments.set(selected.plan.feature, selected.candidate);
      assignedAreas.set(group, selected.plan.area);
    });
    pairs.forEach(({ plan, candidate }) => {
      if (assignments.has(plan.feature)) return;
      if (!canAssign(candidate.group, plan.area)) return;
      assignments.set(plan.feature, candidate);
      assignedAreas.set(candidate.group, (assignedAreas.get(candidate.group) || 0) + plan.area);
    });
    plans.filter((plan) => !assignments.has(plan.feature)).forEach((plan) => {
      const eligible = plan.candidates.filter((candidate) => recommendationCandidateIsAllowed(plan, candidate));
      const withinTarget = eligible.filter((candidate) => canAssign(candidate.group, plan.area));
      const pool = withinTarget.length ? withinTarget : eligible.filter((candidate) => !PRIMARY_RECOMMENDATION_CROPS.has(candidate.group) && candidate.group !== "alfalfa");
      const candidate = [...pool].sort((first, second) => {
        const firstLoad = (assignedAreas.get(first.group) || 0) / Math.max(targetAreas.get(first.group) || 1, 1);
        const secondLoad = (assignedAreas.get(second.group) || 0) / Math.max(targetAreas.get(second.group) || 1, 1);
        return (second.score - secondLoad * 35) - (first.score - firstLoad * 35);
      })[0];
      if (!candidate) return;
      assignments.set(plan.feature, candidate);
      assignedAreas.set(candidate.group, (assignedAreas.get(candidate.group) || 0) + plan.area);
    });
    let primaryAssignedArea = [...assignments.entries()].reduce((total, [feature, candidate]) => total + (PRIMARY_RECOMMENDATION_CROPS.has(candidate.group) ? number(feature.properties.maydoni) : 0), 0);
    const primaryMinimumArea = dashboardArea * PRIMARY_RECOMMENDATION_MIN_SHARE;
    const primaryMaximumArea = dashboardArea * PRIMARY_RECOMMENDATION_MAX_SHARE;
    if (primaryAssignedArea < primaryMinimumArea) {
      const promotionPlans = plans.map((plan) => {
        const current = assignments.get(plan.feature);
        const primaryCandidate = plan.candidates.filter((candidate) => recommendationCandidateIsAllowed(plan, candidate) && PRIMARY_RECOMMENDATION_CROPS.has(candidate.group)).sort((first, second) => second.score - first.score)[0];
        return { plan, current, primaryCandidate };
      }).filter((item) => item.current && !PRIMARY_RECOMMENDATION_CROPS.has(item.current.group) && item.primaryCandidate)
        .sort((first, second) => second.primaryCandidate.score - first.primaryCandidate.score || first.plan.area - second.plan.area);
      for (const { plan, current, primaryCandidate } of promotionPlans) {
        if (primaryAssignedArea >= primaryMinimumArea) break;
        if (primaryAssignedArea + plan.area > primaryMaximumArea) continue;
        assignments.set(plan.feature, primaryCandidate);
        assignedAreas.set(current.group, (assignedAreas.get(current.group) || 0) - plan.area);
        assignedAreas.set(primaryCandidate.group, (assignedAreas.get(primaryCandidate.group) || 0) + plan.area);
        primaryAssignedArea += plan.area;
      }
    }
  }
  const counts = new Map();
  assignments.forEach((recommendation, feature) => {
    applyManualCrop(feature.properties, recommendation.group);
    feature.properties.crop_mvp_source = "system_recommendation";
    feature.properties.crop_mvp_confidence = recommendation.score;
    feature.properties.recommendation_target_area_ha = Math.round((targetAreas.get(recommendation.group) || 0) * 10) / 10;
    counts.set(recommendation.group, (counts.get(recommendation.group) || 0) + 1);
  });
  splitState.parts.forEach((feature) => {
    if (feature.properties.crop_mvp_source === "manual_user") return;
    const candidates = cropCandidatesForField(feature.properties) || [];
    const splitPlan = { area: number(feature.properties.maydoni) };
    const recommendation = requestedGroup
      ? candidates.find((candidate) => candidate.group === requestedGroup && recommendationCandidateIsSuitable(candidate) && recommendationCandidateIsAllowed(splitPlan, candidate))
      : candidates.find((candidate) => candidate.group !== "alfalfa" && recommendationCandidateIsAllowed(splitPlan, candidate));
    if (!recommendation) { clearFieldCrop(feature.properties); return; }
    feature.properties.crop_group_mvp = recommendation.group;
    applySplitCropRule(feature);
    feature.properties.crop_mvp_source = "system_recommendation";
    feature.properties.crop_mvp_confidence = recommendation.score;
  });
  recommendationsActive = assignments.size > 0;
  activeRecommendationFilter = requestedGroup;
  refreshRecommendationView();
  const summary = requestedGroup
    ? `${CROP_LABELS[requestedGroup]}: ${fmtInt.format(counts.get(requestedGroup) || 0)} dala / ${fmtDec.format(assignedAreas.get(requestedGroup) || 0)} ga. Qolgan dalalar bo‘sh qoldi.`
    : PNG_CROP_ORDER.map((group) => `${CROP_LABELS[group]} ${fmtInt.format(counts.get(group) || 0)} dala / ${fmtDec.format(assignedAreas.get(group) || 0)} ga`).join(" · ");
  const orchardFields = fullData.features.filter((feature) => isFixedOrchard(feature.properties));
  const orchardArea = sum(orchardFields, (feature) => feature.properties.maydoni);
  document.querySelector("#map-hint").textContent = `Tavsiya tayyor: ${fmtInt.format(assignments.size)} dala. ${fmtInt.format(orchardFields.length)} doimiy bog‘ (${fmtDec.format(orchardArea)} ga) saqlandi. ${summary} Tugmani yana bossangiz tavsiya o‘chadi.`;
}

function renderFieldDecision(properties) {
  renderFieldTmProfile(properties);
  const state = document.querySelector("#field-water-state");
  const bar = document.querySelector("#field-water-bar");
  const water = properties.crop_group_mvp ? fieldWaterAnalysis(properties) : null;
  if (!water) {
    state.textContent = properties.crop_group_mvp ? "Hisoblash uchun ma’lumot yetishmaydi" : "Ekin tanlang";
    state.className = "water-state limited";
    document.querySelector("#field-water-coverage").textContent = "—";
    bar.style.width = "0%";
    document.querySelector("#field-water-reason").textContent = "Suv ta’minotini hisoblash uchun mahalliy sug‘orish me’yorlari va dalaga yetkazilgan suv ma’lumoti kerak.";
  } else {
    const waterMeta = WATER_STATUS_META[water.key];
    state.textContent = waterMeta.label;
    state.className = `water-state ${waterMeta.className}`;
    document.querySelector("#field-water-coverage").textContent = `${fmtInt.format(water.coverage * 100)}%`;
    bar.style.width = `${Math.min(water.coverage * 100, 100)}%`;
    bar.style.background = waterMeta.color;
    const priorityReason = water.delivery?.priority === "orchard_first"
      ? `Bog‘lar GMR normasi bo‘yicha birinchi navbatda ${fmtInt.format(water.delivery.orchardBudget)} m³ suv oladi.`
      : water.delivery ? `Bog‘larga ${fmtInt.format(water.delivery.orchardBudget)} m³ ajratilgach qolgan ${fmtInt.format(water.delivery.allocationBudget)} m³ ekin dalalari o‘rtasida taqsimlanadi.` : "";
    document.querySelector("#field-water-reason").textContent = water.delivery ? `${priorityReason} Ushbu dalaning normativ ulushi ${fmtInt.format(water.delivery.sourceShare)} m³. Tarmoq ssenariysidagi ${fmtDec.format(water.delivery.lossPct)}% yo‘qotishdan keyin dalaga ${fmtInt.format(water.delivery.delivery)} m³ hisoblanadi.` : `Sabab: tumandagi foydali suv ${fmtInt.format(water.availableM3Ha)} m³/ga, ushbu ekin uchun ET asosidagi sof talab ${fmtInt.format(water.demandM3Ha)} m³/ga. Samarali yog‘in ${fmtDec.format(water.rainMm)} mm, GMR bo‘yicha sizot hissasi ${fmtDec.format(water.groundwaterMm)} mm.`;
  }
  if (water?.delivery && !document.querySelector("#field-delivery-plan").hidden) {
    document.querySelector("#field-source-share").textContent = `${fmtInt.format(water.delivery.sourceShare)} m³`;
    document.querySelector("#field-route-loss").textContent = `${fmtDec.format(water.delivery.lossPct)}% · ${fmtInt.format(water.delivery.lossM3)} m³`;
    document.querySelector("#field-delivery-water").textContent = `${fmtInt.format(water.delivery.delivery)} m³`;
    document.querySelector("#field-delivery-formula").textContent = `${fmtInt.format(water.delivery.allocationBudget)} × ${fmtInt.format(number(properties.seasonal_need_m3))} / ${fmtInt.format(water.delivery.districtNeed)} × (1 − ${fmtDec.format(water.delivery.lossPct)}%) = ${fmtInt.format(water.delivery.delivery)} m³`;
  }

  const bonitet = number(properties.bonitet);
  const soilLabel = !bonitet ? "Bonitet ma’lumoti yo‘q" : bonitet >= 80 ? "Yuqori unumdor tuproq" : bonitet >= 60 ? "Yaxshi unumdor tuproq" : bonitet >= 40 ? "O‘rtacha unumdor tuproq" : "Past unumdor tuproq";
  document.querySelector("#field-soil-score").textContent = bonitet ? `${fmtInt.format(bonitet)} ball` : "—";
  document.querySelector("#field-soil-state").textContent = soilLabel;
  document.querySelector("#field-texture").textContent = `0–30 sm: ${TEXTURE_LABELS[number(properties.Tm1)] || "aniqlanmagan"} · 30–100 sm: ${TEXTURE_LABELS[number(properties.Tm2)] || "aniqlanmagan"} · 100–200 sm: ${TEXTURE_LABELS[number(properties.Tm3)] || "aniqlanmagan"}`;
  const weather = currentWeather ? weatherStats(currentWeather) : null;
  document.querySelector("#field-soil-note").textContent = `Suv tanqisligi, sho‘rlanish va sizotning ko‘tarilishi hosildorlikka ta’sir qilishi mumkin.${finiteValue(weather?.maxTemperature) ? ` Yetti kunlik prognozda eng yuqori harorat ${weatherValue(weather.maxTemperature, "°C")}.` : ""}`;

}

function splitCropOptions(selected) {
  return `<option value="" ${selected ? "" : "selected"}>Bo‘sh — ekin kiritilmagan</option>${PNG_CROP_ORDER.map((group) => `<option value="${group}" ${group === selected ? "selected" : ""}>${CROP_LABELS[group]}</option>`).join("")}`;
}

function splitGmrOptions(selected) {
  return ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"].map((value) => `<option value="${value}" ${value === selected ? "selected" : ""}>${value}</option>`).join("");
}

async function loadFieldComponents() {
  if (fieldComponentIndex.size) return fieldComponentIndex;
  if (fieldComponentPromise) return fieldComponentPromise;
  fieldComponentPromise = (async () => {
    const response = await fetch(FIELD_COMPONENTS_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`tuproq/GMR komponentlari yuklanmadi: ${response.status}`);
    const data = await response.json();
    const index = new Map();
    for (const feature of data.features || []) {
      const fieldId = feature.properties?.field_id;
      if (!fieldId) continue;
      if (!index.has(fieldId)) index.set(fieldId, []);
      index.get(fieldId).push(feature);
    }
    fieldComponentIndex = index;
    return index;
  })().catch((error) => {
    fieldComponentPromise = null;
    throw error;
  });
  return fieldComponentPromise;
}

async function startSplitMode() {
  if (!selectedFeature || !map) return;
  if (isFixedOrchard(selectedFeature.properties)) {
    document.querySelector("#map-hint").textContent = "Doimiy bog‘ konturi split va ekin joylashtirishdan himoyalangan.";
    updateManualCropControls(selectedFeature.properties);
    return;
  }
  if (!irrigationRules.length) {
    document.querySelector("#map-hint").textContent = "Dalani bo‘lish uchun sug‘orish me’yorlari kerak.";
    return;
  }
  const requestedFeature = selectedFeature;
  const splitButton = document.querySelector("#toolbar-start-split");
  splitButton.disabled = true;
  document.querySelector("#map-hint").textContent = "Split uchun asl tuproq/GMR chegaralari yuklanmoqda…";
  try {
    await loadFieldComponents();
  } catch (error) {
    document.querySelector("#map-hint").textContent = `Split boshlanmadi: ${error.message}`;
    console.error(error);
    splitButton.disabled = false;
    return;
  }
  splitButton.disabled = false;
  if (selectedFeature !== requestedFeature) return;
  cancelSplit(false);
  splitState.active = true;
  splitState.parent = selectedFeature;
  splitState.parentLayer = selectedLayer;
  splitState.scenarioId = `split-${Date.now().toString(36)}`;
  document.querySelector("#split-panel").hidden = true;
  document.querySelector("#map-hint").textContent = "Split rejimi: dala chegarasidan tashqarida birinchi nuqtani bosing.";
  map.getContainer().classList.add("split-cursor");
  map.on("click", onSplitMapClick);
}

function onSplitMapClick(event) {
  if (!splitState.active) return;
  map.closePopup();
  splitState.points.push(event.latlng);
  const marker = L.circleMarker(event.latlng, { radius: 6, color: "#fff", weight: 2, fillColor: "#6556b3", fillOpacity: 1 }).addTo(map);
  splitState.markers.push(marker);
  if (splitState.points.length === 1) {
    document.querySelector("#map-hint").textContent = "Ikkinchi nuqtani bosing — kesish chizig‘i dalani to‘liq kesib o‘tsin.";
    return;
  }
  map.off("click", onSplitMapClick);
  map.getContainer().classList.remove("split-cursor");
  splitState.line = L.polyline(splitState.points, { color: "#fff200", weight: 3, dashArray: "7 5" }).addTo(map);
  try {
    createSplitParts();
  } catch (error) {
    document.querySelector("#map-hint").textContent = `Split amalga oshmadi: ${error.message}. Qayta chizing.`;
    console.error(error);
    for (const marker of splitState.markers) map.removeLayer(marker);
    if (splitState.line) map.removeLayer(splitState.line);
    splitState.points = [];
    splitState.markers = [];
    splitState.line = null;
    splitState.active = true;
    map.getContainer().classList.add("split-cursor");
    map.on("click", onSplitMapClick);
  }
}

function halfPlanePolygon(pointA, pointB, sign, extent) {
  const dx = pointB[0] - pointA[0], dy = pointB[1] - pointA[1];
  const length = Math.hypot(dx, dy);
  if (length < 1e-10) throw new Error("ikki nuqta bir-biriga juda yaqin");
  const ux = dx / length, uy = dy / length, nx = -uy, ny = ux;
  const center = [(pointA[0] + pointB[0]) / 2, (pointA[1] + pointB[1]) / 2];
  const a = [center[0] - ux * extent, center[1] - uy * extent];
  const b = [center[0] + ux * extent, center[1] + uy * extent];
  const c = [b[0] + nx * extent * sign, b[1] + ny * extent * sign];
  const d = [a[0] + nx * extent * sign, a[1] + ny * extent * sign];
  return turf.polygon([[a, b, c, d, a]]);
}

function scaledSoilComponents(properties, ratio, partArea) {
  const source = properties.soil_gmr_components?.length ? properties.soil_gmr_components : [{
    area_ha: number(properties.maydoni), gmr: properties.gmr_mvp, bonitet: properties.bonitet,
    tm1: properties.Tm1, tm2: properties.Tm2, tm3: properties.Tm3, ss: properties.SS,
  }];
  const sourceArea = sum(source, (component) => component.area_ha) || number(properties.maydoni) || 1;
  const scale = partArea / sourceArea;
  return source.map((component) => ({ ...component, area_ha: number(component.area_ha) * scale }));
}

function spatialPartContext(parentProperties, partFeature, partArea) {
  const parentId = parentProperties.field_id || parentProperties.feature_id;
  const sources = fieldComponentIndex.get(parentId) || [];
  const overlaps = [];
  for (const source of sources) {
    try {
      const intersection = turf.intersect(turf.featureCollection([partFeature, source]));
      if (!intersection) continue;
      const areaM2 = turf.area(intersection);
      if (areaM2 > 0.01) overlaps.push({ properties: source.properties || {}, areaM2 });
    } catch (error) {
      console.warn(`Split komponenti kesilmadi: ${parentId}`, error);
    }
  }
  const rawAreaM2 = sum(overlaps, (item) => item.areaM2);
  const geometryAreaM2 = turf.area(partFeature);
  const coveragePct = percent(rawAreaM2, geometryAreaM2);
  if (!overlaps.length || coveragePct < 70) {
    return {
      components: scaledSoilComponents(parentProperties, partArea / Math.max(number(parentProperties.maydoni), .000001), partArea),
      coveragePct, status: "proportional_fallback", route: null, sourceParts: 0,
    };
  }
  const componentGroups = new Map();
  const routeGroups = new Map();
  for (const overlap of overlaps) {
    const p = overlap.properties;
    const component = { gmr: p.gmr_mvp || null, bonitet: p.bonitet, tm1: p.Tm1, tm2: p.Tm2, tm3: p.Tm3, ss: p.SS };
    const componentKey = JSON.stringify(component);
    if (!componentGroups.has(componentKey)) componentGroups.set(componentKey, { ...component, rawAreaM2: 0 });
    componentGroups.get(componentKey).rawAreaM2 += overlap.areaM2;
    const routeKey = `${p.water_route || ""}\u001f${p.water_block_id || ""}`;
    if (!routeGroups.has(routeKey)) routeGroups.set(routeKey, { properties: p, rawAreaM2: 0 });
    routeGroups.get(routeKey).rawAreaM2 += overlap.areaM2;
  }
  const scale = partArea / (rawAreaM2 / 10000);
  const components = [...componentGroups.values()].map(({ rawAreaM2: componentAreaM2, ...component }) => ({
    ...component, area_ha: componentAreaM2 / 10000 * scale,
  })).sort((first, second) => second.area_ha - first.area_ha);
  const route = [...routeGroups.values()].sort((first, second) => second.rawAreaM2 - first.rawAreaM2)[0]?.properties || null;
  return { components, coveragePct, status: "spatial_intersection", route, sourceParts: overlaps.length };
}

function dominantComponentValue(components, key) {
  const groups = new Map();
  for (const component of components) groups.set(component[key], (groups.get(component[key]) || 0) + number(component.area_ha));
  return [...groups.entries()].sort((first, second) => second[1] - first[1])[0]?.[0] ?? null;
}

function weightedComponentValue(components, key) {
  const valid = components.filter((component) => Number.isFinite(Number(component[key])));
  const area = sum(valid, (component) => component.area_ha);
  return area ? sum(valid, (component) => number(component[key]) * number(component.area_ha)) / area : null;
}

function createSplitParts() {
  if (!window.turf) throw new Error("geometriya kutubxonasi yuklanmagan");
  const parent = turf.feature(splitState.parent.geometry, { ...splitState.parent.properties });
  const first = [splitState.points[0].lng, splitState.points[0].lat];
  const second = [splitState.points[1].lng, splitState.points[1].lat];
  const bbox = turf.bbox(parent);
  const extent = (Math.max(bbox[2] - bbox[0], bbox[3] - bbox[1]) || .01) * 30;
  const positive = turf.intersect(turf.featureCollection([parent, halfPlanePolygon(first, second, 1, extent)]));
  const negative = turf.intersect(turf.featureCollection([parent, halfPlanePolygon(first, second, -1, extent)]));
  if (!positive || !negative) throw new Error("chiziq poligonni ikki qismga ajratmadi");
  const rawAreas = [turf.area(positive), turf.area(negative)];
  if (Math.min(...rawAreas) < 100) throw new Error("hosil bo‘lgan qismlardan biri 0,01 ga dan kichik");
  const rawTotal = rawAreas[0] + rawAreas[1];
  const parentArea = number(parent.properties.maydoni) || turf.area(parent) / 10000;
  const parentId = parent.properties.field_id || parent.properties.feature_id;
  splitState.parts = [positive, negative].map((feature, index) => {
    const part = index === 0 ? "A" : "B";
    const id = `${parentId}-${splitState.scenarioId}-${part}`;
    const partArea = parentArea * rawAreas[index] / rawTotal;
    const context = spatialPartContext(parent.properties, feature, partArea);
    const route = context.route;
    feature.id = id;
    feature.properties = {
      ...parent.properties, feature_id: id, field_id: id, parent_field_id: parentId,
      split_scenario_id: splitState.scenarioId, split_part: part, split_status: "scenario",
      maydoni: partArea, split_area_ha: partArea,
      soil_gmr_components: context.components,
      gmr_mvp: dominantComponentValue(context.components, "gmr"),
      bonitet: weightedComponentValue(context.components, "bonitet"),
      Tm1: dominantComponentValue(context.components, "tm1"),
      Tm2: dominantComponentValue(context.components, "tm2"),
      Tm3: dominantComponentValue(context.components, "tm3"),
      SS: weightedComponentValue(context.components, "ss"),
      split_component_status: context.status,
      split_component_coverage_pct: context.coveragePct,
      split_source_parts: context.sourceParts,
      water_route: route?.water_route || parent.properties.water_route,
      water_block_id: route?.water_block_id || parent.properties.water_block_id,
      route_depth: number(route?.route_depth) || parent.properties.route_depth,
      route_loss_pct_scn: Number.isFinite(Number(route?.route_loss_pct_scn)) ? Number(route.route_loss_pct_scn) : parent.properties.route_loss_pct_scn,
      block_match_status: route?.block_match_status || parent.properties.block_match_status,
      crop_group_mvp: PNG_CROP_ORDER.includes(parent.properties.crop_group_mvp) ? parent.properties.crop_group_mvp : null,
    };
    return feature;
  });
  splitState.active = false;
  districtNeedCache = null;
  applySplitCropRule(splitState.parts[0]);
  applySplitCropRule(splitState.parts[1]);
  renderSplitLayer();
  for (const marker of splitState.markers) map.removeLayer(marker);
  if (splitState.line) map.removeLayer(splitState.line);
  splitState.markers = [];
  splitState.line = null;
  splitState.points = [];
  document.querySelector("#map-hint").textContent = `Dala 2 qismga ajratildi: A ${fmtDec.format(splitState.parts[0].properties.maydoni)} ga, B ${fmtDec.format(splitState.parts[1].properties.maydoni)} ga. Qismni bosing va yuqoridan ekin tanlang.`;
  const firstPartLayer = splitLayerForField(splitState.parts[0].properties.field_id);
  if (firstPartLayer) selectField(splitState.parts[0], firstPartLayer);
}

function exactSplitRule(properties) {
  return nearestComponentRule({ gmr: properties.gmr_mvp }, properties.crop_group_mvp)?.rule || null;
}

function applySplitCropRule(feature) {
  const properties = feature.properties;
  if (!properties.crop_group_mvp) {
    clearFieldCrop(properties);
    properties.crop_mvp_source = "split_user_selection";
    return;
  }
  applyManualCrop(properties, properties.crop_group_mvp);
  properties.crop_mvp_source = "split_user_selection";
}

function splitPartSummary(feature) {
  const properties = feature.properties;
  const rule = exactSplitRule(properties);
  const water = properties.crop_group_mvp ? fieldWaterAnalysis(properties) : null;
  const area = number(properties.maydoni);
  const alternatives = cropRecommendations(properties).map((item) => item.name).join(", ");
  return { rule, water, area, etM3: water ? water.demandM3Ha * area : null, availableM3: water ? water.availableM3Ha * area : null, alternatives };
}

function splitLayerForField(fieldId) {
  let match = null;
  splitState.layer?.eachLayer((layer) => { if (layer.feature?.properties?.field_id === fieldId) match = layer; });
  return match;
}

function restoreSplitPartStyle(layer) {
  const feature = layer.feature;
  const cropGroup = feature.properties.crop_group_mvp;
  layer.setStyle({ color: feature.properties.split_part === "A" ? "#00e5ff" : "#ff4fd8", weight: 4, opacity: 1, fillColor: CROP_COLORS[cropGroup] || MAP_STATUS_COLORS.crop_required, fillOpacity: cropGroup ? .86 : .65, dashArray: null });
}

function renderSplitLayer() {
  if (splitState.layer) map.removeLayer(splitState.layer);
  splitState.layer = L.geoJSON(turf.featureCollection(splitState.parts), {
    style(feature) {
      const cropGroup = feature.properties.crop_group_mvp;
      return { color: feature.properties.split_part === "A" ? "#00e5ff" : "#ff4fd8", weight: 4, opacity: 1, fillColor: CROP_COLORS[cropGroup] || MAP_STATUS_COLORS.crop_required, fillOpacity: cropGroup ? .86 : .65 };
    },
    onEachFeature(feature, layer) { layer.bindTooltip(`Qism ${feature.properties.split_part} · ${fmtDec.format(feature.properties.maydoni)} ga · ${CROP_LABELS[feature.properties.crop_group_mvp] || "Ekin kiritilmagan"}`, { sticky: true }); },
  }).addTo(map);
  splitState.layer.bringToFront();
  splitState.layer.eachLayer((layer) => {
    layer.__splitPartLayer = true;
    layer.on("click", () => selectField(layer.feature, layer));
  });
  if (splitState.parentLayer) splitState.parentLayer.setStyle({ fillOpacity: 0, opacity: 0, weight: 0 });
}

function renderSplitEditors() {
  const container = document.querySelector("#split-editors");
  container.innerHTML = splitState.parts.map((feature, index) => {
    const properties = feature.properties;
    const summary = splitPartSummary(feature);
    const rule = summary.rule;
    const soilProfile = `<div class="split-soil-readonly"><span>Tm1 · 0–30 sm<strong>${escapeHtml(TEXTURE_LABELS[number(properties.Tm1)] || "—")}</strong></span><span>Tm2 · 30–100 sm<strong>${escapeHtml(TEXTURE_LABELS[number(properties.Tm2)] || "—")}</strong></span><span>Tm3 · 100–200 sm<strong>${escapeHtml(TEXTURE_LABELS[number(properties.Tm3)] || "—")}</strong></span><span>Sizot<strong>${properties.SS ? `${fmtInt.format(number(properties.SS) * 1000)} mm` : "—"}</strong></span></div>`;
    if (!properties.crop_group_mvp) {
      return `<article class="split-part-card" data-part-index="${index}"><div class="split-part-head"><strong>Qism ${properties.split_part}</strong><span>${fmtDec.format(summary.area)} ga</span></div><div class="split-part-grid"><label>Ekin<select data-split-field="crop_group_mvp">${splitCropOptions(properties.crop_group_mvp)}</select></label>${soilProfile}</div><div class="split-result"><div class="split-full"><span>Hisoblash holati</span><strong>Avval shu qism uchun ekin tanlang</strong><small>Maydon × GMR bo‘yicha konservativ PNG normasi va tarmoqdan yetadigan suv alohida qayta hisoblanadi.</small></div></div><p class="split-alternatives">GMR, bonitet, uch qatlamli mexanik tarkib va sizot qiymati asl geometriyadan avtomatik kesildi; faqat ekin tanlanadi.</p></article>`;
    }
    const waterMeta = WATER_STATUS_META[summary.water.key];
    const cropCandidate = (cropCandidatesForField(properties) || []).find((item) => item.group === properties.crop_group_mvp);
    const textureResult = cropCandidate ? `<div><span>Tm mosligi</span><strong>${fmtInt.format(cropCandidate.mechanicalScore)} ball</strong><small>50% Tm1 + 30% Tm2 + 20% Tm3 · umumiy formulada ${fmtDec.format(cropCandidate.contributions.texture)}/15</small></div>` : "";
    return `<article class="split-part-card" data-part-index="${index}"><div class="split-part-head"><strong>Qism ${properties.split_part}</strong><span>${fmtDec.format(summary.area)} ga · ${escapeHtml(properties.field_id.slice(-18))}</span></div><div class="split-part-grid"><label>Ekin<select data-split-field="crop_group_mvp">${splitCropOptions(properties.crop_group_mvp)}</select></label>${soilProfile}</div><div class="split-result">${rule ? `<div><span>PNG normasi</span><strong>${fmtInt.format(properties.norm_m3ha_mvp)} m³/ga</strong><small>GMR bo‘yicha konservativ norma</small></div><div><span>Suv limiti</span><strong>${fmtInt.format(properties.planned_water_m3_mvp)} m³</strong><small>maydon × norma</small></div><div><span>Sug‘orish</span><strong>${escapeHtml(rule.irrigation_pattern)}</strong><small>${rule.start_month_day} — ${rule.end_month_day}</small></div>` : `<div class="split-full"><span>PNG qoidasi</span><strong>Bu GMR–ekin kombinatsiyasi topilmadi</strong></div>`}${textureResult}<div><span>ET sof talab</span><strong>${fmtInt.format(summary.etM3)} m³</strong><small>${fmtInt.format(summary.water.demandM3Ha)} m³/ga</small></div><div><span>Mavjud suv</span><strong>${fmtInt.format(summary.availableM3)} m³</strong><small>${fmtInt.format(summary.water.coverage * 100)}% qoplash</small></div><div><span>Suv holati</span><strong style="color:${waterMeta.color}">${waterMeta.label}</strong><small>mustaqil qism hisobi</small></div></div><p class="split-alternatives">Mos muqobil ekinlar: ${escapeHtml(summary.alternatives || "aniqlanmadi")}</p></article>`;
  }).join("");
  container.querySelectorAll("[data-split-field]").forEach((control) => control.addEventListener("change", (event) => {
    const card = event.target.closest("[data-part-index]");
    updateSplitPart(number(card.dataset.partIndex), event.target.dataset.splitField, event.target.value);
  }));
}

function updateSplitPart(index, field, value) {
  const feature = splitState.parts[index];
  if (!feature) return;
  feature.properties[field] = value;
  if (field === "crop_group_mvp") feature.properties.crop_mvp = CROP_LABELS[value];
  applySplitCropRule(feature);
  renderSplitLayer();
  renderSplitEditors();
}

function exportSplitGeoJSON() {
  if (!splitState.parts.length) return;
  const exported = splitState.parts.map((feature) => {
    const copy = JSON.parse(JSON.stringify(feature));
    const summary = splitPartSummary(copy);
    copy.properties.water_status = summary.water.key;
    copy.properties.water_coverage_percent = Math.round(summary.water.coverage * 1000) / 10;
    copy.properties.et_net_need_m3 = Math.round(summary.etM3 * 100) / 100;
    copy.properties.available_water_m3 = Math.round(summary.availableM3 * 100) / 100;
    return copy;
  });
  const blob = new Blob([JSON.stringify(turf.featureCollection(exported), null, 2)], { type: "application/geo+json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = `${splitState.scenarioId}.geojson`; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function cancelSplit(hidePanel = true) {
  const parentFeature = splitState.parent;
  const parentLayer = splitState.parentLayer;
  const selectedWasSplitPart = selectedFeature?.properties?.split_status === "scenario";
  if (map) { map.off("click", onSplitMapClick); map.getContainer().classList.remove("split-cursor"); }
  for (const marker of splitState.markers || []) map?.removeLayer(marker);
  if (splitState.line) map?.removeLayer(splitState.line);
  if (splitState.layer) map?.removeLayer(splitState.layer);
  if (splitState.parentLayer && geoLayer) geoLayer.resetStyle(splitState.parentLayer);
  if (selectedLayer && !selectedLayer.__splitPartLayer && geoLayer) selectedLayer.setStyle({ weight: 4, color: "#fff200", fillOpacity: .92 });
  splitState = { active: false, parent: null, parentLayer: null, points: [], markers: [], line: null, layer: null, parts: [], scenarioId: null };
  districtNeedCache = null;
  if (hidePanel) document.querySelector("#split-panel").hidden = true;
  document.querySelector("#map-hint").textContent = "Poligon ustiga bosing — dala pasporti ochiladi";
  if (selectedWasSplitPart && parentFeature && parentLayer) {
    selectedFeature = null;
    selectedLayer = null;
    selectField(parentFeature, parentLayer);
  }
}

function renderConclusions() {
  const container = document.querySelector("#conclusion-grid");
  const executiveContainer = document.querySelector("#executive-conclusions");
  if (!dashboardSummary) {
    container.innerHTML = "<p>Statistika yuklanmoqda…</p>";
    executiveContainer.innerHTML = "<p>Asosiy signallar hisoblanmoqda…</p>";
    return;
  }
  const s = dashboardSummary;
  const t = s.totals;
  const weather = currentWeather ? weatherStats(currentWeather) : null;
  const topCrop = s.crops[0];
  const topGmr = s.gmrs[0];
  const observedShare = percent(t.observed_polygons, t.polygons);
  const estimatedShare = percent(t.estimated_polygons, t.polygons);
  const topCropShare = percent(topCrop.water_m3, t.planned_water_m3);
  const longProxy = t.long_crop_proxy_over_500m + t.long_gmr_proxy_over_500m;
  const weightedKc = sum(s.crop_groups, (group) => group.area_ha * (CROP_COEFFICIENT[group.label] || 1)) / t.area_ha;
  const weightedGroundwaterFactor = sum(s.gmrs, (group) => group.area_ha * (GROUNDWATER_FACTOR[group.label] ?? .08)) / t.area_ha;
  const regionalEtc = weather ? weather.et0 * weightedKc : 0;
  const regionalGroundwater = regionalEtc * weightedGroundwaterFactor;
  const regionalNetMm = weather ? Math.max(regionalEtc - weather.rain - regionalGroundwater, 0) : 0;
  const theoreticalWater = regionalNetMm * 10 * t.area_ha;
  const conclusions = [
    { title: "Tahlil qamrovi", text: `${fmtInt.format(t.polygons)} poligon ${fmtInt.format(t.fields)} ta mantiqiy dalaga birlashtirilgan.`, formula: `qamrov = ${fmtInt.format(t.polygons)} poligon / ${fmtInt.format(t.fields)} dala` },
    { title: "Umumiy yer maydoni", text: `Hisobga olingan maydon ${fmtInt.format(t.area_ha)} gektarni tashkil etadi.`, formula: "maydon = Σ poligon maydoni" },
    { title: "Mavsumiy suv rejasi", text: `PNG normativ jadvallari asosidagi jami reja ${(t.planned_water_m3 == null ? "—" : fmtDec.format(t.planned_water_m3 / 1e6))} mln m³.`, formula: "jami suv = Σ(maydon × norma)" },
    { title: "O‘rtacha suv normasi", text: `Maydon bo‘yicha vaznlangan o‘rtacha norma ${(t.weighted_norm_m3ha == null ? "—" : fmtInt.format(t.weighted_norm_m3ha))} m³/ga.`, formula: "o‘rtacha norma = jami suv / jami maydon" },
    { title: "Manba asosidagi hisob", text: `${fmtDec.format(observedShare)}% poligonda ekin va GMR manba ma’lumotiga tayangan.`, formula: `${fmtInt.format(t.observed_polygons)} / ${fmtInt.format(t.polygons)} × 100`, tone: observedShare < 50 ? "warning" : "" },
    { title: "Taxminiy hisob ulushi", text: `${fmtDec.format(estimatedShare)}% poligon dala ma’lumoti bilan keyinchalik tasdiqlanishi kerak.`, formula: `${fmtInt.format(t.estimated_polygons)} / ${fmtInt.format(t.polygons)} × 100`, tone: estimatedShare > 50 ? "warning" : "" },
    { title: "Ekin ma’lumoti", text: `${fmtInt.format(t.crop_proxy_polygons)} poligonda ekin eng yaqin ekinli dala orqali baholangan.`, formula: "ekin taxmini = eng yaqin ma’lum ekin", tone: "warning" },
    { title: "GMR ma’lumoti", text: `${fmtInt.format(t.gmr_proxy_polygons)} poligonda GMR eng yaqin ma’lum poligondan olingan.`, formula: "GMR taxmini = nearest known GMR", tone: "warning" },
    { title: "Eng katta suv iste’molchisi", text: `${topCrop.label} uchun ${fmtDec.format(topCrop.water_m3 / 1e6)} mln m³ rejalashtirilgan.`, formula: "maksimum Σ ekin suv hajmi" },
    { title: "Ekin bo‘yicha ulush", text: `${topCrop.label} jami suv rejasining ${fmtDec.format(topCropShare)}% qismini tashkil etadi.`, formula: `${fmtDec.format(topCrop.water_m3 / 1e6)} / ${(t.planned_water_m3 == null ? "—" : fmtDec.format(t.planned_water_m3 / 1e6))} × 100` },
    { title: "Asosiy GMR guruhi", text: `${topGmr.label} guruhida ${fmtInt.format(topGmr.polygons)} poligon va ${fmtDec.format(topGmr.water_m3 / 1e6)} mln m³ suv mavjud.`, formula: "asosiy GMR = max(poligon soni)" },
    { title: "Bonitet bo‘shliqlari", text: `${fmtInt.format(t.bonitet_missing_polygons)} poligonda tuproq boniteti ko‘rsatilmagan.`, formula: "bo‘sh bonitet = NULL yoki bo‘sh matn", tone: t.bonitet_missing_polygons ? "warning" : "" },
    { title: "Juda kichik poligonlar", text: `${fmtInt.format(t.small_polygons_under_01ha)} poligon 0,1 gektardan kichik; dala chegarasi bilan tekshirish tavsiya etiladi.`, formula: "kichik = maydon < 0,1 ga", tone: "warning" },
    { title: "Uzoq masofali taxmin", text: `${fmtInt.format(longProxy)} ta ekin yoki GMR taxmini 500 metrdan uzoq manbaga tayangan.`, formula: "risk = proxy masofasi > 500 m", tone: longProxy ? "risk" : "" },
    { title: "Suv talabi konsentratsiyasi", text: `Eng yuqori talabga ega 10% poligon jami suvning ${fmtDec.format(t.top_10_percent_water_share)}% qismini oladi.`, formula: "top 10% suv / jami suv × 100", tone: t.top_10_percent_water_share > 50 ? "warning" : "" },
    { title: "Issiqlik holati", text: weather ? `7 kunlik eng yuqori harorat ${fmtDec.format(weather.maxTemperature)}°C; ${weather.maxTemperature >= 40 ? "issiqlik xavfi yuqori" : "keskin issiqlik signali aniqlanmadi"}.` : "Open-Meteo ma’lumoti yuklanmoqda.", formula: "issiqlik xavfi = Tmax ≥ 40°C", tone: weather?.maxTemperature >= 40 ? "risk" : "" },
    { title: "7 kunlik iqlim defitsiti", text: weather ? `ET0 va yog‘in farqi ${fmtDec.format(weather.deficit)} mm; bu atmosferaning sof suv talabini ko‘rsatadi.` : "Open-Meteo ma’lumoti yuklanmoqda.", formula: "defitsit = max(ET0 − yog‘in, 0)", tone: weather?.deficit > 30 ? "risk" : "warning" },
    { title: "Taxminiy qisqa muddatli talab", text: weather ? `Ekin Kc va GMR bo‘yicha sizot hissasi taxmini qo‘shilganda 7 kunlik talab ${fmtDec.format(theoreticalWater / 1e6)} mln m³.` : "Ob-havo kelgach hisoblanadi.", formula: `suv = max(ET0×Kc ${fmtDec.format(weightedKc)} − yog‘in − sizot ${fmtDec.format(weightedGroundwaterFactor * 100)}%, 0) × ga × 10`, tone: "warning" },
  ];
  container.innerHTML = conclusions.map((item, index) => `<article class="conclusion-item ${item.tone || ""}"><span class="conclusion-number">XULOSA ${String(index + 1).padStart(2, "0")}</span><h3>${item.title}</h3><p>${item.text}</p><code>${item.formula}</code></article>`).join("");
  if (t.planned_water_m3 == null) {
    const rows = [0,1,4,11,12,15,16];
    const cards = [...container.children];
    cards.forEach((el,i) => { if (!rows.includes(i)) el.remove(); });
  }
  const executiveIndexes = t.planned_water_m3 == null ? [0, 4, 15, 16] : [2, 4, 15, 16];
  executiveContainer.innerHTML = executiveIndexes.map((index) => {
    const item = conclusions[index];
    return `<article class="executive-item ${item.tone || ""}"><span>${String(index + 1).padStart(2, "0")}</span><div><h3>${item.title}</h3><p>${item.text}</p></div></article>`;
  }).join("");
}

function showView(view) {
  const normalizedView = view === "map" ? "map" : "dashboard";
  const dashboard = normalizedView === "dashboard";
  const mapView = normalizedView === "map";
  document.querySelector("#dashboard-view").hidden = !dashboard;
  document.querySelector("#map-view").hidden = !mapView;
  document.body.classList.toggle("dashboard-mode", dashboard);
  document.querySelectorAll(".nav-item").forEach((button) => {
    const active = button.dataset.view === normalizedView;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  document.querySelector("#page-title").textContent = dashboard ? "Umumiy tahlil" : "Dalalar xaritasi va dala pasporti";
  document.querySelector("#page-subtitle").textContent = dashboard ? "Jarqo‘rg‘on: rasmiy limit, FAO WaPOR, dala va ob-havo ma’lumotlari" : "Dala pasportini oching, ekin ssenariysi va sug‘orish tarmoqlarini ko‘ring.";
  document.querySelector("#reset-view").hidden = !mapView;
  if (dashboard) {
    document.querySelector("#data-status").textContent = dashboardSummary ? `${fmtInt.format(dashboardSummary.totals.polygons)} poligon · tahlil tayyor` : "Tahlil ma’lumotlari yuklanmoqda…";
  } else if (mapView) {
    updateMapStatus();
    initMapPage();
    setTimeout(() => map?.invalidateSize(), 50);
  }
}

function renderCropLegend() {
  document.querySelector("#map-legend").innerHTML = `${MAP_CROP_ORDER.map((group) => `<span><i class="legend-dot" style="background:${CROP_COLORS[group]}"></i>${CROP_LABELS[group]}${group === "orchard" ? " · doimiy" : ""}</span>`).join("")}<span><i class="legend-dot" style="background:${MAP_STATUS_COLORS.crop_required}"></i>Ekin kiritilmagan</span>`;
}

function styleFor(feature) {
  const cropGroup = feature.properties.crop_group_mvp;
  const fillColor = CROP_COLORS[cropGroup] || MAP_STATUS_COLORS.crop_required;
  return { color: "#ffffff", weight: 1.55, opacity: 1, fillColor, fillOpacity: cropGroup ? .82 : .62 };
}

function popupHtml(properties) {
  const meta = getMeta(properties.demo_norm_status);
  const water = districtBalance && properties.crop_group_mvp ? fieldWaterAnalysis(properties) : null;
  const waterLine = water ? `<p class="popup-line" style="color:${WATER_STATUS_META[water.key].color}">${WATER_STATUS_META[water.key].label} · ${fmtInt.format(water.coverage * 100)}%</p>` : "";
  const bonitet = number(properties.bonitet);
  const recommendation = (cropCandidatesForField(properties) || []).find((item) => item.group === properties.crop_group_mvp) || recommendedCropForField(properties);
  const textureLayers = [
    { key: "Tm1", label: "0–30 sm", score: recommendation?.textureLayerScores?.[0]?.score },
    { key: "Tm2", label: "30–100 sm", score: recommendation?.textureLayerScores?.[1]?.score },
    { key: "Tm3", label: "100–200 sm", score: recommendation?.textureLayerScores?.[2]?.score },
  ];
  const textureRows = textureLayers.map((layer) => {
    const label = TEXTURE_LABELS[number(properties[layer.key])] || "aniqlanmagan";
    return `<div><span>${layer.key} · ${layer.label}</span><strong>${escapeHtml(label)}</strong><small>${Number.isFinite(layer.score) ? `${fmtInt.format(layer.score)} ball` : "baholanmagan"}</small></div>`;
  }).join("");
  const textureFormula = recommendation ? `<div class="popup-tm-total"><span>${escapeHtml(CROP_LABELS[recommendation.group] || recommendation.group)} uchun mexanik moslik</span><strong>${fmtInt.format(recommendation.mechanicalScore)} ball</strong><small>Suv, bonitet, tuproq tarkibi va ob-havo ma’lumotlari birgalikda baholandi.</small></div>` : "";
  const groundwater = properties.SS ? `${fmtInt.format(number(properties.SS) * 1000)} mm` : "—";
  const orchardLine = isFixedOrchard(properties) ? `<p class="popup-line popup-orchard-lock"><strong>Doimiy bog‘</strong> · boshqa ekin kiritilmaydi · kontur qoplanishi ${fmtDec.format(number(properties.orchard_overlap_pct))}%</p>` : "";
  return `<h3 class="popup-title">${escapeHtml(text(properties.crop_mvp, "Ekin ko‘rsatilmagan"))}</h3>${orchardLine}<p class="popup-line">Maydon: <strong>${formatArea(properties.maydoni)}</strong></p><p class="popup-line">Bonitet: <strong>${bonitet ? `${fmtDec.format(bonitet)} ball` : "Ma’lumot yo‘q"}</strong></p><p class="popup-line">GMR: <strong>${escapeHtml(text(properties.gmr_mvp))}</strong></p><div class="popup-tm-grid">${textureRows}</div>${textureFormula}<p class="popup-line">Sizot chuqurligi: <strong>${escapeHtml(groundwater)}</strong></p>${waterLine}<p class="popup-line" style="color:${meta.color}">${meta.label}</p>`;
}

function networkNodeKey(value) { return String(value || "").trim().toLocaleLowerCase(); }

function geometryBounds(geometry) {
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const visit = (coordinates) => {
    if (typeof coordinates?.[0] === "number") {
      bounds[0] = Math.min(bounds[0], coordinates[0]); bounds[1] = Math.min(bounds[1], coordinates[1]);
      bounds[2] = Math.max(bounds[2], coordinates[0]); bounds[3] = Math.max(bounds[3], coordinates[1]);
      return;
    }
    (coordinates || []).forEach(visit);
  };
  visit(geometry?.coordinates);
  return bounds;
}

function buildFieldNetworkIndexes(features) {
  waterRouteIndex = new Map();
  fieldGeometryIndex = features.map((feature) => ({ feature, bounds: geometryBounds(feature.geometry) }));
  features.forEach((feature) => {
    const uniqueNodes = new Set(waterRouteParts(feature.properties).map(networkNodeKey).filter(Boolean));
    uniqueNodes.forEach((node) => {
      if (!waterRouteIndex.has(node)) waterRouteIndex.set(node, []);
      waterRouteIndex.get(node).push(feature);
    });
  });
  networkSpatialCache.clear();
}

function canalRouteStats(properties) {
  const id = String(properties.id || "").trim();
  const name = String(properties.kanal_nomi || "").trim();
  const candidates = [id, ...((name.length > 3 && !/^\d+$/.test(name)) ? [name] : [])];
  let matchKey = "", matches = [];
  for (const candidate of candidates) {
    const found = waterRouteIndex.get(networkNodeKey(candidate)) || [];
    if (found.length) { matchKey = candidate; matches = found; break; }
  }
  if (!matches.length) return null;
  const fields = new Set(), calculatedFields = new Set(), outlets = new Set(), sources = new Set(), parents = new Set();
  let sourceShare = 0, delivered = 0, loss = 0, terminalMatches = 0;
  matches.forEach((feature) => {
    const p = feature.properties;
    const route = waterRouteParts(p);
    const matchedIndex = route.findIndex((node) => networkNodeKey(node) === networkNodeKey(matchKey));
    const scenario = deliveryScenario(p);
    fields.add(p.field_id || p.plan_part_id || p.feature_id);
    if (route.length) { sources.add(route[0]); outlets.add(route[route.length - 1]); }
    if (matchedIndex > 0) parents.add(route[matchedIndex - 1]);
    if (matchedIndex === route.length - 1) terminalMatches += 1;
    if (scenario) { calculatedFields.add(p.field_id || p.plan_part_id || p.feature_id); sourceShare += scenario.sourceShare; delivered += scenario.delivery; loss += scenario.lossM3; }
  });
  return {
    matchKey, polygons: matches.length, fields: fields.size, calculatedFields: calculatedFields.size, outlets: outlets.size,
    sources: [...sources], parents: [...parents], sourceShare, delivered, loss,
    isOutlet: terminalMatches === matches.length,
  };
}

function boundsOverlap(first, second, padding = 0) {
  return first[0] <= second[2] + padding && first[2] >= second[0] - padding
    && first[1] <= second[3] + padding && first[3] >= second[1] - padding;
}

function projectCoordinate(point) { return [point[0] * 86500, point[1] * 111000]; }

function pointSegmentDistanceSquared(point, start, end) {
  const vx = end[0] - start[0], vy = end[1] - start[1];
  const wx = point[0] - start[0], wy = point[1] - start[1];
  const lengthSquared = vx * vx + vy * vy;
  const ratio = lengthSquared ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lengthSquared)) : 0;
  const dx = point[0] - (start[0] + ratio * vx), dy = point[1] - (start[1] + ratio * vy);
  return dx * dx + dy * dy;
}

function segmentCross(first, second, point) {
  return (second[0] - first[0]) * (point[1] - first[1]) - (second[1] - first[1]) * (point[0] - first[0]);
}

function pointOnSegment(first, second, point) {
  return Math.abs(segmentCross(first, second, point)) < 1e-7
    && point[0] >= Math.min(first[0], second[0]) - 1e-7 && point[0] <= Math.max(first[0], second[0]) + 1e-7
    && point[1] >= Math.min(first[1], second[1]) - 1e-7 && point[1] <= Math.max(first[1], second[1]) + 1e-7;
}

function segmentsIntersect(firstStart, firstEnd, secondStart, secondEnd) {
  const a = segmentCross(firstStart, firstEnd, secondStart), b = segmentCross(firstStart, firstEnd, secondEnd);
  const c = segmentCross(secondStart, secondEnd, firstStart), d = segmentCross(secondStart, secondEnd, firstEnd);
  return (a * b < 0 && c * d < 0) || pointOnSegment(firstStart, firstEnd, secondStart)
    || pointOnSegment(firstStart, firstEnd, secondEnd) || pointOnSegment(secondStart, secondEnd, firstStart)
    || pointOnSegment(secondStart, secondEnd, firstEnd);
}

function segmentDistanceSquared(firstStart, firstEnd, secondStart, secondEnd) {
  if (segmentsIntersect(firstStart, firstEnd, secondStart, secondEnd)) return 0;
  return Math.min(
    pointSegmentDistanceSquared(firstStart, secondStart, secondEnd), pointSegmentDistanceSquared(firstEnd, secondStart, secondEnd),
    pointSegmentDistanceSquared(secondStart, firstStart, firstEnd), pointSegmentDistanceSquared(secondEnd, firstStart, firstEnd),
  );
}

function geometryNearLine(lineCoordinates, geometry, distanceMeters = 50) {
  const lineSegments = [];
  for (let index = 1; index < lineCoordinates.length; index += 1) {
    lineSegments.push([projectCoordinate(lineCoordinates[index - 1]), projectCoordinate(lineCoordinates[index])]);
  }
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  const threshold = distanceMeters * distanceMeters;
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let index = 1; index < ring.length; index += 1) {
        const first = projectCoordinate(ring[index - 1]), second = projectCoordinate(ring[index]);
        if (lineSegments.some(([start, end]) => segmentDistanceSquared(start, end, first, second) <= threshold)) return true;
      }
    }
  }
  return false;
}

function networkProximityStats(feature) {
  const key = feature.properties?.feature_id || `${feature.properties?.source_oid}-${feature.properties?.id || "network"}`;
  if (networkSpatialCache.has(key)) return networkSpatialCache.get(key);
  const lineBounds = geometryBounds(feature.geometry);
  const candidates = fieldGeometryIndex.filter((item) => boundsOverlap(item.bounds, lineBounds, .0007));
  const nearby = candidates.filter((item) => geometryNearLine(feature.geometry.coordinates, item.feature.geometry, 50));
  const fields = new Set(nearby.map((item) => item.feature.properties.field_id || item.feature.properties.plan_part_id || item.feature.properties.feature_id));
  const result = { polygons: nearby.length, fields: fields.size, area: sum(nearby, (item) => item.feature.properties.maydoni) };
  networkSpatialCache.set(key, result);
  return result;
}

function networkVolume(value) {
  return number(value) >= 1e6 ? `${balanceMillions(value)} mln m³` : `${fmtInt.format(value)} m³`;
}

function networkPopupHtml(networkType, properties, routeStats = null, proximityStats = null, loading = false) {
  const isCanal = networkType === "kanal";
  const title = isCanal ? text(properties.kanal_nomi, "Nomsiz kanal") : text(properties.kollektor_, "Nomsiz zovur");
  const length = isCanal ? number(properties.uzunlik) : number(properties.Lenght);
  const lengthText = length ? `${fmtDec.format(length)} km` : "—";
  const level = isCanal ? text(properties.daraja_1, text(properties.level)) : text(properties.db_ddnm0_h);
  const location = isCanal ? text(properties.id) : text(properties.joylashgan);
  const badge = !isCanal ? "DRENAJ TARMOQI" : routeStats?.isOutlet ? "YAKUNIY QULOQ" : routeStats ? "ORALIQ KANAL" : "BOG‘LANISH ANIQLANMAGAN";
  const loadingLine = loading ? `<p class="network-popup-loading">Dala va quloq bog‘lanishi hisoblanmoqda…</p>` : "";
  let analysis = "";
  if (isCanal && routeStats) {
    analysis = `<div class="network-popup-kpis"><div><strong>${fmtInt.format(routeStats.fields)}</strong><span>xizmat hududidagi dala</span><small>${fmtInt.format(routeStats.calculatedFields)} dalada ekin kiritilgan</small></div><div><strong>${fmtInt.format(routeStats.outlets)}</strong><span>yakuniy quloq</span><small>quyi tarmoqda</small></div><div><strong>${routeStats.calculatedFields ? networkVolume(routeStats.delivered) : "—"}</strong><span>dalalarga hisobiy suv</span><small>${routeStats.calculatedFields ? `${networkVolume(routeStats.loss)} yo‘qotish` : "ekin kiritilgach chiqadi"}</small></div></div><div class="network-water-row"><div><span>Hisobiy limit</span><strong>${routeStats.calculatedFields ? networkVolume(routeStats.sourceShare) : "Ekin kutilmoqda"}</strong></div><div><span>Bosh manba</span><strong>${escapeHtml(routeStats.sources.join(", ") || "—")}</strong></div>${routeStats.parents.length ? `<div><span>Bevosita yuqori bo‘g‘in</span><strong>${escapeHtml(routeStats.parents.join(", "))}</strong></div>` : ""}</div>`;
  } else if (proximityStats) {
    const label = isCanal ? "Kanalga 50 m yaqin dalalar" : "Zovurga 50 m yaqin dalalar";
    analysis = `<div class="network-popup-kpis proximity"><div><strong>${fmtInt.format(proximityStats.fields)}</strong><span>${label}</span><small>${fmtInt.format(proximityStats.polygons)} poligon</small></div><div><strong>${fmtDec.format(proximityStats.area)} ga</strong><span>yaqin maydon</span><small>geometrik baho</small></div><div><strong>${isCanal ? "—" : "0"}</strong><span>yakuniy quloq</span><small>${isCanal ? "topologiya yo‘q" : "zovur suv bermaydi"}</small></div></div><p class="network-popup-note">${isCanal ? "Bu kanal kodi blok suv yo‘li bilan bog‘lanmagan. Yaqin dalalar suv oluvchi dala sifatida tasdiqlanmagan." : "Zovur sug‘orish suvi bermaydi; u sizot suvlarini chiqaradi. Dala soni 50 metr geometrik yaqinlik bo‘yicha hisoblandi."}</p>`;
  }
  return `<div class="network-popup"><div class="network-popup-head"><span>${badge}</span><h3>${escapeHtml(title)}</h3><p>${isCanal ? "Sug‘orish kanali" : "Zovur / kollektor"} · ${lengthText} · daraja ${escapeHtml(String(level))}</p></div><p class="network-popup-code">${isCanal ? "Tarmoq kodi" : "Joylashuvi"}: <strong>${escapeHtml(String(location))}</strong></p>${loadingLine}${analysis}<p class="network-popup-foot">Start/end nuqtalari raqamlashtirish yo‘nalishi; tasdiqlangan oqim yo‘nalishi emas.</p></div>`;
}

async function loadNetworkOverlay(networkType) {
  if (networkLoadState.has(networkType)) return;
  const config = NETWORK_SOURCES[networkType];
  const group = networkGroups[networkType];
  if (!config || !group) return;
  networkLoadState.add(networkType);
  try {
    const response = await fetch(config.url);
    if (!response.ok) throw new Error(`${response.status}`);
    const data = await response.json();
    L.geoJSON(data, {
      pane: "networkPane",
      interactive: false,
      renderer: L.svg({ padding: .5, pane: "networkPane" }),
      style: { color: config.color, weight: config.weight, opacity: .92 },
    }).addTo(group);
    L.geoJSON(data, {
      pane: "networkHitPane",
      interactive: true,
      bubblingMouseEvents: false,
      renderer: L.svg({ padding: .5, pane: "networkHitPane" }),
      style: { color: "#000", weight: 18, opacity: .001, lineCap: "round", lineJoin: "round" },
      onEachFeature(feature, layer) {
        layer._networkBaseStyle = { color: "#000", weight: 18, opacity: .001 };
        layer.bindPopup(networkPopupHtml(networkType, feature.properties || {}, null, null, true), { maxWidth: 390, minWidth: 330 });
        layer.bindTooltip(networkType === "kanal" ? text(feature.properties?.kanal_nomi, "Kanal") : text(feature.properties?.kollektor_, "Zovur"), { sticky: true });
        layer.on("mouseover", () => {
          if (selectedNetworkLayer !== layer) layer.setStyle({ color: "#fff200", weight: 7, opacity: .95 });
        });
        layer.on("mouseout", () => {
          if (selectedNetworkLayer !== layer) layer.setStyle(layer._networkBaseStyle);
        });
        layer.on("click", (event) => {
          if (event.originalEvent) L.DomEvent.stopPropagation(event.originalEvent);
          if (selectedNetworkLayer && selectedNetworkLayer !== layer) selectedNetworkLayer.setStyle(selectedNetworkLayer._networkBaseStyle);
          selectedNetworkLayer = layer;
          layer.setStyle({ color: "#fff200", weight: 7, opacity: 1 });
          layer.setPopupContent(networkPopupHtml(networkType, feature.properties || {}, null, null, true));
          setTimeout(() => {
            const routeStats = networkType === "kanal" ? canalRouteStats(feature.properties || {}) : null;
            const proximityStats = networkType === "zovur" || !routeStats ? networkProximityStats(feature) : null;
            layer.setPopupContent(networkPopupHtml(networkType, feature.properties || {}, routeStats, proximityStats));
            layer.openPopup();
          }, 0);
        });
      },
    }).addTo(group);
  } catch (error) {
    networkLoadState.delete(networkType);
    if (map.hasLayer(group)) map.removeLayer(group);
    document.querySelector("#map-hint").textContent = `${config.label} qatlami yuklanmadi: ${error.message}`;
    console.error(error);
  }
}

function renderLayer(features) {
  if (geoLayer) map.removeLayer(geoLayer);
  selectedLayer = null;
  geoLayer = L.geoJSON({ type: "FeatureCollection", features }, {
    renderer: L.canvas({ padding: .5 }), style: styleFor,
    onEachFeature(feature, layer) {
      layer.bindPopup(() => popupHtml(feature.properties), { maxWidth: 380, minWidth: 300 });
      layer.on({ mouseover(event) { event.target.setStyle({ weight: 3, color: "#00e5ff", fillOpacity: .9 }); }, mouseout(event) { if (event.target !== selectedLayer) geoLayer.resetStyle(event.target); }, click(event) { selectField(feature, event.target); } });
    },
  }).addTo(map);
}

function chooseMapFeatures(features) {
  if (features.length <= MAP_FEATURE_LIMIT) return features;
  return [...features].sort((a, b) => number(b.properties.maydoni) - number(a.properties.maydoni)).slice(0, MAP_FEATURE_LIMIT);
}

function renderMapView(features) {
  const visible = chooseMapFeatures(features);
  renderLayer(visible);
  document.querySelector("#map-hint").textContent = features.length === 0 ? "Dala topilmadi." : `${fmtInt.format(visible.length)} yagona dala ko‘rinmoqda — ekin kiritish uchun ustiga bosing`;
  updateMapStatus();
}

function updateMapStatus() {
  if (document.querySelector("#map-view").hidden) return;
  const count = fullData?.features.length;
  document.querySelector("#data-status").textContent = count === undefined
    ? "Dala geometriyasi yuklanmoqda…" : `${fmtInt.format(count)} yagona dala · xaritada ${fmtInt.format(Math.min(count, MAP_FEATURE_LIMIT))}`;
}

function findFieldFromToolbar() {
  const input = document.querySelector("#quick-field-search");
  const query = input.value.trim().toLowerCase();
  if (!query || !fullData || !geoLayer) {
    document.querySelector("#map-hint").textContent = query ? "Dala ma’lumoti hali yuklanmagan." : "Qidirish uchun field_id kiriting.";
    return;
  }
  const idOf = (item) => String(item.properties.field_id || item.properties.feature_id || "");
  const feature = fullData.features.find((item) => idOf(item).toLowerCase() === query)
    || fullData.features.find((item) => idOf(item).toLowerCase().includes(query));
  if (!feature) {
    document.querySelector("#map-hint").textContent = `“${query}” bo‘yicha dala topilmadi.`;
    return;
  }
  let layer = null;
  geoLayer.eachLayer((candidate) => {
    if (idOf(candidate.feature || { properties: {} }) === idOf(feature)) layer = candidate;
  });
  if (!layer) {
    document.querySelector("#map-hint").textContent = "Dala bazada bor, ammo xarita optimizatsiyasi sabab joriy qatlamga kirmagan.";
    return;
  }
  map.fitBounds(layer.getBounds().pad(.45), { maxZoom: 15 });
  selectField(feature, layer);
  layer.openPopup();
  document.querySelector("#map-hint").textContent = `Dala ${idOf(feature).slice(0, 12)} topildi.`;
}

function waterRouteParts(properties) {
  return String(properties.water_route || "").split("→").map((item) => item.trim()).filter(Boolean);
}

function routeStartsWith(candidate, prefix) {
  return prefix.every((value, index) => candidate[index] === value);
}

function terminalOutlet(properties, route) {
  const code = String(route[route.length - 1] || properties.water_block_id || "").trim();
  const suffix = code.match(/(?:^|[-_\s])(\d+)\s*$/);
  return { code, number: suffix ? suffix[1] : null };
}

function routeChartSvg(steps, fieldLimit, outletLabel) {
  const width = 960, height = 300, left = 70, right = 28, top = 42, bottom = 62;
  const chartWidth = width - left - right, chartHeight = height - top - bottom;
  const waterMaximum = Math.max(fieldLimit, ...steps.map((step) => step.selectedWater), 1);
  const x = (index) => left + (steps.length === 1 ? chartWidth / 2 : index * chartWidth / (steps.length - 1));
  const waterY = (value) => top + chartHeight - value / waterMaximum * chartHeight;
  const waterPoints = steps.map((step, index) => `${x(index)},${waterY(step.selectedWater)}`).join(" ");
  const limitY = waterY(fieldLimit);
  const lossArea = `${steps.map((_, index) => `${x(index)},${limitY}`).join(" ")} ${[...steps].reverse().map((step, reverseIndex) => `${x(steps.length - 1 - reverseIndex)},${waterY(step.selectedWater)}`).join(" ")}`;
  const waterArea = `${left},${top + chartHeight} ${waterPoints} ${x(steps.length - 1)},${top + chartHeight}`;
  const grids = [0, .25, .5, .75, 1].map((ratio) => {
    const value = waterMaximum * ratio;
    const chartY = waterY(value);
    return `<line x1="${left}" y1="${chartY}" x2="${width - right}" y2="${chartY}" stroke="#dfe9e3" stroke-width="1"/><text x="${left - 10}" y="${chartY + 3}" text-anchor="end" fill="#718076" font-size="10">${fmtInt.format(value)}</text>`;
  }).join("");
  const dots = steps.map((step, index) => `<g><circle cx="${x(index)}" cy="${waterY(step.selectedWater)}" r="5" fill="#fff" stroke="#1174ee" stroke-width="3"><title>${index + 1}/${steps.length} tugun · ${escapeHtml(step.name)} · ${fmtInt.format(step.selectedWater)} m³</title></circle>${index === 0 || index === steps.length - 1 || index % 2 === 0 ? `<text x="${x(index)}" y="${waterY(step.selectedWater) - 11}" text-anchor="middle" fill="#0d5fc3" font-size="9" font-weight="800">${fmtInt.format(step.selectedWater)} m³</text>` : ""}</g>`).join("");
  const xLabels = steps.map((step, index) => {
    const label = index === 0 ? `Bosh manba · 1/${steps.length}` : index === steps.length - 1 ? `${escapeHtml(outletLabel)} · ${steps.length}/${steps.length}` : `Oraliq · ${index + 1}/${steps.length}`;
    return `<text x="${x(index)}" y="${height - 28}" text-anchor="middle" fill="#244f36" font-size="9" font-weight="750">${label}</text><text x="${x(index)}" y="${height - 13}" text-anchor="middle" fill="#748178" font-size="8">${fmtInt.format(step.fields)} dala yo‘li</text>`;
  }).join("");
  const finalStep = steps[steps.length - 1];
  const retained = percent(finalStep.selectedWater, fieldLimit);
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bosh manbadan ${escapeHtml(outletLabel)}gacha va undan dalaga borgan suvning hisobiy kamayishi"><defs><linearGradient id="routeWaterArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1687ff" stop-opacity=".28"/><stop offset="100%" stop-color="#1687ff" stop-opacity=".02"/></linearGradient><linearGradient id="routeLossArea" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f3a51b" stop-opacity=".05"/><stop offset="100%" stop-color="#f3a51b" stop-opacity=".3"/></linearGradient></defs><text x="${left}" y="18" fill="#52665a" font-size="10" font-weight="700">SUV HAJMI · m³</text><text x="${width - right}" y="18" text-anchor="end" fill="#0d6ed8" font-size="10" font-weight="800">DALAGA BORGAN ULUSH ${fmtDec.format(retained)}%</text>${grids}<polygon points="${waterArea}" fill="url(#routeWaterArea)"/><polygon points="${lossArea}" fill="url(#routeLossArea)"/><line class="route-limit-line" x1="${left}" y1="${limitY}" x2="${width - right}" y2="${limitY}" stroke="#7057d8" stroke-width="2.5" stroke-dasharray="9 7"/><polyline class="route-water-line" points="${waterPoints}" fill="none" stroke="#1174ee" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${dots}${xLabels}</svg>`;
}

function renderRouteReport(properties) {
  const route = waterRouteParts(properties);
  const empty = document.querySelector("#route-report-empty");
  const data = document.querySelector("#route-report-data");
  const selectedScenario = deliveryScenario(properties);
  if (!fullData || !route.length) {
    empty.hidden = false; data.hidden = true;
    document.querySelector("#route-report-title").textContent = "Suv yo‘li ma’lumoti mavjud emas";
    document.querySelector("#route-report-subtitle").textContent = "Kanal va zovurlar xaritada alohida qatlamlarda ko‘rsatiladi.";
    empty.textContent = "Manbada tanlangan dalani suv olish nuqtasiga bog‘lovchi marshrut berilmagan.";
    return;
  }
  const outlet = terminalOutlet(properties, route);
  const routeIntervals = Math.max(route.length - 1, 0);
  const stageRetention = selectedScenario && routeIntervals > 0 ? Math.pow(1 - selectedScenario.lossPct / 100, 1 / routeIntervals) : 1;
  const steps = route.map((name, index) => {
    const prefix = route.slice(0, index + 1);
    const matches = fullData.features.filter((feature) => routeStartsWith(waterRouteParts(feature.properties), prefix));
    const uniqueFields = new Set(matches.map((feature) => feature.properties.field_id || feature.properties.plan_part_id));
    const terminalBlocks = new Set(matches.map((feature) => waterRouteParts(feature.properties).at(-1)).filter(Boolean));
    return {
      name, index: index + 1, fields: uniqueFields.size, blocks: terminalBlocks.size,
      sourceParts: sum(matches, (feature) => feature.properties.merged_source_parts || 1),
      selectedWater: selectedScenario ? selectedScenario.sourceShare * Math.pow(stageRetention, index) : 0,
    };
  });
  const selected = steps[steps.length - 1];
  if (selectedScenario) selected.selectedWater = selectedScenario.delivery;
  const drops = steps.slice(1).map((step, index) => ({ from: steps[index], to: step, drop: steps[index].fields - step.fields }));
  const largestDrop = drops.sort((first, second) => second.drop - first.drop)[0];
  const outletLabel = outlet.number ? `${outlet.number}-quloq` : outlet.code;
  const intermediateCount = Math.max(route.length - 2, 0);
  const transitionCount = Math.max(route.length - 1, 0);
  empty.hidden = true; data.hidden = false;
  document.querySelector("#route-report-title").textContent = `${outletLabel} orqali dalaga suv borgan`;
  document.querySelector("#route-report-subtitle").textContent = `1 bosh manba + ${intermediateCount} oraliq kanal/ariq tuguni + 1 yakuniy quloq = ${route.length} tugun · ${outletLabel} yo‘lning ${route.length}/${route.length}, oxirgi tuguni.`;
  document.querySelector("#route-metrics").innerHTML = `<div><span>Bosh manbadan ajratildi</span><strong>${selectedScenario ? `${fmtInt.format(selectedScenario.sourceShare)} m³` : "Ekin tanlang"}</strong><small>${escapeHtml(route[0])} · yagona bosh manba</small></div><div><span>Yo‘l bo‘yicha yo‘qotish</span><strong>${selectedScenario ? `${fmtDec.format(selectedScenario.lossPct)}%` : "—"}</strong><small>${selectedScenario ? `${fmtInt.format(selectedScenario.lossM3)} m³ · ${transitionCount} o‘tish` : "ekin tanlangach hisoblanadi"}</small></div><div><span>Dalaga borgan suv</span><strong>${selectedScenario ? `${fmtInt.format(selectedScenario.delivery)} m³` : "Ekin tanlang"}</strong><small>${escapeHtml(outletLabel)}dan dala uchun</small></div><div><span>Quloq xizmat hududi</span><strong>${fmtInt.format(selected.fields)} dala</strong><small>${escapeHtml(outletLabel)} · ${route.length}/${route.length} yakuniy tugun</small></div>`;
  const outletCodeExplanation = outlet.number ? `Undagi ${outlet.number} raqami` : "Uning nomi";
  document.querySelector("#route-explanation").innerHTML = `<strong>Quloq qayerda?</strong> <strong>${escapeHtml(outletLabel)}</strong>: ${outletCodeExplanation} marshrut bosqichi emas, chiqish nuqtasining kodidir. Bu quloq tanlangan yo‘lning <strong>${route.length}/${route.length} — oxirgi tuguni</strong>. Ungacha 1 ta bosh manba va ${intermediateCount} ta oraliq kanal/ariq tuguni bor; grafikdagi ${route.length} nuqta shular bilan yakuniy quloqni birga ko‘rsatadi. Binafsha punktir — manbada dala uchun ajratilgan suv, ko‘k chiziq esa ${transitionCount} ta o‘tishdan keyin dalaga borgan hisobiy suv. ${fmtInt.format(selected.fields)} dala — shu yakuniy quloqqa biriktirilgan dalalar soni; bu quloqlar soni emas.${largestDrop?.drop > 0 ? ` Eng katta yo‘nalish ajralishi ${largestDrop.from.index}- va ${largestDrop.to.index}-tugun oralig‘ida: ${fmtInt.format(largestDrop.from.fields)} daladan ${fmtInt.format(largestDrop.to.fields)} dala shu shoxda davom etadi.` : ""}`;
  document.querySelector("#route-stage-list").innerHTML = steps.map((step, index) => `<div class="route-stage-item"><span>${index === 0 ? `BOSH MANBA · 1/${steps.length}` : index === steps.length - 1 ? `YAKUNIY QULOQ · ${steps.length}/${steps.length}` : `ORALIQ TUGUN · ${index + 1}/${steps.length}`}</span><strong>${escapeHtml(step.name)}</strong><small>Shu yo‘nalishda ${fmtInt.format(step.fields)} dala · ${fmtInt.format(step.blocks)} yakuniy quloq</small></div>`).join("");
  const chart = document.querySelector("#route-chart");
  const legend = document.querySelector(".route-chart-legend");
  chart.hidden = !selectedScenario;
  legend.hidden = !selectedScenario;
  chart.innerHTML = selectedScenario ? routeChartSvg(steps, selectedScenario.sourceShare, outletLabel) : "";
}

function sourceLabel(value) {
  if (value === "observed") return "manba";
  if (value === "observed_orchard") return "bog‘ konturi";
  if (value === "manual_user") return "qo‘lda kiritildi";
  if (value === "system_recommendation") return "tizim tavsiyasi";
  if (value === "split_user_selection") return "split qismi uchun tanlandi";
  if (value === "manual_required") return "kiritilmagan";
  return "yaqin dala taxmini";
}

function fieldEtCalculation(properties) {
  if (properties.actual_et_status !== "matched" || !number(properties.actual_et_total_mm)) return null;
  const totalMm = number(properties.actual_et_total_mm);
  const waterM3 = totalMm * number(properties.maydoni) * 10;
  return {
    totalMm, waterM3, monthlyMm: properties.actual_et_monthly_mm || {},
    coveragePct: number(properties.actual_et_coverage_pct), sourceIds: properties.actual_et_source_ids || [],
  };
}

function renderSoilComposition(properties) {
  const components = properties.crop_norm_components?.length ? properties.crop_norm_components : properties.soil_gmr_components || [];
  document.querySelector("#field-source-parts").textContent = properties.split_status === "scenario"
    ? `${fmtInt.format(number(properties.split_source_parts) || components.length || 1)} asl qism · ${fmtInt.format(number(properties.split_component_coverage_pct))}% fazoviy qamrov`
    : `${fmtInt.format(number(properties.merged_source_parts) || components.length || 1)} GIS qism → 1 dala`;
  document.querySelector("#field-soil-components").innerHTML = components.length ? components.map((component) => {
    const norm = number(component.norm_m3ha);
    const profile = `Tm1 · 0–30 sm: ${TEXTURE_LABELS[number(component.tm1)] || "—"} · Tm2 · 30–100 sm: ${TEXTURE_LABELS[number(component.tm2)] || "—"} · Tm3 · 100–200 sm: ${TEXTURE_LABELS[number(component.tm3)] || "—"}`;
    const groundwater = component.ss ? `${fmtInt.format(number(component.ss) * 1000)} mm` : "—";
    const normText = `${profile} · sizot ${groundwater}${norm ? ` · ${fmtInt.format(norm)} m³/ga` : ""}`;
    return `<div class="soil-component-row"><strong>${formatArea(component.area_ha)}</strong><span>GMR ${escapeHtml(text(component.gmr, "—"))}</span><span>${component.bonitet == null ? "Bonitet —" : `${fmtInt.format(number(component.bonitet))} ball`}</span><small>${escapeHtml(normText)}</small></div>`;
  }).join("") : `<div class="soil-component-row"><strong>${formatArea(properties.maydoni)}</strong><span>GMR ${escapeHtml(text(properties.gmr_mvp))}</span><span>${properties.bonitet == null ? "Bonitet —" : `${fmtInt.format(number(properties.bonitet))} ball`}</span><small>Tm1 · ${escapeHtml(TEXTURE_LABELS[number(properties.Tm1)] || "—")} · Tm2 · ${escapeHtml(TEXTURE_LABELS[number(properties.Tm2)] || "—")} · Tm3 · ${escapeHtml(TEXTURE_LABELS[number(properties.Tm3)] || "—")}</small></div>`;
}

function selectField(feature, layer) {
  if (splitState.active) return;
  const nextId = feature.properties.field_id || feature.properties.feature_id;
  const splitParentId = splitState.parent?.properties?.field_id || splitState.parent?.properties?.feature_id;
  const isSplitPart = feature.properties.split_status === "scenario";
  if (splitState.active && !isSplitPart && nextId !== splitParentId) return;
  const p = feature.properties;
  if (selectedLayer && selectedLayer !== layer) {
    if (selectedLayer.__splitPartLayer) restoreSplitPartStyle(selectedLayer);
    else if (selectedLayer !== splitState.parentLayer) geoLayer.resetStyle(selectedLayer);
  }
  selectedLayer = layer;
  selectedFeature = feature;
  layer.setStyle({ weight: 4, color: "#fff200", fillOpacity: .92 });
  document.querySelector("#field-empty").hidden = true;
  document.querySelector("#field-details").hidden = false;
  document.querySelector("#field-title").textContent = `Dala ${String(p.field_id || p.feature_id).slice(0, 8)}`;
  const meta = getMeta(p.demo_norm_status);
  const status = document.querySelector("#field-status"); status.textContent = meta.label; status.className = `status-pill ${meta.className}`;
  document.querySelector("#field-crop").textContent = `${text(p.crop_mvp, "Ekin kiritilmagan")} · ${sourceLabel(p.crop_mvp_source)}`;
  document.querySelector("#field-area").textContent = formatArea(p.maydoni);
  const distinctGmrs = [...new Set((p.soil_gmr_components || []).map((component) => component.gmr).filter(Boolean))];
  document.querySelector("#field-gmr").textContent = distinctGmrs.length > 1 ? `${distinctGmrs.join(" / ")} · ${distinctGmrs.length} qism` : `${text(p.gmr_mvp, "Yo‘q")} · dominant`;
  document.querySelector("#field-bonitet").textContent = p.bonitet ? `${fmtDec.format(number(p.bonitet))} · maydon-vaznli` : "Yo‘q";
  renderSoilComposition(p);
  updateManualCropControls(p);
  document.querySelector("#field-water").textContent = p.planned_water_m3_mvp ? fmtInt.format(p.planned_water_m3_mvp) : "—";
  document.querySelector("#field-norm").textContent = p.norm_m3ha_mvp ? `${fmtInt.format(p.norm_m3ha_mvp)} m³/ga` : "—";
  document.querySelector("#field-count").textContent = text(p.irrigation_count_mvp);
  document.querySelector("#field-window").textContent = p.irrigation_start_mvp ? `${p.irrigation_start_mvp} — ${p.irrigation_end_mvp}` : "—";
  document.querySelector("#field-norm-status").textContent = meta.label;
  document.querySelector("#field-season-formula").textContent = p.planned_water_m3_mvp
    ? `Σ(tuproq/GMR qismi maydoni × shu qism sug‘orish normasi) = ${fmtInt.format(p.planned_water_m3_mvp)} m³`
    : "Mavsumiy suv rejasi uchun mahalliy sug‘orish me’yorlari mavjud emas.";

  const delivery = deliveryScenario(p);
  const deliveryPanel = document.querySelector("#field-delivery-plan");
  deliveryPanel.hidden = !delivery;
  if (delivery) {
    document.querySelector("#field-delivery-route").textContent = text(p.water_route, "Suv yo‘li aniqlanmagan");
    document.querySelector("#field-source-share").textContent = `${fmtInt.format(delivery.sourceShare)} m³`;
    document.querySelector("#field-route-loss").textContent = `${fmtDec.format(delivery.lossPct)}% · ${fmtInt.format(delivery.lossM3)} m³`;
    document.querySelector("#field-delivery-water").textContent = `${fmtInt.format(delivery.delivery)} m³`;
    document.querySelector("#field-delivery-formula").textContent = `${fmtInt.format(delivery.allocationBudget)} × ${fmtInt.format(number(p.seasonal_need_m3))} / ${fmtInt.format(delivery.districtNeed)} × (1 − ${fmtDec.format(delivery.lossPct)}%) = ${fmtInt.format(delivery.delivery)} m³`;
    const route = waterRouteParts(p), outlet = terminalOutlet(p, route);
    document.querySelector("#field-delivery-note").textContent = `${delivery.priority === "orchard_first" ? "Bog‘ suvi umumiy limitdan birinchi rezerv qilindi. " : `Bog‘lar uchun ${fmtInt.format(delivery.orchardBudget)} m³ rezervdan keyingi suv ishlatildi. `}${outlet.number ? `${outlet.number}-quloq` : outlet.code} — tanlangan yo‘lning yakuniy tuguni. Dala ichidagi ariq yoki suv kirish darvozasi geometriyasi manbada yo‘q; hajm 1,5%/daraja ssenariysi, o‘lchangan sarf emas.`;
  }

  const analysis = fieldEtCalculation(p);
  if (analysis) {
    document.querySelector("#field-et-heading").textContent = "REAL ET — MART–OKTABR";
    document.querySelector("#field-seven-day-water").textContent = fmtInt.format(analysis.waterM3);
    document.querySelector("#field-weather-formula").textContent = `Real ET ${fmtDec.format(analysis.totalMm)} mm × ${fmtDec.format(number(p.maydoni))} ga × 10 = ${fmtInt.format(analysis.waterM3)} m³`;
    document.querySelector("#field-conclusion").textContent = `ET poligonlari bilan ${fmtDec.format(analysis.coveragePct)}% fazoviy moslik. Manba ID: ${analysis.sourceIds.join(", ") || "—"}. Oylik qiymatlar mart–oktabr kesimida maydon-vaznli hisoblandi.`;
  } else {
    document.querySelector("#field-et-heading").textContent = "Dala bo‘yicha AETI";
    document.querySelector("#field-seven-day-water").textContent = "—";
    document.querySelector("#field-weather-formula").textContent = "Dala darajasidagi AETI ma’lumoti mavjud emas.";
    document.querySelector("#field-conclusion").textContent = "Umumiy tahlilda WaPOR natijalari barcha dala konturlarining birlashmasi bo‘yicha berilgan.";
  }
  renderFieldDecision(p);
  renderRouteReport(p);
  window.AgroFieldAeti?.render(p.field_id || p.feature_id, analysisYear);
}

function initMapPage() {
  if (mapPromise) return mapPromise;
  mapPromise = (async () => {
    map = L.map("map", { zoomControl: false, preferCanvas: true }).setView([37.5532,67.44876], 10);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    const networkPane = map.createPane("networkPane");
    networkPane.style.zIndex = "620";
    networkPane.style.pointerEvents = "none";
    const networkHitPane = map.createPane("networkHitPane");
    networkHitPane.style.zIndex = "630";
    networkHitPane.style.pointerEvents = "auto";
    const imagery = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Tiles © Esri, Maxar, Earthstar Geographics and the GIS User Community" });
    const street = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" });
    imagery.addTo(map);
    networkGroups = { kanal: L.layerGroup(), zovur: L.layerGroup() };
    const closeLayerControl = () => setTimeout(() => layerControl?.collapse(), 0);
    layerControl = L.control.layers({ "ArcGIS World Imagery": imagery, "Oddiy xarita": street }, { [NETWORK_SOURCES.kanal.label]: networkGroups.kanal, [NETWORK_SOURCES.zovur.label]: networkGroups.zovur }, { position: "topright", collapsed: true }).addTo(map);
    map.on("baselayerchange", closeLayerControl);
    map.on("overlayadd", ({ layer }) => {
      const networkType = Object.keys(networkGroups).find((key) => networkGroups[key] === layer);
      if (networkType) loadNetworkOverlay(networkType);
      closeLayerControl();
    });
    map.on("overlayremove", closeLayerControl);
    try {
      const [response, orchardResponse] = await Promise.all([
        fetch(DATA_URL),
        fetch(ORCHARD_FIELDS_URL, { cache: "no-store" }),
      ]);
      if (!response.ok) throw new Error(`GeoJSON yuklanmadi: ${response.status}`);
      fullData = await response.json();
      if (!orchardResponse.ok) throw new Error(`Bog‘ konturlari yuklanmadi: ${orchardResponse.status}`);
      applyOrchardInventory(fullData.features, await orchardResponse.json());


      for (const feature of fullData.features) if (manualCropAssignments[feature.properties.field_id]) applyManualCrop(feature.properties,manualCropAssignments[feature.properties.field_id]);
      renderDistrictCropAssignment(fullData.features);
      buildFieldNetworkIndexes(fullData.features);
      document.querySelector("#map-loading").hidden = true;
      renderMapView(fullData.features);
      updateRecommendationControl();
      const bounds = geoLayer.getBounds(); if (bounds.isValid()) map.fitBounds(bounds.pad(.05));
    } catch (error) {
      document.querySelector("#map-loading").innerHTML = `<p><strong>Ma’lumot yuklanmadi.</strong><br>${escapeHtml(error.message)}</p>`;
      console.error(error);
    }
  })();
  return mapPromise;
}

async function loadDashboardEtSummary() {
  try {
    const response = await fetch(ACTUAL_ET_DASHBOARD_URL, { cache: "no-store" });
    if (!response.ok) throw new Error("WaPOR yuklanmadi");
    seasonAeti = await response.json();
  } catch (error) {
    console.warn(error);
  }
  updateWaterBalance();
  renderSeasonCharts();
}

async function loadSummary() {
  try {
    const response = await fetch(SUMMARY_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`Statistika yuklanmadi: ${response.status}`);
    renderDashboard(await response.json());
  } catch (error) {
    if (document.body.classList.contains("dashboard-mode")) {
      document.querySelector("#data-status").textContent = "Statistika yuklanmadi";
    }
    document.querySelector("#conclusion-grid").innerHTML = `<p>${escapeHtml(error.message)}</p>`;
    console.error(error);
  }
}

document.querySelectorAll(".nav-item").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
document.querySelector("#reset-view").addEventListener("click", () => geoLayer && map.fitBounds(geoLayer.getBounds().pad(.05)));
["input-water-limit", "input-water-supplied", "input-water-used"].forEach((id) => document.querySelector(`#${id}`).addEventListener("input", updateWaterBalance));
document.querySelector("#balance-reset").addEventListener("click", setBalanceInputs);
document.querySelector("#start-split").addEventListener("click", startSplitMode);
document.querySelector("#toolbar-start-split").addEventListener("click", startSplitMode);
document.querySelector("#cancel-split").addEventListener("click", () => cancelSplit());
document.querySelector("#export-split").addEventListener("click", exportSplitGeoJSON);
document.querySelector("#manual-crop-select").addEventListener("change", assignCropToSelectedField);
document.querySelector("#recommend-crops").addEventListener("click", applyCropRecommendations);
document.querySelector("#recommend-crop-filter").addEventListener("change", (event) => {
  if (recommendationsActive) clearSystemRecommendations();
  updateRecommendationControl();
  const group = event.target.value;
  document.querySelector("#map-hint").textContent = group
    ? `${CROP_LABELS[group]} tanlandi. Tavsiya bosilganda faqat eng mos ${CROP_LABELS[group].toLocaleLowerCase()} dalalari belgilanadi, qolganlari bo‘sh qoladi.`
    : "Barcha ekinlar tanlandi. Tavsiya bosilganda 6 ekin optimal joylashtiriladi.";
});
document.querySelector("#quick-field-find").addEventListener("click", findFieldFromToolbar);
document.querySelector("#quick-field-search").addEventListener("keydown", (event) => {
  if (event.key === "Enter") findFieldFromToolbar();
});
document.querySelector("#download-report").addEventListener("click", () => window.print());
document.querySelector("#analysis-year").addEventListener("change", ({ target }) => {
  setAnalysisYear(Number(target.value));
  const pageUrl = new URL(window.location.href);
  pageUrl.searchParams.set("year", String(analysisYear));
  window.history.replaceState(null, "", pageUrl);
});

loadManualCropAssignments();
const pageParams = new URLSearchParams(window.location.search);
setAnalysisYear(Number(pageParams.get("year")));
showView(pageParams.get("view"));
updateRecommendationControl();
loadSummary();
loadDistrictAnalytics();
loadDashboardEtSummary();
loadWeather();
OFFICIAL_LIMIT_URLS.forEach((url, year) => loadOfficialLimit(year));

