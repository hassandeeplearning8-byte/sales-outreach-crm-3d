/**
 * Detects whether a procurement record represents a service, work contract,
 * equipment rental, testing/commissioning, or labor rather than a physical procured item.
 */
export function isServiceItem(
  itemTitle?: string | null,
  category?: string | null,
  unitTitle?: string | null
): boolean {
  const t = (itemTitle || "").toUpperCase().trim();
  const c = (category || "").toUpperCase().trim();
  const u = (unitTitle || "").toUpperCase().trim();

  // 1. Explicit service / contract categories
  if (
    c === "SERVICES" ||
    c === "SERVICES / CONTRACTS" ||
    c === "HIRING / RENTAL" ||
    c === "TESTING & CALIBRATION" ||
    c === "TRANSPORT"
  ) {
    return true;
  }

  // 2. Explicit service / contract units
  if (
    u === "JOB" ||
    u === "L.S" ||
    u === "LS" ||
    u === "LUMP SUM" ||
    u === "LUMPSUM" ||
    u === "MONTH" ||
    u === "DAY" ||
    u === "DAYS" ||
    u === "HOUR" ||
    u === "HR" ||
    u === "SHIFT" ||
    u === "MAN DAY" ||
    u === "TRIP" ||
    u === "ACTIVITY"
  ) {
    return true;
  }

  // 3. Service / contract / rental patterns in item title
  const SERVICE_PATTERNS = [
    /\bEXCAVATION\b/,
    /\bINSTALLATION\b/,
    /\bCOMMISSIONING\b/,
    /\bCHARGES\b/,
    /\bEXPENSE\b/,
    /\bEXPENSES\b/,
    /\bTRAVELLING\b/,
    /\bTRAINING\b/,
    /\bTESTING\b/,
    /\bHYDRO TESTING\b/,
    /\bHYDROTESTING\b/,
    /\bCALIBRATION\b/,
    /\bINSPECTION\b/,
    /\bCERTIFICATION\b/,
    /\bSERVICE\b/,
    /\bSERVICES\b/,
    /\bRENTAL\b/,
    /\bHIRING\b/,
    /\bREPAIR\b/,
    /\bREPAIRING\b/,
    /\bMAINTENANCE\b/,
    /\bOVERHAUL\b/,
    /\bCONSULTANCY\b/,
    /\bSURVEY\b/,
    /\bTRANSPORT\b/,
    /\bCARTAGE\b/,
    /\bFREIGHT\b/,
    /\bMOBILIZATION\b/,
    /\bDEMOBILIZATION\b/,
    /\bLABOUR\b/,
    /\bLABOR\b/,
    /\bWORK SCOPE\b/,
    /\bMODIFICATION ON\b/,
    /\bFEBRICATION AND WELDING\b/,
    /\bFABRICATION AND WELDING\b/,
    /\bERECTION\b/,
    /\bSPLICING\b/,
    /\bREFURBISHMENT\b/,
    /\bRE-FILLING\b/,
    /\bSAND BLASTING\b/,
    /\bASSESSMENT\b/,
  ];

  return SERVICE_PATTERNS.some((pattern) => pattern.test(t));
}
