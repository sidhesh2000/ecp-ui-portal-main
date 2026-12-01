
export function parseValueAndUnit(input?: string | number) {
  if (input == null) return { value: 0, unit: "" };

  if (typeof input === "number") {
    return { value: input, unit: "" };
  }

  // Remove commas like "1,000 GiB" -> "1000 GiB"
  const trimmed = input.trim().replace(/,/g, "");

  // Match number (int/float) and optional unit (letters or /)
  const match = trimmed.match(/^([\d.]+)\s*([A-Za-z/]+)?$/);
  if (!match) {
    const n = Number(trimmed);
    return { value: isNaN(n) ? 0 : n, unit: "" };
  }

  const value = Number(match[1]);
  const unit = match[2] ?? "";
  return { value: isNaN(value) ? 0 : value, unit };
}

export function parsePercent(p?: string | number) {
  if (p == null) return 0;
  if (typeof p === "number") return p;
  const cleaned = p.replace(/,/g, "").trim();
  const m = cleaned.match(/^([\d.]+)\s*%$/);
  if (m) return Number(m[1]) || 0;
  const n = Number(cleaned);
  return isNaN(n) ? 0 : n;
}
