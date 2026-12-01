// @ts-nocheck
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPDivider,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  ECPMuiIcon,
  ECPTextField,
  ECPTooltip,
  ECPTypography,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  fetchAwxJobDetails,
  fetchAwxJobStdout,
  resetJobStdout,
} from "../../slices/awx-job-history-slice";

const POLL_INTERVAL_MS = 3000;
const ACTIVE_STATUSES = ["new", "pending", "waiting", "running"];
const LOG_VIEWPORT_ID = "awx-std-status-log";

// animation used when the details card collapses / expands
const LAYOUT_ANIM_MS = 300;
const LAYOUT_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

// ─── design tokens ──────────────────────────────────────────────────────────
const COLORS = {
  navy: "#003560",
  accent: "#0081A7",
  text: "#1A1A1A",
  muted: "#6B7280",
  border: "#E5E7EB",
  surface: "#FFFFFF",
  surfaceAlt: "#FAFBFC",
  gutter: "#F3F4F6",
};

const CARD_SX = {
  display: "flex",
  flexDirection: "column",
  height: "100%",
  minHeight: 0,
  border: `1px solid ${COLORS.border}`,
  borderRadius: "10px",
  backgroundColor: COLORS.surface,
  boxShadow: "0 1px 3px rgba(16,24,40,0.06)",
  overflow: "hidden",
};

const SCROLL_SX = {
  overflow: "auto",
  scrollbarWidth: "thin",
  scrollbarColor: "#C5CBD3 transparent",
  "&::-webkit-scrollbar": { width: 8, height: 8 },
  "&::-webkit-scrollbar-thumb": { backgroundColor: "#C5CBD3", borderRadius: 4 },
  "&::-webkit-scrollbar-thumb:hover": { backgroundColor: "#9AA3AE" },
  "&::-webkit-scrollbar-track": { backgroundColor: "transparent" },
};

const formatDate = (value: any) => (value ? new Date(value).toLocaleString() : "-");

const STATUS_COLORS: Record<string, string> = {
  successful: "#2E7D32",
  failed: "#D81C35",
  error: "#D81C35",
  canceled: "#757575",
  running: "#E8A33D",
  pending: "#757575",
  waiting: "#757575",
  new: "#757575",
};

