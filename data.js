export const WHATSAPP_NUMBER = "8801841248004";
export const WHATSAPP_DISPLAY = "01841248004";
export const TAPE_MAX_INCHES = 100;

export const DRESS_TYPES = [
  { id: "kurti", label: "কুর্তি / টপস", sub: "Kurti" },
  { id: "threepiece", label: "থ্রি-পিস / কামিজ", sub: "Salwar Kameez" },
  { id: "blouse", label: "ব্লাউজ ও পেটিকোট", sub: "Blouse" },
  { id: "gown", label: "গাউন / আবায়া", sub: "Long Gown" },
  { id: "coord", label: "কো-অর্ড সেট", sub: "Co-ord Set" },
  { id: "lehenga", label: "লেহেঙ্গা / আনারকলি", sub: "Anarkali" },
  { id: "trouser", label: "প্লাজো / সালোয়ার", sub: "Pant / Salwar" }
];

export const CLOTH_SWATCHES = [
  { name: "বেবি পিঙ্ক", hex: "#F4B8D0" },
  { name: "সফট ক্রিম", hex: "#FAF3E8" },
  { name: "টেরাকোটা রোজ", hex: "#D96B43" },
  { name: "পাউডার ব্লু", hex: "#A8C5DA" },
  { name: "মিন্ট সেজ", hex: "#9EC1A3" },
  { name: "রোজ মভ", hex: "#C9829B" },
  { name: "নেভি ব্লু", hex: "#263B59" },
  { name: "চারকোল", hex: "#2D2926" }
];

export const WOMAN_PRESETS = [
  {
    name: "S (৩৬)",
    values: { neck: 14, shoulder: 14, chest: 36, sleeve: 17, wrist: 9, waist: 30, hip: 38, thigh: 21, knee: 15, ankle: 11, dressLen: 40, legLen: 38 }
  },
  {
    name: "M (৩৮)",
    values: { neck: 14.5, shoulder: 14.5, chest: 38, sleeve: 17.5, wrist: 9.5, waist: 32, hip: 40, thigh: 22.5, knee: 15.5, ankle: 11.5, dressLen: 42, legLen: 39 }
  },
  {
    name: "L (৪০)",
    values: { neck: 15, shoulder: 15, chest: 40, sleeve: 18, wrist: 10, waist: 34, hip: 42, thigh: 24, knee: 16.5, ankle: 12, dressLen: 43, legLen: 40 }
  },
  {
    name: "XL (৪২)",
    values: { neck: 15.5, shoulder: 15.5, chest: 42, sleeve: 18.5, wrist: 10.5, waist: 36, hip: 44, thigh: 25.5, knee: 17.5, ankle: 12.5, dressLen: 44, legLen: 41 }
  },
  {
    name: "XXL (৪৪)",
    values: { neck: 16, shoulder: 16, chest: 44, sleeve: 19, wrist: 11, waist: 39, hip: 46, thigh: 27, knee: 18.5, ankle: 13, dressLen: 45, legLen: 42 }
  }
];

// Full-body Woman measurements from Neck (top) to Leg/Ankle (bottom), aligned to left Woman figure in measurement-chart.png
// Woman silhouette sits inside left half (roughly x: 10..45, y: 5..96)
export const WOMAN_FIELDS = [
  { key: "neck", num: 1, bn: "গলা", en: "Neck", min: 8, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 14.5, type: "h", x1: 21.5, x2: 27.2, y: 19.2, lx: 31.5, ly: 19.2 },
  { key: "shoulder", num: 2, bn: "কাঁধ", en: "Shoulder", min: 8, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 14.5, type: "h", x1: 15.5, x2: 33.8, y: 23.8, lx: 37, ly: 23.8 },
  { key: "chest", num: 3, bn: "বুক", en: "Bust / Chest", min: 14, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 38, type: "h", x1: 17.5, x2: 32.5, y: 31.0, lx: 36, ly: 31.0 },
  { key: "sleeve", num: 4, bn: "হাতা", en: "Sleeve", min: 4, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 17.5, type: "path", path: "M 33.8 23.8 L 38.5 36.5 L 40.8 48.8", lx: 43, ly: 37.5 },
  { key: "wrist", num: 5, bn: "হাতের মুহুরি", en: "Wrist", min: 5, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 9.5, type: "h", x1: 38.8, x2: 42.2, y: 49.0, lx: 45, ly: 49.0 },
  { key: "waist", num: 6, bn: "কোমর", en: "Waist", min: 12, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 32, type: "h", x1: 18.8, x2: 31.0, y: 41.2, lx: 13.5, ly: 41.2 },
  { key: "hip", num: 7, bn: "হিপ", en: "Hip", min: 14, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 40, type: "h", x1: 15.8, x2: 34.2, y: 48.0, lx: 11.5, ly: 48.0 },
  { key: "thigh", num: 8, bn: "থাই / উরু", en: "Thigh", min: 10, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 22.5, type: "h", x1: 16.5, x2: 24.4, y: 58.0, lx: 12.2, ly: 58.0 },
  { key: "knee", num: 9, bn: "হাঁটু", en: "Knee", min: 8, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 15.5, type: "h", x1: 17.6, x2: 23.6, y: 71.0, lx: 13.2, ly: 71.0 },
  { key: "ankle", num: 10, bn: "পায়ের মুহুরি", en: "Ankle", min: 6, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 11.5, type: "h", x1: 18.8, x2: 23.0, y: 90.0, lx: 13.8, ly: 90.0 },
  { key: "dressLen", num: 11, bn: "জামার লম্বা", en: "Dress Length", min: 12, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 42, type: "v", x1: 25.0, y1: 21.5, x2: 25.0, y2: 65.0, lx: 28.5, ly: 63.0 },
  { key: "legLen", num: 12, bn: "পায়ের / সালোয়ার লম্বা", en: "Leg Length", min: 14, max: TAPE_MAX_INCHES, step: 0.5, defaultVal: 39, type: "v", x1: 28.4, y1: 42.5, x2: 28.8, y2: 92.5, lx: 33.2, ly: 79.0 }
];
