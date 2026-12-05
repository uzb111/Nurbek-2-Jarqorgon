(() => {
  "use strict";

  const months = ["Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr"];
  const monthShort = ["Apr", "May", "Iyun", "Iyul", "Avg", "Sen"];
  const locale = "uz-Latn-UZ";
  const precise = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const millions = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const states = new WeakMap();

  const water = {
    title: "Oylik suv limiti va AETI",
    type: "water",
    labels: ["Rasmiy suv limiti", "WaPOR AETI"],
    units: "mln m³",
    exactUnits: "m³",
    divisor: 1_000_000,
  };
  const weather = {
    title: "Mavsumiy yog‘in va etalon evapotranspiratsiya",
    type: "weather",
    labels: ["Yog‘in", "Etalon evapotranspiratsiya (ET₀)"],
    units: "mm",
    exactUnits: "mm",
    divisor: 1,
  };

  function observation(value) {
    return Number.isFinite(value) && value >= 0 ? value : null;
  }

  function axisStep(rows, divisor) {
    const max = Math.max(0, ...rows.flatMap((row) => row.map((value) => (value ?? 0) / divisor)));
    if (max === 0) return 1;
    const magnitude = 10 ** Math.floor(Math.log10(max / 4));
    return [1, 2, 2.5, 5, 10].find((step) => step * magnitude >= max / 4) * magnitude;
  }

  function exactValue(value, config) {
    if (value === null) return "Ma’lumot yo‘q";
    const format = config.type === "water" ? whole : precise;
    return `${format.format(value)} ${config.exactUnits}`;
  }

  function displayValue(value, config) {
    if (value === null) return "Ma’lumot yo‘q";
    const format = config.type === "water" ? millions : precise;
    return `${format.format(value / config.divisor)} ${config.units}`;
  }

  function plotBar(value, config, axisMax) {
    const height = value === null ? 0 : (value / config.divisor) / axisMax * 100;
    const status = value === null ? " is-missing" : value === 0 ? " is-zero" : "";
    return `<span class="agro-trend__bar${status}" style="--bar-height: ${height}%"></span>`;
  }

  function monthDetail(index, row, config) {
    return `<strong class="agro-trend__detail-month">${months[index]}</strong>
      <span class="agro-trend__detail-value"><i aria-hidden="true"></i><span>${config.labels[0]}<b>${displayValue(row[0], config)}</b></span></span>
      <span class="agro-trend__detail-value"><i aria-hidden="true"></i><span>${config.labels[1]}<b>${displayValue(row[1], config)}</b></span></span>`;
  }

  function table(rows, config, year, expanded) {
    return `<details class="agro-trend__table"${expanded ? " open" : ""}>
      <summary>Oylik qiymatlar jadvali</summary>
      <table>
        <caption>${year} · ${config.title}</caption>
        <thead><tr><th scope="col">Oy</th>${config.labels.map((label) => `<th scope="col">${label} (${config.exactUnits})</th>`).join("")}</tr></thead>
        <tbody>${rows.map((row, index) => `<tr><th scope="row">${months[index]}</th>${row.map((value) => `<td>${exactValue(value, config)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </details>`;
  }

  function renderChart(hostId, config, year, rows, sources, note) {
    const host = document.getElementById(hostId);
    if (!host) return;
    const previous = states.get(host);
    if (previous?.year === year && previous.root === host.firstElementChild && sources.every((source, i) => source === previous.sources[i])) return;

    const firstAvailable = rows.findIndex((row) => row.some((value) => value !== null));
    if (firstAvailable === -1) {
      host.innerHTML = '<p class="agro-trend__empty">Bu mavsum bo‘yicha ma’lumot hozircha mavjud emas.</p>';
      states.set(host, { root: host.firstElementChild, year, sources, selected: previous?.selected });
      return;
    }

    const selected = previous?.selected ?? firstAvailable;
    const step = axisStep(rows, config.divisor);
    const ticks = [4, 3, 2, 1, 0];
    const expanded = previous?.root?.querySelector(".agro-trend__table")?.open;
    host.innerHTML = `<section class="agro-trend agro-trend--${config.type}" aria-label="${config.title}, ${year}">
      <div class="agro-trend__legend">
        <span><i aria-hidden="true"></i>${config.labels[0]}</span><span><i aria-hidden="true"></i>${config.labels[1]}</span><span class="agro-trend__unit">${config.units}</span>
      </div>
      <div class="agro-trend__plot">
        <div class="agro-trend__axis" aria-hidden="true">
          ${ticks.map((tick) => `<span style="--tick: ${tick * 25}%">${precise.format(tick * step)}</span>`).join("")}
        </div>
        <div class="agro-trend__graph" role="group" aria-label="Oy bo‘yicha qiymatlarni ko‘rish, ${config.units}">
          <div class="agro-trend__grid" aria-hidden="true">${ticks.map((tick) => `<span style="--tick: ${tick * 25}%"></span>`).join("")}</div>
          ${rows.map((row, index) => `<button class="agro-trend__month" type="button" data-trend-month="${index}" aria-pressed="${index === selected}" aria-label="${months[index]} · ${config.labels[0]}: ${exactValue(row[0], config)} · ${config.labels[1]}: ${exactValue(row[1], config)}">
            <span class="agro-trend__bars" aria-hidden="true">${row.map((value) => plotBar(value, config, step * 4)).join("")}</span>
            <span class="agro-trend__month-name" aria-hidden="true">${monthShort[index]}</span>
          </button>`).join("")}
        </div>
      </div>
      <div class="agro-trend__detail" aria-live="polite" aria-atomic="true">${monthDetail(selected, rows[selected], config)}</div>
      ${note ? `<p class="agro-trend__note">${note}</p>` : ""}
      ${table(rows, config, year, expanded)}
    </section>`;

    const root = host.firstElementChild;
    const graph = root.querySelector(".agro-trend__graph");
    const detail = root.querySelector(".agro-trend__detail");
    const state = { root, year, sources, selected };
    graph.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-trend-month]");
      if (!button) return;
      const index = Number(button.dataset.trendMonth);
      if (index === state.selected) return;
      graph.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      state.selected = index;
      detail.innerHTML = monthDetail(index, rows[index], config);
    });
    states.set(host, state);
  }

  function render({ year, officialLimit, aeti }) {
    year = Number(year);
    if (!Number.isInteger(year)) return;

    const limits = new Map(officialLimit?.monthly_limits?.map(({ month, limit_m3 }) => [month, observation(limit_m3)]));
    const waterRows = months.map((month, index) => [
      limits.get(month) ?? null,
      observation(aeti?.months?.[`${year}-0${index + 4}`]?.volume_m3),
    ]);
    const seasonalLimit = observation(officialLimit?.total_limit_m3);
    let limitNote = "Rasmiy limit tuman iste’molchilarini, AETI dala konturlari qamrovini ifodalaydi.";
    if (seasonalLimit !== null && waterRows.every(([limit]) => limit !== null)) {
      const monthlySum = waterRows.reduce((sum, [limit]) => sum + limit, 0);
      limitNote += ` Qarordagi mavsumiy jami ${displayValue(seasonalLimit, water)}, jadvaldagi oylar yig‘indisi ${displayValue(monthlySum, water)}.`;
    }
    renderChart("premium-water-chart", water, year, waterRows, [officialLimit, aeti], limitNote);

    const model = aeti?.weather?.[year];
    const weatherRows = months.map((_, index) => {
      const month = model?.monthly?.[index + 4];
      return [observation(month?.rain_mm), observation(month?.et0_mm)];
    });
    const weatherNote = 'Open-Meteo ERA5 · Jarqo‘rg‘ondagi bitta model nuqtasi. ET₀ iqlim sharoitidagi etalon evapotranspiratsiyani ifodalaydi. <a href="https://open-meteo.com/en/docs/historical-weather-api">Manba</a>';
    renderChart("season-weather-chart", weather, year, weatherRows, [model], weatherNote);
  }

  window.AgroWaterTrends = { render };
})();