const formatElapsed = (sec: any) => {
  const s = Math.floor(Number(sec) || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [h, m, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

// ─── stdout helpers ─────────────────────────────────────────────────────────
// The API may return a string or an object, so normalise it to text
const getStdoutText = (payload: any): string => {
  if (payload === null || payload === undefined) return "";
  if (typeof payload === "string") return payload;
  const v =
    payload.stdout ?? payload.content ?? payload.output ?? payload.result ?? payload.text ?? "";
  return typeof v === "string" ? v : JSON.stringify(v, null, 2);
};

const stripAnsi = (s: string) => s.replace(/\u001b\[[0-9;]*[A-Za-z]/g, "");
const SECTION_RE = /^(PLAY RECAP|PLAY \[|TASK \[|RUNNING HANDLER \[)/;

const parseStdout = (raw: string) => {
  const text = stripAnsi(raw || "").replace(/\r/g, "");
  if (!text) return [];
  const rows = text.split("\n");
  if (rows[rows.length - 1] === "") rows.pop();
  let section = -1;
  return rows.map((t, i) => {
    const n = i + 1;
    const isHeader = SECTION_RE.test(t);
    if (isHeader) section = n;
    return { n, text: t, isHeader, section: isHeader ? n : section };
  });
};

const lineColor = (t: string) => {
  if (/^(fatal|failed):/.test(t) || /FAILED!/.test(t)) return "#D81C35";
  if (/^changed:/.test(t)) return "#E8A33D";
  if (/^ok:/.test(t)) return "#2E7D32";
  if (/^skipping:/.test(t)) return "#0288D1";
  if (/^\[(WARNING|DEPRECATION WARNING)\]/.test(t) || /^-v+ /.test(t)) return "#9C27B0";
  return COLORS.text;
};

const Highlight = ({ text, term, active }: any) => {
  if (!term) return <>{text}</>;
  const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${safe})`, "gi"));
  return (
    <>
      {parts.map((p: string, i: number) =>
        i % 2 === 1 ? (
          <ECPBox key={i} component="mark" sx={{ background: active ? "#FFB300" : "#FFE082", padding: 0 }}>
            {p}
          </ECPBox>
        ) : (
          p
        )
      )}
    </>
  );
};

// small YAML renderer for the extra-variables toggle
const toYaml = (v: any, indent = 0): string => {
  const pad = "  ".repeat(indent);
  if (v === null || v === undefined) return "null";
  if (Array.isArray(v)) {
    return v.length
      ? v.map((i) => `${pad}- ${typeof i === "object" ? JSON.stringify(i) : i}`).join("\n")
      : "[]";
  }
  if (typeof v === "object") {
    const entries = Object.entries(v);
    if (!entries.length) return "{}";
    return entries
      .map(([k, val]) =>
        val && typeof val === "object" && Object.keys(val).length
          ? `${pad}${k}:\n${toYaml(val, indent + 1)}`
          : `${pad}${k}: ${toYaml(val)}`
      )
      .join("\n");
  }
  return String(v);
};

// ─── Job details card (left) ────────────────────────────────────────────────
const DetailRow = ({ label, children }: any) => (
  <ECPBox sx={{ display: "flex", alignItems: "flex-start", py: 1.1, borderBottom: "1px solid #F0F2F5" }}>
    <ECPTypography
      sx={{
        width: 140,
        flexShrink: 0,
        fontSize: 11.5,
        fontWeight: 600,
        letterSpacing: "0.06em",
        color: COLORS.muted,
        textTransform: "uppercase",
        lineHeight: "22px",
      }}
    >
      {label}
    </ECPTypography>
    <ECPTypography
      sx={{
        fontSize: 14,
        lineHeight: "22px",
        color: COLORS.text,
        wordBreak: "break-word",
      }}
    >
      {children || "-"}
    </ECPTypography>
  </ECPBox>
);

const JobDetailsCard = ({ jobDetails }: any) => {
  const [fmt, setFmt] = useState<"yaml" | "json">("yaml");
  const [expanded, setExpanded] = useState(false);
  const status = String(jobDetails?.status || "").toLowerCase();
  const sf = jobDetails?.summary_fields || {};

  const extra = useMemo(() => {
    let v = jobDetails?.extra_vars;
    if (typeof v === "string") {
      try {
        v = JSON.parse(v);
      } catch {
        return v;
      }
    }
    if (v === undefined || v === null) return "";
    return fmt === "json" ? JSON.stringify(v, null, 2) : toYaml(v);
  }, [jobDetails?.extra_vars, fmt]);

  return (
    <ECPBox sx={CARD_SX}>
      {/* fixed header */}
      <ECPBox
        sx={{
          px: 2.5,
          height: 56,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          borderBottom: `1px solid ${COLORS.border}`,
          backgroundColor: COLORS.surfaceAlt,
        }}
      >
        <ECPTypography sx={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", color: COLORS.navy }}>
          DETAILS
        </ECPTypography>
      </ECPBox>

      {/* scrollable body */}
      <ECPBox sx={{ flex: 1, minHeight: 0, px: 2.5, py: 1, ...SCROLL_SX }}>
        <DetailRow label="Status">
          <ECPBox sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
            <ECPBox
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: STATUS_COLORS[status] || "#757575",
              }}
            />
            <ECPBox component="span" sx={{ textTransform: "capitalize", fontWeight: 600 }}>
              {status || "-"}
            </ECPBox>
          </ECPBox>
        </DetailRow>
        <DetailRow label="Started">{jobDetails?.started ? formatDate(jobDetails.started) : "-"}</DetailRow>
        <DetailRow label="Finished">{jobDetails?.finished ? formatDate(jobDetails.finished) : "-"}</DetailRow>
        <DetailRow label="Job Template">
          {jobDetails?.job_template_name || sf.job_template?.name}
        </DetailRow>
        <DetailRow label="Job Type">
          {jobDetails?.job_type
            ? String(jobDetails.job_type).charAt(0).toUpperCase() + String(jobDetails.job_type).slice(1)
            : "-"}
        </DetailRow>
        <DetailRow label="Inventory">
          {jobDetails?.inventory_name || sf.inventory?.name}
        </DetailRow>
        <DetailRow label="Project">
          {jobDetails?.project_name || sf.project?.name}
        </DetailRow>
        <DetailRow label="Playbook">{jobDetails?.playbook}</DetailRow>
        <DetailRow label="Environment">{jobDetails?.custom_virtualenv}</DetailRow>
        <DetailRow label="Execution Node">{jobDetails?.execution_node}</DetailRow>
        <DetailRow label="Instance Group">
          {sf.instance_group?.name}
        </DetailRow>

        <ECPBox sx={{ py: 1.5 }}>
          <ECPBox sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
            <ECPTypography sx={{ fontSize: 11.5, fontWeight: 600, letterSpacing: "0.06em", color: COLORS.muted }}>
              EXTRA VARIABLES
            </ECPTypography>
            <ECPBox
              sx={{
                display: "inline-flex",
                border: `1px solid ${COLORS.accent}`,
                borderRadius: "4px",
                overflow: "hidden",
              }}
            >
              {["yaml", "json"].map((f) => (
                <ECPBox
                  key={f}
                  onClick={() => setFmt(f)}
                  sx={{
                    px: 1.5,
                    py: 0.25,
                    fontSize: 12,
                    cursor: "pointer",
                    textTransform: "uppercase",
                    backgroundColor: fmt === f ? COLORS.accent : "#fff",
                    color: fmt === f ? "#fff" : COLORS.accent,
                  }}
                >
                  {f}
                </ECPBox>
              ))}
            </ECPBox>
          </ECPBox>
          <ECPBox
            component="pre"
            sx={{
              m: 0,
              p: 1.5,
              fontSize: 12.5,
              fontFamily: "'Roboto Mono', Consolas, monospace",
              backgroundColor: "#F5F7FA",
              border: `1px solid ${COLORS.border}`,
              borderRadius: "6px",
              maxHeight: expanded ? "none" : 120,
              whiteSpace: "pre-wrap",
              ...SCROLL_SX,
            }}
          >
            {extra || "---"}
          </ECPBox>
          <ECPTypography
            onClick={() => setExpanded((p) => !p)}
            sx={{ mt: 0.5, fontSize: 12, color: COLORS.text, cursor: "pointer", textAlign: "right" }}
          >
            {expanded ? "COLLAPSE" : "EXPAND"}
          </ECPTypography>
        </ECPBox>
      </ECPBox>
    </ECPBox>
  );
};

// ─── Live output panel (right) ──────────────────────────────────────────────
const IconBtn = ({ icon, tip, onClick, disabled }: any) => (
  <ECPTooltip title={tip} arrow>
    <ECPBox component="span" sx={{ display: "inline-flex", opacity: disabled ? 0.35 : 1 }}>
      <ECPMuiIcon
        iconName={icon}
        onClick={disabled ? undefined : onClick}
        sx={{
          cursor: disabled ? "default" : "pointer",
          color: "#4B5563",
          "&:hover": { color: disabled ? "#4B5563" : COLORS.accent },
        }}
      />
    </ECPBox>
  </ECPTooltip>
);

const Stat = ({ label, value }: any) => (
  <ECPBox sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
    <ECPTypography sx={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", color: COLORS.muted }}>
      {label}
    </ECPTypography>
    <ECPBox
      sx={{
        px: 1.25,
        py: 0.1,
        borderRadius: "999px",
        backgroundColor: "#4B5563",
        color: "#fff",
        fontSize: 12,
        fontWeight: 600,
        minWidth: 22,
        textAlign: "center",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {value}
    </ECPBox>
  </ECPBox>
);

const StdStatusPanel = ({ jobDetails, stdout, isRunning, loading, isFullscreen, onToggleFullscreen }: any) => {
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const followRef = useRef(true);

  const getViewport = () => document.getElementById(LOG_VIEWPORT_ID);

  const lines = useMemo(() => parseStdout(stdout), [stdout]);
  const status = String(jobDetails?.status || "").toLowerCase();
  const barColor = STATUS_COLORS[status] || "#E8A33D";

  const visible = useMemo(
    () => lines.filter((l) => l.isHeader || l.section === -1 || !collapsed.has(l.section)),
    [lines, collapsed]
  );

  // every matching line (including ones inside collapsed sections)
  const matchLines = useMemo(
    () => (search ? lines.filter((l) => l.text.toLowerCase().includes(search.toLowerCase())) : []),
    [lines, search]
  );
  const matchCount = matchLines.length;

  // index of the match we last jumped to (-1 = none yet) + a tick to trigger the scroll
  const [current, setCurrent] = useState(-1);
  const [jumpTick, setJumpTick] = useState(0);
  const activeLine = current >= 0 && current < matchCount ? matchLines[current].n : -1;

  const goToMatch = (dir: 1 | -1) => {
    if (!matchCount) return;
    const next = current < 0 || current >= matchCount ? (dir > 0 ? 0 : matchCount - 1) : (current + dir + matchCount) % matchCount;
    const target = matchLines[next];
    // open the section if the match is hidden inside a collapsed one
    if (!target.isHeader && collapsed.has(target.section)) {
      setCollapsed((prev) => {
        const s = new Set(prev);
        s.delete(target.section);
        return s;
      });
    }
    followRef.current = false; // stop tail-following so the view stays on the match
    setCurrent(next);
    setJumpTick((t) => t + 1);
  };

  // scroll the active match to the middle of the log viewport (runs after the render that shows the line)
  useEffect(() => {
    if (!jumpTick || activeLine < 0) return;
    const vp = getViewport();
    const el = document.getElementById(`awx-line-${activeLine}`);
    if (!vp || !el) return;
    const v = vp.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    vp.scrollTop += r.top - v.top - vp.clientHeight / 2 + r.height / 2;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpTick]);

  // follow the tail while running, unless the user scrolled up
  useEffect(() => {
    const el = getViewport();
    if (isRunning && followRef.current && el) el.scrollTop = el.scrollHeight;
  }, [visible.length, isRunning]);

  const onScroll = () => {
    const el = getViewport();
    if (!el) return;
    followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
  };

  const toggle = (n: number) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(n) ? next.delete(n) : next.add(n);
      return next;
    });

  const download = () => {
    const blob = new Blob([stripAnsi(stdout || "")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `job-${jobDetails?.id || "output"}-output.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ECPBox sx={CARD_SX}>
      {/* header (same height as the details card header) */}
      <ECPBox
        sx={{
          px: 2.5,
          height: 56,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          borderBottom: `1px solid ${COLORS.border}`,
          backgroundColor: COLORS.surfaceAlt,
        }}
      >
        <ECPBox sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
          <ECPTypography noWrap sx={{ fontSize: 16, fontWeight: 600, color: COLORS.navy }}>
            {jobDetails?.name || "Job output"}
          </ECPTypography>
          {isRunning && (
            <ECPBox
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                px: 1,
                py: 0.2,
                borderRadius: "999px",
                backgroundColor: "#FFF4E0",
                color: "#B26A00",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.06em",
                flexShrink: 0,
              }}
            >
              <ECPBox
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  backgroundColor: "#E8A33D",
                  animation: "awxPulse 1.2s ease-in-out infinite",
                  "@keyframes awxPulse": { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.25 } },
                }}
              />
              LIVE
            </ECPBox>
          )}
        </ECPBox>

        <ECPBox sx={{ display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
          <Stat label="ELAPSED" value={formatElapsed(jobDetails?.elapsed)} />
          <IconBtn icon="Download" tip="Download output" onClick={download} disabled={!lines.length} />
          {/* one button, two states: Fullscreen -> FullscreenExit (minimise) */}
          <IconBtn
            icon={isFullscreen ? "FullscreenExit" : "Fullscreen"}
            tip={isFullscreen ? "Minimise (Esc)" : "Fullscreen"}
            onClick={onToggleFullscreen}
          />
        </ECPBox>
      </ECPBox>

      {/* progress bar */}
      <ECPBox
        sx={{
          height: 4,
          flexShrink: 0,
          backgroundColor: barColor,
          ...(isRunning
            ? {
                backgroundImage:
                  "linear-gradient(45deg, rgba(255,255,255,.35) 25%, transparent 25%, transparent 50%, rgba(255,255,255,.35) 50%, rgba(255,255,255,.35) 75%, transparent 75%)",
                backgroundSize: "20px 20px",
                animation: "awxStripes 1s linear infinite",
                "@keyframes awxStripes": {
                  from: { backgroundPosition: "0 0" },
                  to: { backgroundPosition: "20px 0" },
                },
              }
            : {}),
        }}
      />

      {/* search */}
      <ECPBox sx={{ px: 2.5, pt: 2, pb: 1.5, flexShrink: 0, display: "flex", alignItems: "center", gap: 1.5 }}>
        <ECPTextField
          placeholder="Search output"
          variant="outlined"
          size="small"
          fullWidth
          value={search}
          onChange={(e: any) => {
            setSearch(e.target.value);
            setCurrent(-1);
          }}
          onKeyDown={(e: any) => {
            if (e.key === "Enter") {
              e.preventDefault();
              goToMatch(e.shiftKey ? -1 : 1);
            }
          }}
          InputProps={{
            endAdornment: (
              <ECPMuiIcon
                iconName="Search"
                onClick={() => goToMatch(1)}
                sx={{ fontSize: 20, color: COLORS.muted, cursor: "pointer", "&:hover": { color: COLORS.accent } }}
              />
            ),
          }}
        />
        {search && (
          <>
            <ECPTypography sx={{ fontSize: 12, color: COLORS.muted, whiteSpace: "nowrap" }}>
              {!matchCount ? "No matches" : current >= 0 ? `${current + 1} of ${matchCount}` : `${matchCount} match${matchCount === 1 ? "" : "es"}`}
            </ECPTypography>
            <IconBtn icon="KeyboardArrowUp" tip="Previous match (Shift+Enter)" onClick={() => goToMatch(-1)} disabled={!matchCount} />
            <IconBtn icon="KeyboardArrowDown" tip="Next match (Enter)" onClick={() => goToMatch(1)} disabled={!matchCount} />
          </>
        )}
      </ECPBox>

      {/* log: fills the remaining card height and scrolls inside it */}
      <ECPBox
        sx={{
          flex: 1,
          minHeight: 0,
          mx: 2.5,
          mb: 2.5,
          display: "flex",
          flexDirection: "column",
          border: `1px solid ${COLORS.border}`,
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <ECPBox
          id={LOG_VIEWPORT_ID}
          onScroll={onScroll}
          sx={{
            flex: 1,
            minHeight: 0,
            backgroundColor: "#fff",
            fontFamily: "'Roboto Mono', Consolas, 'Courier New', monospace",
            fontSize: 13,
            ...SCROLL_SX,
          }}
        >
          {!lines.length ? (
            <ECPBox sx={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ECPTypography sx={{ color: COLORS.muted, fontSize: 14 }}>
                {loading || isRunning ? "Waiting for job output..." : "No output available for this job"}
              </ECPTypography>
            </ECPBox>
          ) : (
            visible.map((l) => (
              <ECPBox
                key={l.n}
                id={`awx-line-${l.n}`}
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  minHeight: 22,
                  backgroundColor: l.n === activeLine ? "#FFF8E1" : l.isHeader ? "#F8FAFC" : "transparent",
                  "&:hover": { backgroundColor: "#F1F5F9" },
                }}
              >
                <ECPBox
                  sx={{
                    width: 76,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: 0.5,
                    pr: 1.5,
                    backgroundColor: COLORS.gutter,
                    color: COLORS.muted,
                    userSelect: "none",
                    alignSelf: "stretch",
                  }}
                >
                  {l.isHeader && (
                    <ECPMuiIcon
                      iconName={collapsed.has(l.n) ? "ChevronRight" : "ExpandMore"}
                      onClick={() => toggle(l.n)}
                      sx={{ fontSize: 18, cursor: "pointer" }}
                    />
                  )}
                  <ECPBox component="span">{l.n}</ECPBox>
                </ECPBox>
                <ECPBox
                  component="span"
                  sx={{
                    px: 1.5,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-all",
                    color: lineColor(l.text),
                    fontWeight: l.isHeader ? 600 : 400,
                    flex: 1,
                  }}
                >
                  <Highlight text={l.text || " "} term={search} active={l.n === activeLine} />
                </ECPBox>
              </ECPBox>
            ))
          )}
        </ECPBox>
      </ECPBox>
    </ECPBox>
  );
};

// ─── tab plumbing ───────────────────────────────────────────────────────────
function TabPanel(props: { children?: React.ReactNode; index: number; value: number }) {
  const { children, value, index, ...other } = props;
  return (
    <ECPBox
      sx={{ height: "100%" }}
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {/* overflow hidden (not auto): the cards inside scroll their own content,
          so this wrapper must not add a second scroll area / clip the card bottoms */}
      {value === index && <ECPBox sx={{ height: "100%", overflow: "hidden" }}>{children}</ECPBox>}
    </ECPBox>
  );
}

function primaryTabProps(index: number) {
  return { id: `tab-${index}`, "aria-controls": `tabpanel-${index}` };
}

// ─── page ───────────────────────────────────────────────────────────────────
export default function AwxJobHistoryDetails() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const jobId = id;

  type RootState = ReturnType<typeof store.getState>;

  const jobDetails = useSelector((state: RootState) => state?.awxJobHistoryReducer?.items?.jobDetails);
  const detailsLoading = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.status?.jobDetailsStatus === "loading"
  );
  const jobStdoutRaw = useSelector((state: RootState) => state?.awxJobHistoryReducer?.items?.jobStdout);
  const stdoutLoading = useSelector(
    (state: RootState) => state?.awxJobHistoryReducer?.status?.jobStdoutStatus === "loading"
  );
  const jobError = useSelector((state: RootState) => state?.awxJobHistoryReducer?.error);

  const jobStdout = useMemo(() => getStdoutText(jobStdoutRaw), [jobStdoutRaw]);

  // Single main tab: OVERVIEW now shows the Std Status view directly
  const [mainTab, setMainTab] = useState<number>(0);

  // true = details card hidden, output panel takes the whole content area
  const [fullscreen, setFullscreen] = useState(false);

  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error" | "info" | undefined;
  }>({ message: "", type: undefined });
  const alertTimer = useRef<any>(null);

  // Success/info auto-dismiss after 5s, errors after 60s
  const showAlert = (message: string, type: "success" | "error" | "info" = "info") => {
    if (alertTimer.current) clearTimeout(alertTimer.current);
    setAlert({ message, type });
    alertTimer.current = setTimeout(
      () => setAlert({ message: "", type: undefined }),
      type === "error" ? 60000 : 5000
    );
  };

  useEffect(() => {
    return () => {
      if (alertTimer.current) clearTimeout(alertTimer.current);
    };
  }, []);

  useEffect(() => {
    if (jobError) {
      showAlert(typeof jobError === "string" ? jobError : JSON.stringify(jobError), "error");
    }
  }, [jobError]);

  // Esc leaves fullscreen
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  // initial load (clear output left over from a previously viewed job)
  useEffect(() => {
    if (!jobId) return;
    dispatch(resetJobStdout());
    dispatch(fetchAwxJobDetails(Number(jobId)));
    dispatch(fetchAwxJobStdout(Number(jobId)));
    return () => {
      dispatch(resetJobStdout());
    };
  }, [dispatch, jobId]);

  // live polling: only while the job is still active
  const isRunning = ACTIVE_STATUSES.includes(String(jobDetails?.status || "").toLowerCase());

  useEffect(() => {
    if (!jobId || !isRunning) return;
    const timer = setInterval(() => {
      dispatch(fetchAwxJobDetails(Number(jobId)));
      dispatch(fetchAwxJobStdout({ job_id: Number(jobId), silent: true }));
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [dispatch, jobId, isRunning]);

  // one last fetch when the job flips from running to finished, so the tail isn't missed
  const wasRunning = useRef(false);
  useEffect(() => {
    if (wasRunning.current && !isRunning && jobId) {
      dispatch(fetchAwxJobStdout({ job_id: Number(jobId), silent: true }));
    }
    wasRunning.current = isRunning;
  }, [dispatch, jobId, isRunning]);

  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
  };

  const mainTabs = ["OVERVIEW"];

  return (
    <>
      {/* only block the page on the very first load, polling must not flash the backdrop */}
      <ECPBackdrop statusText="Loading..." open={detailsLoading && !jobDetails} />

      {alert.message && (
        <ECPGrid size={12} sx={{ p: 2 }}>
          <ECPAlert severity={alert.type || "info"} message={alert.message} showCloseButton={false} />
        </ECPGrid>
      )}

      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/IAC/job-history/${jobDetails?.name || jobId}`}
              onNavigate={() => navigate("/iac/job-history")}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Detail Section */}
      <ECPGrid
        size={12}
        sx={{
          alignItems: "stretch",
          backgroundColor: "#f5f5f5",
          marginLeft: { laptop: "-16px", desktop: "-24px", monitorL: "-24px", monitorXL: "-32px" },
          paddingLeft: { laptop: "16px", desktop: "24px", monitorL: "24px", monitorXL: "32px" },
          width: {
            laptop: "calc(100% + 16px)",
            desktop: "calc(100% + 24px)",
            monitorL: "calc(100% + 24px)",
            monitorXL: "calc(100% + 32px)",
          },
          marginTop: { laptop: "-16px", desktop: "-16px", monitorL: "-24px", monitorXL: "-24px" },
          // NOTE: if the card bottoms are still clipped, increase this offset (e.g. 230px - 250px)
          height: "calc(100vh - 205px)",
          overflow: "hidden",
          fontFamily: "poppins",
        }}
      >
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          {/* Main vertical tabs */}
          <ECPGrid
            size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: { laptop: "16px", desktop: "16px", monitorL: "24px", monitorXL: "24px" },
            }}
          >
            <ECPDynamicTabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical"
              sx={{ height: "100%" }}
            >
              {mainTabs.map((label, index) => (
                <ECPDynamicTab
                  key={index}
                  label={label}
                  {...primaryTabProps(index)}
                  sx={{
                    justifyContent: "flex-start",
                    alignItems: "stretch",
                    marginBottom: "4px",
                    borderRadius: "4px 0 0 4px",
                    textTransform: "none",
                    textAlign: "left",
                  }}
                />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>

          {/* Content area */}
          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: "100%" }}>
            {/* OVERVIEW = Std Status view: details card + live output, equal height,
                each card scrolls its own content internally.
                In fullscreen the details column animates to 0fr (and the gap to 0)
                so the output panel grows to fill the whole content area. */}
            <TabPanel value={mainTab} index={0}>
              <ECPBox
                sx={{
                  display: "grid",
                  gridTemplateColumns: fullscreen ? "0fr 1fr" : "1fr 2fr",
                  // single bounded row: it can never grow taller than the container,
                  // so the cards are never pushed past the bottom edge and clipped
                  gridTemplateRows: "minmax(0, 1fr)",
                  columnGap: fullscreen ? 0 : "10px",
                  transition: `grid-template-columns ${LAYOUT_ANIM_MS}ms ${LAYOUT_EASING}, column-gap ${LAYOUT_ANIM_MS}ms ${LAYOUT_EASING}`,
                  height: "100%",
                  boxSizing: "border-box",
                  p: 2,
                  pt: { laptop: "16px", desktop: "16px", monitorL: "24px", monitorXL: "24px" },
                  "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                }}
              >
                {/* details column: clipped while it collapses, content keeps its width so it doesn't reflow */}
                <ECPBox
                  aria-hidden={fullscreen}
                  sx={{
                    minHeight: 0,
                    minWidth: 0,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    // overflow:hidden clips the card's box-shadow, so give the shadow room to
                    // render inside the clip box and cancel the extra space with a negative margin
                    padding: "6px",
                    margin: "-6px",
                    opacity: fullscreen ? 0 : 1,
                    pointerEvents: fullscreen ? "none" : "auto",
                    transition: `opacity ${LAYOUT_ANIM_MS}ms ${LAYOUT_EASING}`,
                    "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                  }}
                >
                  <JobDetailsCard jobDetails={jobDetails} />
                </ECPBox>
                <ECPBox sx={{ minHeight: 0, minWidth: 0, display: "flex", flexDirection: "column", zIndex: 1 }}>
                  <StdStatusPanel
                    jobDetails={jobDetails}
                    stdout={jobStdout}
                    isRunning={isRunning}
                    loading={stdoutLoading}
                    isFullscreen={fullscreen}
                    onToggleFullscreen={() => setFullscreen((p) => !p)}
                  />
                </ECPBox>
              </ECPBox>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
}