// IPv4 validator (0–255 each octet)

import type {
  createSecuritySrvcInputType,
  FormErrors,
} from "../type/security-services-types";

const ipv4Regex =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

const isIPv4 = (value: string): boolean => {
  return ipv4Regex.test(value.trim());
};

const isIPv6 = (value: string): boolean => {
  const s = value.trim();
  if (!s) return false;

  const doubleColonCount = (s.match(/::/g) || []).length;
  if (doubleColonCount > 1) return false;

  const isHextet = (h: string) => /^[0-9A-Fa-f]{1,4}$/.test(h);

  const hasIPv4 = s.includes(".");
  let left = s;
  let ipv4Part = "";

  if (hasIPv4) {
    const lastColon = s.lastIndexOf(":");
    if (lastColon === -1) return false;
    left = s.slice(0, lastColon);
    ipv4Part = s.slice(lastColon + 1);
    if (!isIPv4(ipv4Part)) return false;
  }

  if (doubleColonCount === 0) {
    const segments = left.split(":").filter((seg) => seg.length > 0);
    const hextetCount = segments.length + (hasIPv4 ? 2 : 0);
    if (hextetCount !== 8) return false;
    return segments.every(isHextet);
  } else {
    const [l, r] = left.split("::");
    const leftSegs = l ? l.split(":").filter(Boolean) : [];
    const rightSegs = r ? r.split(":").filter(Boolean) : [];
    const hextetCount = leftSegs.length + rightSegs.length + (hasIPv4 ? 2 : 0);
    if (hextetCount >= 8) return false;
    if (!leftSegs.every(isHextet)) return false;
    if (!rightSegs.every(isHextet)) return false;
    return true;
  }
};

const isIP = (value: string): boolean => isIPv4(value) || isIPv6(value);

/* --------- Live validation: DNS IP (on input change) ---------- */
const onDnsChange = (ip: string) => {
  const v = ip;
  const trimmed = v.trim();
  if (!trimmed) {
    return "DNS IP is required";
  } else if (!isIP(trimmed)) {
    return "Please enter a valid IP address.";
  } else {
    return "";
  }
};
// Live validation for the three fields only
export function validateLiveField(
  key: keyof createSecuritySrvcInputType,
  values: createSecuritySrvcInputType
): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) errors.name = "Name is required.";
    errors.dnsIp = onDnsChange(values.dnsIp);
  if (!values.server.trim()) errors.server = "Server is required.";
  if (!values.domain.trim()) errors.domain = "Domain is required.";
  if (!values.type) errors.type = "Type is required.";
  if (!values.userName?.trim()) errors.userName = "Username is required.";
  if (key === "addPassword") {
    if (!values.addPassword) errors.addPassword = "Password is required.";
    // also validate confirm if it has value and mismatch (so user gets immediate feedback)
    if (
      values.confirmPassword &&
      values.addPassword &&
      values.confirmPassword !== values.addPassword
    ) {
      errors.confirmPassword = "Passwords do not match.";
    } else {
      errors.addPassword = "";
      errors.confirmPassword = "";
    }
  } 
  if (key === "confirmPassword") {
    if (values.addPassword && values.confirmPassword !== values.addPassword) {
      errors.confirmPassword = "Passwords do not match.";
    } else if (!values.addPassword)
      errors.addPassword = "Password is required.";
    else {
      errors.addPassword = "";
      errors.confirmPassword = "";
    }
  }
  return errors;
}
