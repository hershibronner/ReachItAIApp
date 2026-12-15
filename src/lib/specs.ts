import type { AdFormat, Asset } from "./types";

export interface SpecCheck {
  level: "ok" | "warn" | "unknown";
  messages: string[];
}

const TYPE: Record<string, string> = { "application/pdf": "PDF", "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WEBP" };

/** Best-effort automated preflight. Anything we can't measure is flagged for manual review, never passed silently. */
export function checkSpec(asset: Asset, f: AdFormat): SpecCheck {
  const msgs: string[] = [];
  let level: SpecCheck["level"] = "ok";
  const warn = (m: string) => {
    level = "warn";
    msgs.push(m);
  };
  const t = TYPE[asset.mime] ?? asset.mime;
  if (!f.fileTypes.includes(t)) warn(`${t} isn't accepted — use ${f.fileTypes.join(" or ")}.`);
  const d = f.dimensions;
  if (!d) return { level, messages: msgs.length ? msgs : ["No size requirements listed."] };
  const targetRatio = d.w / d.h;

  if (asset.mime === "application/pdf") {
    const p = asset.pdfPageInches;
    if (!p) {
      if (level === "ok") level = "unknown";
      msgs.push("Couldn't read the PDF page size — it will be checked manually before sending.");
    } else if (d.unit === "in") {
      const tol = f.bleed ? 0.3 : 0.06;
      if (Math.abs(p.w - d.w) > tol || Math.abs(p.h - d.h) > tol) warn(`PDF is ${p.w} × ${p.h} in; this ad is ${d.w} × ${d.h} in.`);
      else msgs.push(`Page size ${p.w} × ${p.h} in matches.`);
    } else {
      const r = p.w / p.h;
      if (Math.abs(r - targetRatio) / targetRatio > 0.05) warn(`PDF proportions don't match ${d.w} × ${d.h} px.`);
    }
    return { level, messages: msgs };
  }

  if (!asset.width || !asset.height) {
    if (level === "ok") level = "unknown";
    msgs.push("Image size unknown — will be checked manually.");
    return { level, messages: msgs };
  }
  const ratio = asset.width / asset.height;
  if (Math.abs(ratio - targetRatio) / targetRatio > 0.05) {
    warn(`Proportions don't match: your image is ${asset.width} × ${asset.height} px; this ad is ${d.w} × ${d.h} ${d.unit}.`);
  }
  if (d.unit === "in") {
    const dpi = Math.round(asset.width / d.w);
    const need = f.minDpi ?? 300;
    if (dpi < need * 0.95) warn(`About ${dpi} dpi at print size — the publication asks for ${need} dpi (${Math.round(d.w * need)} px wide).`);
    else msgs.push(`${dpi} dpi at print size.`);
  } else if (asset.width < d.w || asset.height < d.h) {
    warn(`Smaller than required ${d.w} × ${d.h} px.`);
  }
  if (level === "ok" && !msgs.length) msgs.push("Meets listed specs.");
  return { level, messages: msgs };
}
