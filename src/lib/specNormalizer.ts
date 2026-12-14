/**
 * Intelligent Specification Normalizer for Procurement Price Comparison.
 *
 * Distinguishes between:
 * 1. Cosmetic / human typing variations (e.g. "Monthly Rental Crane 25T RT" vs "25-ton RT crane" vs "Crane 25Ton Monthly Rental")
 *    which describe the exact same item and should be compared like-for-like in Smart Match Mode.
 * 2. Genuinely distinct scopes (e.g. "Mobilization Charges", different pipe sizes, different pressure ratings).
 */

export interface NormalizedSpecResult {
  raw: string;
  normalized: string;
  scopeGroup: string; // e.g. "MAIN_ITEM", "MOBILIZATION", "INSPECTION", "ACCESSORY"
  isAncillary: boolean;
}

export function normalizeSpecification(
  notes?: string | null,
  itemTitle?: string | null
): NormalizedSpecResult {
  const raw = (notes || "").trim();
  const title = (itemTitle || "").toUpperCase().trim();

  if (!raw) {
    return {
      raw: "",
      normalized: "Standard Specification",
      scopeGroup: "MAIN_ITEM",
      isAncillary: false,
    };
  }

  // 1. Decode common HTML entities
  let text = raw
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;/gi, "'")
    .trim();

  const upper = text.toUpperCase();

  // 2. Detect Ancillary / Distinct Scopes (these should NOT be merged with the base equipment)
  if (/\b(MOBILIZATION|DEMOBILIZATION)\b/i.test(upper)) {
    return {
      raw,
      normalized: "Mobilization / Demobilization Charges",
      scopeGroup: "MOBILIZATION",
      isAncillary: true,
    };
  }

  if (/\b(CARTAGE|FREIGHT|CARRIAGE|TRANSPORTATION CHARGES?)\b/i.test(upper)) {
    return {
      raw,
      normalized: "Transportation & Freight",
      scopeGroup: "TRANSPORT",
      isAncillary: true,
    };
  }

  if (/\b(INSPECTION CHARGES?|TESTING CHARGES?|HYDROTESTING|CALIBRATION CHARGES?)\b/i.test(upper)) {
    return {
      raw,
      normalized: "Inspection & Testing Charges",
      scopeGroup: "INSPECTION",
      isAncillary: true,
    };
  }

  // 3. Equipment Rental Specific Normalization (e.g., Crane 25T RT)
  if (title.includes("CRANE") || upper.includes("CRANE")) {
    const tonMatch = upper.match(/(\d+)\s*(?:TON|T\b)/) || title.match(/(\d+)\s*(?:TON|T\b)/);
    const tonStr = tonMatch ? tonMatch[1] : "25";
    const isRT = /\b(RT|ROUGH\s*TERRAIN)\b/i.test(upper) || title.includes("RT") || title.includes("25");
    const isMonthly = /\b(MONTHLY|MONTH|MTH)\b/i.test(upper) || !/\b(DAY|DAILY|HOUR|HR|SHIFT)\b/i.test(upper);

    const typeStr = isRT ? "RT Crane" : "Crane";
    const billingStr = isMonthly ? "Monthly Rental" : "Rental";
    return {
      raw,
      normalized: `${tonStr}-Ton ${typeStr} (${billingStr})`,
      scopeGroup: "MAIN_ITEM",
      isAncillary: false,
    };
  }

  // 4. Dimensional Plates / Beams / Gaskets (e.g. "MS Plate size 400 x 400 x 12mm" vs "PL 400 x 400 x 12 mm thk")
  // Extract dimension patterns: e.g., 400 x 400 x 12
  const dimMatch = text.match(/(\d+(?:\.\d+)?)\s*[xX*]\s*(\d+(?:\.\d+)?)(?:\s*[xX*]\s*(\d+(?:\.\d+)?))?/);
  if (dimMatch && (title.includes("PLATE") || title.includes("BEAM") || title.includes("SHEET") || title.includes("GASKET"))) {
    const d1 = dimMatch[1];
    const d2 = dimMatch[2];
    const d3 = dimMatch[3];
    const unit = /MM\b/i.test(upper) ? "mm" : /MTR\b/i.test(upper) ? "m" : /INCH|IN|"/i.test(upper) ? '"' : "mm";
    const dimStr = d3 ? `${d1} x ${d2} x ${d3} ${unit}` : `${d1} x ${d2} ${unit}`;
    
    // Check if steel grade is mentioned (e.g., A-36, SA 240 Gr 304)
    let grade = "";
    if (/A[- ]?36/i.test(upper)) grade = " (A-36)";
    else if (/SA[- ]?240/i.test(upper)) grade = " (SA-240)";
    else if (/SS[- ]?304|304/i.test(upper)) grade = " (SS-304)";
    else if (/SS[- ]?316|316/i.test(upper)) grade = " (SS-316)";

    return {
      raw,
      normalized: `${dimStr}${grade}`,
      scopeGroup: "MAIN_ITEM",
      isAncillary: false,
    };
  }

  // 5. Valve ratings and pipe fittings: e.g. "2 inch 150# RF" vs "2'' 150#, RF"
  const sizeMatch = text.match(/(\d+(?:\/\d+)?|\d+\.\d+)\s*(?:INCH|INCHES|IN|''|")/i);
  const classMatch = text.match(/(\d{3,4})\s*(?:#|CLASS|LBS|LB)\b/i);
  if (sizeMatch && classMatch) {
    const size = sizeMatch[1];
    const rating = classMatch[1];
    const face = /\bRTJ\b/i.test(upper) ? "RTJ" : /\bRF\b/i.test(upper) ? "RF" : "";
    return {
      raw,
      normalized: `${size}" ${rating}#${face ? " " + face : ""}`,
      scopeGroup: "MAIN_ITEM",
      isAncillary: false,
    };
  }

  // 6. Generic Smart Cleaning for any other text:
  // - Strip leading/trailing punctuation and redundant item title prefix
  let clean = text
    .replace(/^[-:•\s]+|[-:•\s]+$/g, "")
    .replace(/\s+/g, " ");

  // If the notes simply repeats the title or generic words, clean it
  const titleWords = title.split(/\s+/).filter((w) => w.length > 2);
  let cleanedFromTitle = clean;
  for (const w of titleWords) {
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const reg = new RegExp(`^${escaped}\\s+`, "i");
    cleanedFromTitle = cleanedFromTitle.replace(reg, "");
  }

  // Strip chassis/plate numbers, vehicle tags like "ZAA-012" or "TR-250" if preceded by RT crane
  clean = clean.replace(/\b[A-Z]{2,3}-\d{3,4}\b/g, "").trim();

  // Normalize case: Capitalize First Letter of Words for presentation
  const normalized = (clean || text).replace(/\b\w+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).trim();

  return {
    raw,
    normalized: normalized || "Standard Specification",
    scopeGroup: "MAIN_ITEM",
    isAncillary: false,
  };
}
