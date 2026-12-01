const SESSION_TIMEOUT = 20 * 60 * 1000; // 20 minutes
const WARNING_TIME = 18 * 60 * 1000; //18 minutes

let timeoutId: ReturnType<typeof setTimeout> | null = null;
let warningTimer: ReturnType<typeof setTimeout> | null = null;

let onWarning: (() => void) | null = null;
let onLogout: (() => void) | null = null;

export const initSessionTimer = (
  warningCb: () => void,
  logoutCb: () => void
) => {
  onWarning = warningCb;
  onLogout = logoutCb;
};

let sessionTimer: number | null = null;

export const resetTimer = () => {
  clearTimer();

  sessionTimer = Date.now() + SESSION_TIMEOUT;
  timeoutId = setTimeout(() => {
    onLogout?.();
  }, SESSION_TIMEOUT);

  warningTimer = setTimeout(() => {
    onWarning?.();
  }, WARNING_TIME);
};

export const getRemainingTime = () => {
  if (!sessionTimer) return 0;
  return Math.max(sessionTimer - Date.now(), 0);
};

export const clearTimer = () => {
  if (timeoutId) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  if (warningTimer) {
    clearTimeout(warningTimer);
  }
};
