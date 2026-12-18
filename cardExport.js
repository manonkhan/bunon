import { WHATSAPP_NUMBER, WHATSAPP_DISPLAY, WOMAN_FIELDS } from "./data.js";

function toBanglaDigits(input) {
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawImageCover(ctx, img, x, y, w, h, r = 12) {
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

/**
 * Generates a clean 2D Bangla Measuring Sheet PNG (all 12 Woman Neck-to-Leg measurements).
 */
export async function exportMeasurementCardPNG(state) {
  const hasPhotos = Boolean(state.dressImageUrl || state.clothImageUrl);
  const width = 1200;
  const height = hasPhotos ? 1760 : 1420;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  // Baby pink & cream canvas
  ctx.fillStyle = "#FDF5F9";
  ctx.fillRect(0, 0, width, height);

  roundRect(ctx, 40, 40, width - 80, height - 80, 26);
  ctx.fillStyle = "#FFFDFB";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#E9A9C5";
  ctx.stroke();

  // Header band
  roundRect(ctx, 70, 70, width - 140, 140, 20);
  ctx.fillStyle = "#F4B8D0";
  ctx.fill();

  ctx.fillStyle = "#2D2926";
  ctx.font = "bold 40px sans-serif";
  ctx.fillText("বুনন ফ্যাশন — ২ডি মাপের শিট", 104, 130);

  ctx.font = "600 21px sans-serif";
  ctx.fillStyle = "#4B3B42";
  ctx.fillText("আপনার লাইফস্টাইল মাপুন • ওমেন্স কাস্টম টেইলরিং • কিশোরগঞ্জ", 104, 174);

  // Meta
  const metaY = 246;
  ctx.fillStyle = "#6E5D64";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText("পোশাকের ধরন", 84, metaY);
  ctx.fillText("কাপড়", 480, metaY);
  ctx.fillText("পছন্দের রঙ", 820, metaY);

  ctx.fillStyle = "#2D2926";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(state.dressStyle, 84, metaY + 34);
  ctx.fillText(state.fabricType, 480, metaY + 34);

  ctx.beginPath();
  ctx.arc(834, metaY + 26, 13, 0, Math.PI * 2);
  ctx.fillStyle = state.colorHex;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#2D2926";
  ctx.stroke();
  ctx.fillStyle = "#2D2926";
  ctx.fillText(`${state.colorName} (${state.colorHex})`, 858, metaY + 34);

  // Divider
  ctx.strokeStyle = "#F0D4E2";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(84, 318);
  ctx.lineTo(width - 84, 318);
  ctx.stroke();

  ctx.fillStyle = "#B83B72";
  ctx.font = "bold 23px sans-serif";
  ctx.fillText("গলা থেকে পা পর্যন্ত ২ডি মাপের ছক (০–১০০ ইঞ্চি বেবি পিঙ্ক ফিতা)", 84, 360);

  // 12 Measurements in clean 2-column 2D table (6 rows)
  const colW = 496;
  const rowH = 74;
  WOMAN_FIELDS.forEach((f, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 84 + col * (colW + 40);
    const y = 384 + row * (rowH + 12);

    roundRect(ctx, x, y, colW, rowH, 14);
    ctx.fillStyle = "#FDF7FA";
    ctx.fill();
    ctx.strokeStyle = "#F0D4E2";
    ctx.lineWidth = 2;
    ctx.stroke();

    const valIn = Number(state.measurements[f.key]).toFixed(1);
    const valCm = (Number(state.measurements[f.key]) * 2.54).toFixed(1);

    ctx.fillStyle = "#2D2926";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(`${toBanglaDigits(f.num)}. ${f.bn}`, x + 20, y + 34);

    ctx.fillStyle = "#6E5D64";
    ctx.font = "16px sans-serif";
    ctx.fillText(f.en, x + 20, y + 58);

    ctx.textAlign = "right";
    ctx.fillStyle = "#B83B72";
    ctx.font = "bold 23px sans-serif";
    ctx.fillText(`${toBanglaDigits(valIn)} ইঞ্চি`, x + colW - 20, y + 34);
    ctx.fillStyle = "#6E5D64";
    ctx.font = "16px sans-serif";
    ctx.fillText(`${valIn}" / ${valCm} cm`, x + colW - 20, y + 58);
    ctx.textAlign = "left";
  });

  let nextY = 384 + Math.ceil(WOMAN_FIELDS.length / 2) * (rowH + 12) + 22;

  if (hasPhotos) {
    const [dressImg, clothImg] = await Promise.all([
      loadImage(state.dressImageUrl),
      loadImage(state.clothImageUrl)
    ]);

    ctx.fillStyle = "#B83B72";
    ctx.font = "bold 21px sans-serif";
    ctx.fillText("সংযুক্ত ড্রেস ও কাপড়ের ছবি", 84, nextY + 18);
    nextY += 34;

    const boxW = dressImg && clothImg ? 496 : 1032;
    const boxH = 260;

    if (dressImg) {
      drawImageCover(ctx, dressImg, 84, nextY, boxW, boxH, 16);
      ctx.strokeStyle = "#E9A9C5";
      ctx.strokeRect(84, nextY, boxW, boxH);
    }
    if (clothImg) {
      const cx = dressImg ? 84 + 496 + 40 : 84;
      drawImageCover(ctx, clothImg, cx, nextY, boxW, boxH, 16);
      ctx.strokeStyle = "#E9A9C5";
      ctx.strokeRect(cx, nextY, boxW, boxH);
    }
    nextY += boxH + 26;
  }

  // Customer Note
  roundRect(ctx, 84, nextY, width - 168, 126, 16);
  ctx.fillStyle = "#FDF7FA";
  ctx.fill();
  ctx.strokeStyle = "#F0D4E2";
  ctx.stroke();

  ctx.fillStyle = "#B83B72";
  ctx.font = "bold 19px sans-serif";
  ctx.fillText("কাস্টমার ও বিশেষ নোট", 108, nextY + 34);

  ctx.fillStyle = "#2D2926";
  ctx.font = "21px sans-serif";
  const who = [state.customerName, state.customerPhone].filter(Boolean).join(" • ") || "সম্মানিত ক্রেতা";
  ctx.fillText(who, 108, nextY + 70);

  ctx.fillStyle = "#6E5D64";
  ctx.font = "19px sans-serif";
  ctx.fillText((state.tailorNote || "মায়ের যত্নে নিখুঁত সেলাইয়ের অনুরোধ।").slice(0, 82), 108, nextY + 102);

  // Footer
  ctx.fillStyle = "#2D2926";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(`WhatsApp অর্ডার: ${WHATSAPP_DISPLAY} (বুনন ফ্যাশন)`, 84, height - 98);
  ctx.fillStyle = "#6E5D64";
  ctx.font = "18px sans-serif";
  ctx.fillText("কিশোরগঞ্জ সরকারি মহিলা কলেজের সামনে, আলোর মেলা", 84, height - 66);

  const link = document.createElement("a");
  link.download = `bunon-woman-2d-sheet-${Date.now()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

/**
 * Formats the final WhatsApp message as a clean 2D Bangla Measuring Sheet Invoice.
 */
export function buildWhatsAppSummary(state) {
  const now = new Date();
  const dateStr = now.toLocaleDateString("bn-BD", { day: "2-digit", month: "short", year: "numeric" });
  const invoiceNo = `BF-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;

  const padRight = (txt, len) => {
    const s = String(txt);
    return s.length >= len ? s : s + " ".repeat(len - s.length);
  };

  const rows = WOMAN_FIELDS.map((f) => {
    const valIn = Number(state.measurements[f.key]).toFixed(1);
    const valCm = (Number(state.measurements[f.key]) * 2.54).toFixed(1);
    return `│ ${padRight(`${toBanglaDigits(f.num)}. ${f.bn}`, 19)} │ ${toBanglaDigits(valIn)} ইঞ্চি (${valIn}" / ${valCm} cm)`;
  });

  const lines = [
    `*বুনন ফ্যাশন (BUNON FASHION)*`,
    `*২ডি ওমেন্স মাপের শিট / অর্ডার ইনভয়েস*`,
    `━━━━━━━━━━━━━━━━━━━━━━━━`,
    `ইনভয়েস: *${invoiceNo}*  |  তারিখ: ${dateStr}`,
    `পোশাক: *${state.dressStyle}*`,
    `কাপড়: ${state.fabricType}`,
    `রঙ: ${state.colorName} (${state.colorHex})`,
    ``,
    `*গলা থেকে পা — ২ডি মাপের ছক (০–১০০ ইঞ্চি):*`,
    `┌─────────────────────┬─────────────────────────`,
    ...rows,
    `└─────────────────────┴─────────────────────────`,
    ``,
    `নাম: ${state.customerName || "উল্লেখ নেই"} | মোবাইল: ${state.customerPhone || "উল্লেখ নেই"}`,
    `নোট: ${state.tailorNote || "মায়ের যত্নে নিখুঁত সেলাইয়ের অনুরোধ"}`,
    ``,
    (state.dressImageUrl || state.clothImageUrl)
      ? `_ড্রেসের রেফারেন্স ছবি / কাপড়ের স্যাম্পল এবং ২ডি শিট PNG এই মেসেজের সাথেই পাঠাচ্ছি।_`
      : `_আমার ২ডি মাপের শিটের স্ক্রিনশট/PNG চাইলে সাথে পাঠিয়ে দিচ্ছি।_`,
    `━━━━━━━━━━━━━━━━━━━━━━━━`,
    `WhatsApp: ${WHATSAPP_DISPLAY} • আলোর মেলা, কিশোরগঞ্জ`
  ];

  const text = lines.join("\n");
  return {
    text,
    url: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
  };
}
