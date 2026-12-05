(() => {
  const fieldDataUrl = "../mvp_data/field_wapor_aeti.json";
  const monthLabels = { "04": "Aprel", "05": "May", "06": "Iyun", "07": "Iyul", "08": "Avgust", "09": "Sentabr" };
  const millimeters = new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 1 });
  const scaleMaximum = 220;
  let dataRequest;
  let selection = 0;

  function loadFieldData() {
    if (!dataRequest) {
      dataRequest = fetch(fieldDataUrl)
        .then((response) => {
          if (!response.ok) throw new Error(`WaPOR AETI: HTTP ${response.status}`);
          return response.json();
        })
        .catch((error) => {
          dataRequest = undefined;
          throw error;
        });
    }
    return dataRequest;
  }

  function renderBars(figure, rows) {
    const maximum = Math.max(scaleMaximum, ...rows.map((row) => row.depth ?? 0));
    const list = document.createElement("ul");
    list.className = "field-aeti-bars";
    list.setAttribute("aria-label", "Oylik WaPOR AETI, millimetrda");

    for (const { label, depth } of rows) {
      const month = document.createElement("li");
      const value = document.createElement("strong");
      value.textContent = depth === null ? "—" : millimeters.format(depth);
      const track = document.createElement("span");
      track.className = "field-aeti-track";
      track.setAttribute("aria-hidden", "true");
      if (depth !== null) {
        const bar = document.createElement("i");
        bar.style.height = `${depth / maximum * 100}%`;
        track.append(bar);
      }
      const caption = document.createElement("span");
      caption.textContent = label;
      month.append(value, track, caption);
      list.append(month);
    }
    figure.replaceChildren(list);
  }

  function syncSeasonControl(panel, formula, year) {
    const overviewSeason = document.querySelector("#analysis-year");
    if (!overviewSeason) return;
    let select = panel.querySelector(".field-aeti-season select");
    if (!select) {
      const label = document.createElement("label");
      label.className = "field-aeti-season";
      select = overviewSeason.cloneNode(true);
      select.removeAttribute("id");
      select.addEventListener("change", () => {
        overviewSeason.value = select.value;
        overviewSeason.dispatchEvent(new Event("change", { bubbles: true }));
      });
      label.append("AETI yili", select);
      formula.before(label);
    }
    select.value = String(year);
  }

  async function render(fieldId, year) {
    if (!fieldId) return;
    const panel = document.querySelector(".field-analysis");
    if (!panel) return;
    const request = ++selection;
    const headline = panel.querySelector("#field-et-heading");
    const total = panel.querySelector("#field-seven-day-water");
    const unit = total.nextElementSibling;
    const formula = panel.querySelector("#field-weather-formula");
    const caption = panel.querySelector("#field-conclusion");
    syncSeasonControl(panel, formula, year);
    let figure = panel.querySelector(".field-aeti-series");
    if (!figure) {
      figure = document.createElement("div");
      figure.className = "field-aeti-series";
      formula.after(figure);
    }

    headline.textContent = "WaPOR AETI · dala konturi";
    total.textContent = "—";
    unit.textContent = "mm";
    formula.textContent = `${year}-yil · aprel–sentabr`;
    caption.textContent = "WaPOR ma’lumoti yuklanmoqda…";
    figure.replaceChildren();
    panel.setAttribute("aria-busy", "true");

    try {
      const data = await loadFieldData();
      if (request !== selection || !panel.isConnected) return;
      const field = data.fields[fieldId];
      const rows = data.months.flatMap((key, index) => {
        if (!key.startsWith(`${year}-`)) return [];
        const depth = field?.mm[index];
        const coverage = field?.coverage_pct?.[index] ?? 100;
        return [{ label: monthLabels[key.slice(-2)], depth: Number.isFinite(depth) && coverage >= 70 ? depth : null }];
      });

      if (!rows.some(({ depth }) => depth !== null)) {
        caption.textContent = "Ushbu kontur bo‘yicha tanlangan yil uchun WaPOR AETI mavjud emas.";
        return;
      }
      if (rows.length === 6 && rows.every(({ depth }) => depth !== null)) {
        total.textContent = millimeters.format(rows.reduce((sum, { depth }) => sum + depth, 0));
      }
      renderBars(figure, rows);
      const coverageNote = rows.some(({ depth }) => depth === null)
        ? " Qamrovi 70% dan past yoki ma’lumoti yo‘q oylar bo‘sh qoldirildi." : "";
      caption.textContent = `~${data.nominal_resolution_m} m WaPOR pikselining dala bilan kesishgan qismi bo‘yicha model bahosi. Qo‘shni dalalar bir xil pikselga tushishi mumkin.${coverageNote}`;
    } catch {
      if (request === selection && panel.isConnected) {
        caption.textContent = "Dala bo‘yicha WaPOR fayli yuklanmadi. Mavsum ma’lumotlari Umumiy tahlilda mavjud.";
      }
    } finally {
      if (request === selection && panel.isConnected) panel.removeAttribute("aria-busy");
    }
  }

  window.AgroFieldAeti = { render };
})();
