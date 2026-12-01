// @ts-nocheck
import React, { useEffect, useLayoutEffect, useState } from "react";
import {
  ECPBox,
  ECPGrid,
  ECPTypography,
  ECPMuiIcon,
  ECPSkeleton,
  ECPAlert,
} from "ecp-design-system";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchAwxDashboardSummary } from "../../slices/awx-dashboard-slice";

/* -------------------------------------------------------------------------- */
/*  Animation helpers                                                          */
/* -------------------------------------------------------------------------- */

// Keyframes are injected once as a <style> tag in <head>. This is more reliable
// than putting @keyframes inside `sx` (which depends on how ECPBox forwards sx).
const KEYFRAMES_ID = "awx-overview-keyframes";
const KEYFRAMES_CSS = `
@keyframes awx-fade-up { from { opacity: 0; transform: translateY(22px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes awx-slide-in { from { opacity: 0; transform: translateX(-14px); } to { opacity: 1; transform: translateX(0); } }
@keyframes awx-reveal { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes awx-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes awx-glow { 0% { box-shadow: 0 0 0 0 rgba(0,129,167,0.45); } 70% { box-shadow: 0 0 0 10px rgba(0,129,167,0); } 100% { box-shadow: 0 0 0 0 rgba(0,129,167,0); } }

/* counter: each number rolls up into place; final number lands with a pop */
@keyframes awx-tick { from { opacity: 0; transform: translateY(75%); } to { opacity: 1; transform: translateY(0); } }
@keyframes awx-land { 0% { transform: scale(1); } 40% { transform: scale(1.28); } 70% { transform: scale(0.94); } 100% { transform: scale(1); } }

/* quick link icon hover animations */
@keyframes awx-icon-bounce { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-7px); } 70% { transform: translateY(1px); } }
@keyframes awx-icon-wiggle { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-20deg); } 50% { transform: rotate(16deg); } 75% { transform: rotate(-8deg); } }
@keyframes awx-icon-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .awx-root, .awx-root * { animation: none !important; transition: none !important; }
}
`;

const useInjectKeyframes = () => {
  useLayoutEffect(() => {
    if (typeof document === "undefined") return;
    if (document.getElementById(KEYFRAMES_ID)) return;
    const el = document.createElement("style");
    el.id = KEYFRAMES_ID;
    el.textContent = KEYFRAMES_CSS;
    document.head.appendChild(el);
  }, []);
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

// Staggered entrance
const enter = (delayMs = 0) => ({
  animation: `awx-fade-up 0.6s ${EASE} ${delayMs}ms both`,
});

// Counts 0 -> target through every whole number (0, 1, 2, 3, 4 ...).
// Starts immediately (no waiting) - small targets tick at ~160ms per number,
// large targets are capped at ~2.2s total. Re-runs whenever the target changes.
const useCountUp = (target: any, delay = 0) => {
  const [val, setVal] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setVal(0);
    setDone(false);
    if (typeof target !== "number" || target <= 0) return;

    const duration = Math.min(Math.max(target * 160, 700), 2200);
    let raf: number;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 2); // gentle ease-out, still hits every integer
        const next = p === 1 ? target : Math.min(target, Math.floor(eased * (target + 1)));
        setVal(next);
        if (p < 1) raf = requestAnimationFrame(tick);
        else setDone(true);
      };
      raf = requestAnimationFrame(tick);
    };
    const timer = delay > 0 ? setTimeout(run, delay) : null;
    if (!timer) run();

    return () => {
      if (timer) clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, delay]);

  return { val, done };
};

// Pads single-digit values to match "04" / "03" / "00" style in the design
const formatValue = (value: any) => {
  if (typeof value === "number" && value >= 0 && value < 10) {
    return String(value).padStart(2, "0");
  }
  return value ?? "00";
};

// Renders the same ECPTypography as before; numbers count up, text stays as is
const CountUp: React.FC<{ value: any; delay?: number; sx?: any }> = ({ value, delay = 0, sx }) => {
  const { val, done } = useCountUp(value, delay);
  const isNum = typeof value === "number";
  const display = isNum ? formatValue(val) : value;
  const roll = isNum && value <= 100; // odometer roll only for small counts (keeps big ones smooth)

  let animation = "none";
  if (isNum && done && value > 0) animation = `awx-land 0.55s ${EASE} both`;
  else if (isNum && roll && val > 0) animation = `awx-tick 0.18s ease-out both`;

  return (
    <ECPTypography
      // new key on every step -> restarts the roll animation for each number
      key={done ? "done" : val}
      component="span"
      sx={{ display: "inline-block", ...sx, animation }}
    >
      {display}
    </ECPTypography>
  );
};

