import { WOMAN_FIELDS } from "./data.js";

/**
 * Interactive 2D Full-Body Woman Measurement Chart (Neck to Leg).
 * Uses the Woman silhouette from measurement-chart.png with 12 clickable body points,
 * live baby-pink measuring tape (0–100 in), and cloth color preview.
 */
export class WomanBodyChart2D {
  constructor(stageEl, options = {}) {
    this.stageEl = stageEl;
    this.onSelectKey = options.onSelectKey || (() => {});

    this.activeKey = "chest";
    this.colorHex = "#F4B8D0";
    this.measurements = {};
    WOMAN_FIELDS.forEach((f) => {
      this.measurements[f.key] = f.defaultVal;
    });

    this.svgEl = stageEl.querySelector("#woman-svg-overlay");
    this.render();
  }

  setActiveKey(key) {
    this.activeKey = key;
    this.render();
  }

  setMeasurements(measurements, activeKey) {
    this.measurements = { ...measurements };
    if (activeKey) this.activeKey = activeKey;
    this.render();
  }

  setFabricColor(hex) {
    this.colorHex = hex;
    this.render();
  }

  render() {
    // Dress tint silhouette overlay matching Woman body (x center ~24.5)
    const cx = 24.5;
    const hemFrac = Math.min(1, Math.max(0.28, Number(this.measurements.dressLen || 42) / 68));
    const hemY = 22 + hemFrac * 62;
    const dressPath = `
      M ${cx - 3.0} 20.5
      L ${cx - 8.2} 24.0
      L ${cx - 7.5} 31.5
      L ${cx - 6.0} 41.2
      L ${cx - 9.5} ${hemY}
      L ${cx + 9.5} ${hemY}
      L ${cx + 6.0} 41.2
      L ${cx + 7.5} 31.5
      L ${cx + 8.2} 24.0
      L ${cx + 3.0} 20.5
      Q ${cx} 22.8 ${cx - 3.0} 20.5 Z
    `;

    let linesHtml = "";
    WOMAN_FIELDS.forEach((f) => {
      const isActive = f.key === this.activeKey;
      const val = Number(this.measurements[f.key] || f.defaultVal).toFixed(1);

      let guideEl = "";
      let tapeEl = "";

      if (f.type === "h") {
        guideEl = `<line x1="${f.x1}" y1="${f.y}" x2="${f.x2}" y2="${f.y}" class="chart-guide ${isActive ? "active" : ""}" />`;
        if (isActive) {
          tapeEl = `
            <g class="baby-pink-tape">
              <line x1="${f.x1 - 0.8}" y1="${f.y}" x2="${f.x2 + 0.8}" y2="${f.y}" stroke="rgba(45,41,38,0.18)" stroke-width="2.1" transform="translate(0.3,0.4)" />
              <line x1="${f.x1 - 0.8}" y1="${f.y}" x2="${f.x2 + 0.8}" y2="${f.y}" stroke="#F49EC4" stroke-width="1.9" />
              <line x1="${f.x1 - 0.8}" y1="${f.y}" x2="${f.x2 + 0.8}" y2="${f.y}" stroke="#FFFDFB" stroke-width="1.0" stroke-dasharray="0.45 0.75" />
            </g>
          `;
        }
      } else if (f.type === "v") {
        guideEl = `<line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" class="chart-guide ${isActive ? "active" : ""}" />`;
        if (isActive) {
          tapeEl = `
            <g class="baby-pink-tape">
              <line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" stroke="rgba(45,41,38,0.18)" stroke-width="2.1" transform="translate(0.3,0.4)" />
              <line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" stroke="#F49EC4" stroke-width="1.9" />
              <line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" stroke="#FFFDFB" stroke-width="1.0" stroke-dasharray="0.45 0.75" />
            </g>
          `;
        }
      } else if (f.type === "path") {
        guideEl = `<path d="${f.path}" fill="none" class="chart-guide ${isActive ? "active" : ""}" />`;
        if (isActive) {
          tapeEl = `
            <g class="baby-pink-tape">
              <path d="${f.path}" fill="none" stroke="rgba(45,41,38,0.18)" stroke-width="2.1" transform="translate(0.3,0.4)" />
              <path d="${f.path}" fill="none" stroke="#F49EC4" stroke-width="1.9" />
              <path d="${f.path}" fill="none" stroke="#FFFDFB" stroke-width="1.0" stroke-dasharray="0.45 0.75" />
            </g>
          `;
        }
      }

      linesHtml += `
        <g class="body-hotspot" data-key="${f.key}" style="cursor:pointer;">
          ${guideEl}
          ${tapeEl}
          <circle cx="${f.lx}" cy="${f.ly}" r="${isActive ? 2.15 : 1.55}" fill="${isActive ? "#D95D91" : "#FFFFFF"}" stroke="#D95D91" stroke-width="0.42" />
          <text x="${f.lx}" y="${f.ly + 0.58}" text-anchor="middle" font-size="1.55" font-weight="700" fill="${isActive ? "#FFFFFF" : "#2D2926"}">${f.num}</text>
          ${
            isActive
              ? `<g transform="translate(${Math.min(28, Math.max(2, f.lx - 6.5))}, ${Math.max(4, f.ly - 4.9)})">
                   <rect width="14.5" height="3.4" rx="1.2" fill="#2D2926" />
                   <text x="7.25" y="2.25" text-anchor="middle" font-size="1.55" font-weight="700" fill="#FFFDFB">${f.bn}: ${val}"</text>
                 </g>`
              : ""
          }
        </g>
      `;
    });

    this.svgEl.innerHTML = `
      <path d="${dressPath}" fill="${this.colorHex}" fill-opacity="0.24" stroke="${this.colorHex}" stroke-width="0.45" stroke-dasharray="1.1 0.8" />
      ${linesHtml}
    `;

    this.svgEl.querySelectorAll(".body-hotspot").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        this.onSelectKey(el.dataset.key);
      });
    });
  }
}
