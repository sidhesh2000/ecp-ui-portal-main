export interface SubnetLine {
  networkName?: string;
  subnetValue: string;
}

export const formatSubnets = (value?: string | null): SubnetLine[] => {
  if (!value || value.trim() === "-") {
    return [{ subnetValue: "-" }];
  }

  const formatted: SubnetLine[] = [];

  // Split by newline OR by comma followed by another "name + ip"
  const blocks = value
    .split(/\n/)
    .flatMap(line =>
      line.split(/,\s*(?=[A-Za-z0-9_-]+\s+\d{1,3}(?:\.\d{1,3}){3})/)
    )
    .map(v => v.trim())
    .filter(Boolean);

  const firstEntryRegex =
    /^(.+?)\s+(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?)(.*)$/;

  blocks.forEach(block => {
    const match = block.match(firstEntryRegex);

    if (!match) {
      formatted.push({ subnetValue: block });
      return;
    }

    const networkName = match[1].trim();
    const firstIp = match[2].trim();
    const rest = match[3] ?? "";

    // First line (bold name)
    formatted.push({
      networkName,
      subnetValue: firstIp,
    });

    // Second line only if remaining IPs exist (no name)
    const restIps = rest
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    if (restIps.length > 0) {
      formatted.push({
        subnetValue: restIps.join(", "),
      });
    }
  });

  return formatted;
};