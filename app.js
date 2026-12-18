import { DRESS_TYPES, CLOTH_SWATCHES, WOMAN_PRESETS, WOMAN_FIELDS } from "./data.js";
import { WomanBodyChart2D } from "./body2d.js";
import { ItalianAmbientAudio } from "./italianAudio.js";
import { exportMeasurementCardPNG, buildWhatsAppSummary } from "./cardExport.js";

function toBanglaDigits(input) {
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

const state = {
  unit: "in",
  activeKey: "chest",
  dressStyle: DRESS_TYPES[0].label,
  fabricType: "খাঁটি সুতি (Soft Cotton)",
  colorName: CLOTH_SWATCHES[0].name,
  colorHex: CLOTH_SWATCHES[0].hex,
  measurements: {},
  dressImageUrl: "",
  clothImageUrl: "",
  customerName: "",
  customerPhone: "",
  tailorNote: ""
};

WOMAN_FIELDS.forEach((f) => {
  state.measurements[f.key] = f.defaultVal;
});

const dressListEl = document.getElementById("dress-list");
const presetRowEl = document.getElementById("preset-row");
const measureGridEl = document.getElementById("measurement-grid");
const swatchRowEl = document.getElementById("swatch-row");
const customColorEl = document.getElementById("custom-color-input");
const colorLabelEl = document.getElementById("selected-color-label");
const fabricTypeEl = document.getElementById("fabric-type");
const hudActiveEl = document.getElementById("hud-active-text");
const feedbackEl = document.getElementById("action-feedback");

// 2D Full-Body Woman Chart
const bodyChart = new WomanBodyChart2D(document.getElementById("woman-stage"), {
  onSelectKey: (key) => {
    state.activeKey = key;
    renderMeasurements();
    updateHud();
    bodyChart.setActiveKey(key);
  }
});

// Classic Italian Ambient Music
const italianAudio = new ItalianAmbientAudio();
const musicBtn = document.getElementById("btn-music-toggle");
const musicLabel = document.getElementById("music-label");

musicBtn.addEventListener("click", async () => {
  const playing = await italianAudio.toggle();
  musicBtn.classList.toggle("playing", playing);
  musicBtn.setAttribute("aria-pressed", String(playing));
  musicLabel.textContent = playing ? "ইতালিয়ান মিউজিক: চলছে" : "ইতালিয়ান মিউজিক: বন্ধ";
});

function formatVal(inches) {
  return state.unit === "in"
    ? Number(inches).toFixed(1)
    : (Number(inches) * 2.54).toFixed(1);
}

function toInches(val) {
  const num = parseFloat(val);
  if (Number.isNaN(num)) return null;
  return state.unit === "in" ? num : num / 2.54;
}

function updateHud() {
  const f = WOMAN_FIELDS.find((x) => x.key === state.activeKey) || WOMAN_FIELDS[2];
  const valIn = Number(state.measurements[f.key]).toFixed(1);
  const valCm = (Number(state.measurements[f.key]) * 2.54).toFixed(1);
  hudActiveEl.textContent =
    state.unit === "in"
      ? `${toBanglaDigits(f.num)}. ${f.bn}: ${toBanglaDigits(valIn)} ইঞ্চি`
      : `${toBanglaDigits(f.num)}. ${f.bn}: ${toBanglaDigits(valCm)} সেমি`;
}

function renderDressTypes() {
  dressListEl.innerHTML = "";
  DRESS_TYPES.forEach((d) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cloth-btn dress-pill ${state.dressStyle === d.label ? "active" : ""}`;
    btn.textContent = d.label;
    btn.addEventListener("click", () => {
      state.dressStyle = d.label;
      renderDressTypes();
      renderTicket();
    });
    dressListEl.appendChild(btn);
  });
}

function renderPresets() {
  presetRowEl.innerHTML = "";
  WOMAN_PRESETS.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cloth-btn btn-xs preset-btn";
    btn.textContent = p.name;
    btn.addEventListener("click", () => {
      presetRowEl.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      Object.assign(state.measurements, p.values);
      renderMeasurements();
      syncAll();
    });
    presetRowEl.appendChild(btn);
  });
}

function renderMeasurements() {
  measureGridEl.innerHTML = "";

  WOMAN_FIELDS.forEach((f) => {
    const isActive = f.key === state.activeKey;
    const valIn = state.measurements[f.key];
    const minDisp = state.unit === "in" ? f.min : +(f.min * 2.54).toFixed(1);
    const maxDisp = state.unit === "in" ? f.max : +(f.max * 2.54).toFixed(1);
    const stepDisp = state.unit === "in" ? f.step : 1;

    const item = document.createElement("div");
    item.className = `measure-item ${isActive ? "active" : ""}`;
    item.innerHTML = `
      <div class="measure-top">
        <div class="measure-title">
          <span class="m-num">${toBanglaDigits(f.num)}</span>
          <strong>${f.bn}</strong>
        </div>
        <div class="measure-input-wrap">
          <input type="number" class="measure-num" min="${minDisp}" max="${maxDisp}" step="${stepDisp}" value="${formatVal(valIn)}" aria-label="${f.bn}" />
          <span class="unit-tag">${state.unit === "in" ? "ইঞ্চি" : "সেমি"}</span>
        </div>
      </div>
      <input type="range" class="measure-slider" min="${minDisp}" max="${maxDisp}" step="${stepDisp}" value="${formatVal(valIn)}" aria-label="${f.bn} স্লাইডার" />
    `;

    const numInput = item.querySelector(".measure-num");
    const slider = item.querySelector(".measure-slider");

    const activate = () => {
      if (state.activeKey !== f.key) {
        state.activeKey = f.key;
        measureGridEl.querySelectorAll(".measure-item").forEach((el) => el.classList.remove("active"));
        item.classList.add("active");
        bodyChart.setActiveKey(f.key);
        updateHud();
      }
    };

    item.addEventListener("click", activate);

    const updateVal = (newIn) => {
      const clamped = Math.min(f.max, Math.max(f.min, Math.round(newIn * 2) / 2));
      state.measurements[f.key] = clamped;
      numInput.value = formatVal(clamped);
      slider.value = formatVal(clamped);
      activate();
      bodyChart.setMeasurements(state.measurements, f.key);
      updateHud();
      renderTicket();
    };

    slider.addEventListener("input", (e) => {
      const inches = toInches(e.target.value);
      if (inches !== null) updateVal(inches);
    });

    numInput.addEventListener("change", (e) => {
      const inches = toInches(e.target.value);
      if (inches !== null) updateVal(inches);
    });

    measureGridEl.appendChild(item);
  });
}

function renderSwatches() {
  swatchRowEl.innerHTML = "";
  CLOTH_SWATCHES.forEach((sw) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = `swatch-chip ${sw.hex.toLowerCase() === state.colorHex.toLowerCase() ? "active" : ""}`;
    chip.style.backgroundColor = sw.hex;
    chip.title = sw.name;
    chip.addEventListener("click", () => {
      state.colorHex = sw.hex;
      state.colorName = sw.name;
      customColorEl.value = sw.hex;
      colorLabelEl.textContent = `${sw.name} (${sw.hex})`;
      renderSwatches();
      bodyChart.setFabricColor(state.colorHex);
      renderTicket();
    });
    swatchRowEl.appendChild(chip);
  });
}

function renderTicket() {
  document.getElementById("ticket-style").textContent = state.dressStyle;
  document.getElementById("ticket-fabric").textContent = state.fabricType;
  document.getElementById("ticket-swatch-dot").style.background = state.colorHex;
  document.getElementById("ticket-color-name").textContent = state.colorName;

  const grid = document.getElementById("ticket-measurements");
  grid.innerHTML = WOMAN_FIELDS.map((f) => {
    const valIn = Number(state.measurements[f.key]).toFixed(1);
    return `
      <div class="ticket-m-cell">
        <span>${toBanglaDigits(f.num)}. ${f.bn}</span>
        <strong>${toBanglaDigits(valIn)} ইঞ্চি</strong>
      </div>
    `;
  }).join("");

  const photosWrap = document.getElementById("ticket-photos");
  const dressWrap = document.getElementById("ticket-dress-wrap");
  const clothWrap = document.getElementById("ticket-cloth-wrap");

  if (state.dressImageUrl || state.clothImageUrl) photosWrap.classList.remove("hidden");
  else photosWrap.classList.add("hidden");

  if (state.dressImageUrl) {
    dressWrap.classList.remove("hidden");
    document.getElementById("ticket-dress-img").src = state.dressImageUrl;
  } else {
    dressWrap.classList.add("hidden");
  }

  if (state.clothImageUrl) {
    clothWrap.classList.remove("hidden");
    document.getElementById("ticket-cloth-img").src = state.clothImageUrl;
  } else {
    clothWrap.classList.add("hidden");
  }

  document.getElementById("wa-preview-pre").textContent = buildWhatsAppSummary(state).text;
}

function syncAll() {
  bodyChart.setMeasurements(state.measurements, state.activeKey);
  bodyChart.setFabricColor(state.colorHex);
  updateHud();
  renderTicket();
}

// Unit toggle
document.querySelectorAll(".unit-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.unit = btn.dataset.unit;
    document.querySelectorAll(".unit-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderMeasurements();
    updateHud();
  });
});

fabricTypeEl.addEventListener("change", (e) => {
  state.fabricType = e.target.value;
  renderTicket();
});

customColorEl.addEventListener("input", (e) => {
  state.colorHex = e.target.value.toUpperCase();
  state.colorName = "পছন্দের রঙ";
  colorLabelEl.textContent = `পছন্দের রঙ (${state.colorHex})`;
  renderSwatches();
  bodyChart.setFabricColor(state.colorHex);
  renderTicket();
});

function bindUpload(inputId, emptyId, previewId, imgId, removeId, key) {
  const input = document.getElementById(inputId);
  const empty = document.getElementById(emptyId);
  const preview = document.getElementById(previewId);
  const img = document.getElementById(imgId);
  const removeBtn = document.getElementById(removeId);

  input.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state[key] = reader.result;
      img.src = reader.result;
      empty.classList.add("hidden");
      preview.classList.remove("hidden");
      renderTicket();
    };
    reader.readAsDataURL(file);
  });

  removeBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    state[key] = "";
    input.value = "";
    img.src = "";
    preview.classList.add("hidden");
    empty.classList.remove("hidden");
    renderTicket();
  });
}

bindUpload("dress-image-input", "dress-upload-empty", "dress-upload-preview", "dress-preview-img", "remove-dress-img", "dressImageUrl");
bindUpload("cloth-image-input", "cloth-upload-empty", "cloth-upload-preview", "cloth-preview-img", "remove-cloth-img", "clothImageUrl");

document.getElementById("customer-name").addEventListener("input", (e) => {
  state.customerName = e.target.value;
  renderTicket();
});
document.getElementById("customer-phone").addEventListener("input", (e) => {
  state.customerPhone = e.target.value;
  renderTicket();
});
document.getElementById("tailor-note").addEventListener("input", (e) => {
  state.tailorNote = e.target.value;
  renderTicket();
});

document.getElementById("btn-download-card").addEventListener("click", async () => {
  await exportMeasurementCardPNG(state);
  feedbackEl.textContent = "২ডি মাপের শিট PNG ডাউনলোড হয়েছে!";
});

document.getElementById("btn-send-whatsapp").addEventListener("click", () => {
  const { url } = buildWhatsAppSummary(state);
  window.open(url, "_blank", "noopener,noreferrer");
  feedbackEl.textContent = "WhatsApp (01841248004) খোলা হয়েছে।";
});

document.getElementById("btn-copy-summary").addEventListener("click", async () => {
  const { text } = buildWhatsAppSummary(state);
  try {
    await navigator.clipboard.writeText(text);
    feedbackEl.textContent = "বাংলা ইনভয়েস কপি হয়েছে!";
  } catch {
    feedbackEl.textContent = "WhatsApp বাটন থেকে পাঠাতে পারবেন।";
  }
});

renderDressTypes();
renderPresets();
renderMeasurements();
renderSwatches();
syncAll();