/* -------------------------------------------------------------------------- */
/*  Component  (layout / styling follows the DB dashboard)                     */
/* -------------------------------------------------------------------------- */

export const AwxOverview: React.FC = () => {
  useInjectKeyframes();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const summary = useSelector((state: RootState) => state?.awxDashboardReducer?.summary);
  const status = useSelector((state: RootState) => state?.awxDashboardReducer?.status);
  const error = useSelector((state: RootState) => state?.awxDashboardReducer?.error);

  const loading = status === "idle" || status === "loading";

  useEffect(() => {
    dispatch(fetchAwxDashboardSummary(false));
  }, [dispatch]);

  const refreshDashboardSummary = () => {
    dispatch(fetchAwxDashboardSummary(true));
  };

  // Extract values from API response
  const summaryData = summary?.summary || {};
  const recentJobs = summary?.recent_jobs || [];
  const organizationId = summary?.organization?.id || "-";
  const projectName = summary?.project?.name || "-";

  const totalInventories = summaryData.inventories || 0;
  const totalHosts = summaryData.hosts || 0;
  const totalCredentials = (summaryData.machine_credentials || 0) + (summaryData.gitlab_credentials || 0);
  const machineCredentials = summaryData.machine_credentials || 0;
  const gitlabCredentials = summaryData.gitlab_credentials || 0;
  const scmProjectsCount = summaryData.scm_projects || 0;
  const jobTemplatesCount = summaryData.job_templates || 0;
  const totalExecutions = summaryData.total_jobs || 0;
  const successfulJobs = summaryData.successful_jobs || 0;
  const failedJobs = summaryData.failed_jobs || 0;
  const runningJobs = summaryData.running_jobs || 0;

  const formatDate = (iso?: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      : "-";

  // `hover` is applied to the icon wrapper (.awx-ql-icon) when the card is hovered.
  // Use `animation` for keyframe effects, `transform` for a smooth transition both ways.
  const awxQuickLinks = [
    {
      id: "1",
      title: "IAC Inventories",
      iconName: "Layers",
      bgColor: "#DEF0FF",
      iconColor: "#4147D5",
      link: "/iac/inventories",
      hover: { animation: `awx-icon-bounce 0.6s ${EASE}` },
    },
    {
      id: "2",
      title: "ECP Credentials",
      iconName: "VpnKey",
      bgColor: "#FFEBDE",
      iconColor: "#F48E40",
      link: "/iac/credentials",
      hover: { animation: "awx-icon-wiggle 0.6s ease-in-out" },
    },
    {
      id: "3",
      title: "Create Inventory",
      iconName: "AddCircleOutline",
      bgColor: "#DEFFE2",
      iconColor: "#1C9A2A",
      link: "/iac/inventories",
      hover: { transform: "rotate(90deg) scale(1.15)" },
    },
    {
      id: "4",
      title: "Job Templates",
      iconName: "Hub",
      bgColor: "#EFD3F2",
      iconColor: "#8B3397",
      link: "/iac/job-templates",
      hover: { animation: `awx-icon-spin 0.7s ${EASE}` },
    },
  ];

  // values stay raw numbers here; <CountUp> animates + pads them
  const summaryCards = [
    {
      key: "inventories",
      title: "Inventories",
      rows: [
        { label: "Total Inventories", value: totalInventories, color: "#3D5AFE" },
        { label: "Total Hosts", value: totalHosts, color: "#3D5AFE" },
        { label: "Organization ID", value: organizationId, color: "#1A1A1A" },
      ],
    },
    {
      key: "credentials",
      title: "Credentials",
      rows: [
        { label: "Total Credentials", value: totalCredentials, color: "#F08A3C" },
        { label: "Machine Credentials", value: machineCredentials, color: "#F08A3C" },
        { label: "GitLab Credentials", value: gitlabCredentials, color: "#F08A3C" },
      ],
    },
    {
      key: "templates",
      title: "Templates",
      rows: [
        { label: "SCM Projects", value: scmProjectsCount, color: "#2E9E2E" },
        { label: "Job Templates", value: jobTemplatesCount, color: "#2E9E2E" },
        { label: "Total Executions", value: totalExecutions, color: "#2E9E2E" },
      ],
    },
    {
      key: "jobs",
      title: "Jobs",
      rows: [
        { label: "Successful Jobs", value: successfulJobs, color: "#9B3FC2" },
        { label: "Failed Jobs", value: failedJobs, color: "#D81C35" },
        { label: "Running Jobs", value: runningJobs, color: "#0081A7", live: runningJobs > 0 },
      ],
    },
  ];

  return (
    <ECPBox className="awx-root" sx={{ width: "100%" }}>
      {/* ===== Breadcrumb ===== */}
      <ECPBox
        sx={{
          display: "flex",
          alignItems: "center",
          padding: "15px 6px 8px 6px",
          animation: `awx-slide-in 0.5s ${EASE} both`,
        }}
      >
        <ECPTypography sx={{ color: "#8A8A8A", fontSize: "14px" }}>
          IAC&nbsp;/&nbsp;Overview
        </ECPTypography>
      </ECPBox>

      {/* ===== Error Alert ===== */}
      {error && (
        <ECPBox sx={{ margin: "10px 0 16px 0", ...enter(0) }}>
          <ECPAlert severity="error">
            {typeof error === "string" ? error : JSON.stringify(error)}
          </ECPAlert>
        </ECPBox>
      )}

      {/* ===== Quick Links heading ===== */}
      <ECPGrid container sx={{ alignItems: "center", padding: "6px", ...enter(40) }}>
        <ECPGrid size={10}>
          <ECPTypography
            style={{
              fontFamily: "Poppins !important",
              fontWeight: 600,
              fontSize: "24px",
              lineHeight: "100%",
              letterSpacing: "0%",
            }}
          >
            Quick Links
          </ECPTypography>
        </ECPGrid>
        <ECPGrid size={2} textAlign={"end"}>
          <ECPMuiIcon
            iconName="Refresh"
            onClick={refreshDashboardSummary}
            sx={{
              cursor: "pointer",
              color: "#6B6B6B",
              transition: `transform .4s ${EASE}, color .3s`,
              // spins continuously while the dashboard is loading / refreshing
              animation: loading ? "awx-spin 0.9s linear infinite" : "none",
              "&:hover": { color: "#3D5AFE", transform: "rotate(180deg)" },
              "&:active": { transform: "rotate(360deg) scale(0.85)" },
            }}
          />
        </ECPGrid>
      </ECPGrid>
      <ECPBox
        sx={{
          borderBottom: "1px solid #E7E7E7",
          marginBottom: "20px",
          transformOrigin: "left",
          animation: `awx-reveal 0.8s ${EASE} 80ms both`,
        }}
      />

      {/* ===== Quick Links cards ===== */}
      <ECPGrid container spacing={2}>
        {awxQuickLinks.map((qlink, i) => (
          <ECPGrid size={3} key={qlink.id} sx={enter(100 + i * 80)}>
            <ECPBox
              className="db-quick-links-container"
              onClick={() => navigate(qlink.link)}
              sx={{
                background: qlink.bgColor,
                display: "flex",
                alignItems: "center",
                gap: "14px",
                padding: "0 20px",
                height: "96px",
                borderRadius: "10px",
                cursor: "pointer",
                // soft lift + shadow, per-icon hover effect, title nudges right
                transition: `transform .3s ${EASE}, box-shadow .3s ${EASE}`,
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: `0 10px 20px -10px ${qlink.iconColor}77`,
                },
                "&:active": { transform: "translateY(-1px) scale(0.98)" },
                // each icon runs its own effect (bounce / wiggle / turn / spin)
                "&:hover .awx-ql-icon": qlink.hover,
                "&:hover > :last-of-type": { transform: "translateX(4px)" },
              }}
            >
              {/* wrapper carries the animation, so it works even if ECPMuiIcon doesn't forward it to the svg */}
              <ECPBox
                className="awx-ql-icon"
                sx={{
                  display: "inline-flex",
                  lineHeight: 0,
                  flexShrink: 0,
                  transformOrigin: "50% 50%",
                  transition: `transform .3s ${EASE}`,
                }}
              >
                <ECPMuiIcon
                  iconName={qlink.iconName}
                  sx={{ fontSize: "32px", color: qlink.iconColor }}
                />
              </ECPBox>
              <ECPTypography
                sx={{
                  color: "#1A1A1A",
                  fontWeight: 600,
                  fontSize: "15px",
                  fontFamily: "poppins !important",
                  transition: `transform .3s ${EASE}`,
                }}
              >
                {qlink.title}
              </ECPTypography>
            </ECPBox>
          </ECPGrid>
        ))}
      </ECPGrid>

      {/* ===== Summary heading (separates Summary cards from Quick Links) ===== */}
      <ECPGrid
        container
        sx={{ alignItems: "center", padding: "6px", marginTop: "32px", ...enter(260) }}
      >
        <ECPGrid size={12}>
          <ECPTypography
            style={{
              fontFamily: "Poppins !important",
              fontWeight: 600,
              fontSize: "24px",
              lineHeight: "100%",
              letterSpacing: "0%",
            }}
          >
            Summary
          </ECPTypography>
        </ECPGrid>
      </ECPGrid>
      <ECPBox
        sx={{
          borderBottom: "1px solid #E7E7E7",
          marginBottom: "7px",
          transformOrigin: "left",
          animation: `awx-reveal 0.8s ${EASE} 300ms both`,
        }}
      />

      {/* ===== Summary cards ===== */}
      <ECPGrid
        container
        spacing={2}
        sx={{ marginTop: "10px" }}
        role="status"
        aria-live="polite"
        aria-busy={loading}
      >
        {summaryCards.map((card, index) => (
          <ECPGrid size={3} key={card.key} sx={enter(340 + index * 90)}>
            <ECPBox
              sx={{
                background: index % 2 === 0 ? "#FFFFFF" : "#F8FAFC",
                border: index % 2 === 0 ? "1px solid #EEEEEE" : "",
                borderRadius: "10px",
                padding: "18px",
                marginTop: "13px",
                boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.08)", // lighter shadow
                // fixed card: no hover lift / tilt / shadow change
              }}
            >
              {loading ? (
                <ECPSkeleton animation="wave" headerLine />
              ) : (
                <ECPTypography
                  sx={{
                    fontSize: "17px",
                    fontWeight: 700,
                    marginBottom: "18px",
                    fontFamily: "poppins !important",
                    animation: `awx-slide-in 0.45s ${EASE} both`,
                  }}
                >
                  {card.title}
                </ECPTypography>
              )}

              {card.rows.map((row, rIdx) => {
                const isNumeric = typeof row.value === "number";
                // tiny stagger only - rows and counters start right when data arrives
                const rowDelay = rIdx * 70;

                return (
                  <ECPBox
                    key={row.label}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: "18px",
                      animation: loading
                        ? "none"
                        : `awx-slide-in 0.4s ${EASE} ${rowDelay}ms both`,
                    }}
                  >
                    <ECPTypography sx={{ color: "#6B6B6B", fontSize: "14px" }}>
                      {row.label}
                    </ECPTypography>

                    {loading ? (
                      <ECPSkeleton animation="wave" width={"110px"} height={"42px"} />
                    ) : (
                      <ECPBox
                        title={String(row.value)}
                        sx={{
                          border: "1px solid #E0E0E0",
                          borderRadius: "6px",
                          background: "#fff",
                          padding: "8px 14px",
                          minWidth: "100px",
                          textAlign: "right",
                          overflow: "hidden",
                          // soft pulse on the Running Jobs value while jobs are running
                          animation: row.live ? "awx-glow 1.6s ease-out infinite" : "none",
                        }}
                      >
                        <CountUp
                          value={row.value}
                          delay={rowDelay}
                          sx={{
                            fontSize: isNumeric ? "22px" : "14px",
                            fontWeight: 700,
                            color: row.color,
                            fontFamily: "poppins !important",
                            fontVariantNumeric: "tabular-nums",
                          }}
                        />
                      </ECPBox>
                    )}
                  </ECPBox>
                );
              })}
            </ECPBox>
          </ECPGrid>
        ))}
      </ECPGrid>
    </ECPBox>
  );
};

export default AwxOverview;