// Utility function to extract user-friendly Trove errors across all pages in database MFE
export function parseTroveError(error: any, defaultMsg: string = "An error occurred"): string {
  if (!error) return defaultMsg;
  if (typeof error === "string") return error;

  // Unwrap response data if passed as axios error object or redux error payload
  const data = error?.response?.data || error?.payload || error?.data || error;

  // Check error object inside response data
  const troveErr = data?.error || data;

  const formatDetails = (details: any): string => {
    if (!details) return "";
    if (typeof details === "string") return details;
    if (Array.isArray(details)) {
      return details
        .map((item: any) => {
          if (typeof item === "string") return item;
          if (item?.msg) {
            const loc = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : "";
            return loc ? `${loc}: ${item.msg}` : item.msg;
          }
          return JSON.stringify(item);
        })
        .join("; ");
    }
    if (typeof details === "object") return JSON.stringify(details);
    return String(details);
  };

  // 1. Check troveErr.details
  if (troveErr?.details) {
    const formatted = formatDetails(troveErr.details);
    if (formatted) return formatted;
  }

  // 2. Check data.details
  if (data?.details) {
    const formatted = formatDetails(data.details);
    if (formatted) return formatted;
  }

  // 3. Check status.message if it's specific (not generic "Validation Error" / "Validation error")
  const statusMsg = data?.status?.message || troveErr?.message;
  if (statusMsg && !statusMsg.toLowerCase().includes("validation error") && statusMsg !== "Error") {
    return statusMsg;
  }

  // 4. Fallback to status.message or troveErr.message or error.message
  if (data?.status?.message) return data.status.message;
  if (troveErr?.message) return troveErr.message;
  if (error?.message) return error.message;

  return defaultMsg;
}
