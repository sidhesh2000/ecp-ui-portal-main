import { ECPBox, ECPGrid, ECPTypography, ECPMuiIcon, ECPSkeleton } from 'ecp-design-system';
// import './db-dashboard.scss';
import { useNavigate } from "react-router-dom";
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import {
    fetchDbDashboardSummary,
    resetAllState
} from "../../../slices/db-dashboard-slice";

/* -------------------------------------------------------------------------- */
/*  Animation helpers                                                          */
/* -------------------------------------------------------------------------- */

// Keyframes are injected once as a <style> tag in <head>. This is more reliable
// than putting @keyframes inside `sx` (which depends on how ECPBox forwards sx).
const KEYFRAMES_ID = 'db-dashboard-keyframes';
const KEYFRAMES_CSS = `
@keyframes db-fade-up { from { opacity: 0; transform: translateY(22px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes db-slide-in { from { opacity: 0; transform: translateX(-14px); } to { opacity: 1; transform: translateX(0); } }
@keyframes db-reveal { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes db-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

/* counter: each number rolls up into place; final number lands with a pop */
@keyframes db-tick { from { opacity: 0; transform: translateY(75%); } to { opacity: 1; transform: translateY(0); } }
@keyframes db-land { 0% { transform: scale(1); } 40% { transform: scale(1.28); } 70% { transform: scale(0.94); } 100% { transform: scale(1); } }

/* quick link icon hover animations */
@keyframes db-icon-bounce { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-7px); } 70% { transform: translateY(1px); } }
@keyframes db-icon-rise { 0% { transform: translateY(0); } 45% { transform: translateY(-9px); } 100% { transform: translateY(0); } }
@keyframes db-icon-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .db-root, .db-root * { animation: none !important; transition: none !important; }
}
`;

const useInjectKeyframes = () => {
    useLayoutEffect(() => {
        if (typeof document === 'undefined') return;
        if (document.getElementById(KEYFRAMES_ID)) return;
        const el = document.createElement('style');
        el.id = KEYFRAMES_ID;
        el.textContent = KEYFRAMES_CSS;
        document.head.appendChild(el);
    }, []);
};

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

// Staggered entrance
const enter = (delayMs = 0) => ({
    animation: `db-fade-up 0.6s ${EASE} ${delayMs}ms both`,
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
        if (typeof target !== 'number' || target <= 0) return;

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
    if (typeof value === 'number' && value >= 0 && value < 10) {
        return String(value).padStart(2, '0');
    }
    return value ?? 0;
};

// Numbers count up (and are padded); text such as "-1" stays as is
const CountUp: React.FC<{ value: any; delay?: number; sx?: any }> = ({ value, delay = 0, sx }) => {
    const { val, done } = useCountUp(value, delay);
    const isNum = typeof value === 'number';
    const display = isNum ? formatValue(val) : value;
    const roll = isNum && value <= 100; // odometer roll only for small counts (keeps big ones smooth)

    let animation = 'none';
    if (isNum && done && value > 0) animation = `db-land 0.55s ${EASE} both`;
    else if (isNum && roll && val > 0) animation = `db-tick 0.18s ease-out both`;

    return (
        <ECPTypography
            // new key on every step -> restarts the roll animation for each number
            key={done ? 'done' : val}
            component="span"
            sx={{ display: 'inline-block', ...sx, animation }}
        >
            {display}
        </ECPTypography>
    );
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                  */
/* -------------------------------------------------------------------------- */

const DbDashboard = () => {
    useInjectKeyframes();

    const dispatch = useDispatch();
    const navigate = useNavigate();

    type RootState = ReturnType<typeof store.getState>;

    const dashboardSummary = useSelector((state: RootState) => state.dbDashboardReducer?.dashboardSummary?.data);
    const dashboardSummaryStatus = useSelector((state: RootState) => state.dbDashboardReducer?.dashboardSummaryStatus);

    const instanceSummary = dashboardSummary?.instance;
    const backupSummary = dashboardSummary?.backup;
    const ramSummary = dashboardSummary?.ram;
    const volumeSummary = dashboardSummary?.volume;

    // Get selected project
    const selectedProject = useSelector(
        (state: RootState) => state?.loginReducer?.items?.selected_project
    );

    const isLoading = (status?: string) => status === 'idle' || status === 'loading';

    // `hover` is applied to the icon wrapper (.db-ql-icon) when the card is hovered.
    // Use `animation` for keyframe effects, `transform` for a smooth transition both ways.
    const dbQuickLinks = [
        {
            id: '1',
            title: 'Overview',
            iconName: 'Hub',
            bgColor: '#FFEBDE',
            iconColor: '#F48E40',
            link: '/database/Overview',
            hover: { animation: `db-icon-spin 0.7s ${EASE}` }
        },
        {
            id: '2',
            title: 'DB Instance',
            iconName: 'Dns',
            bgColor: '#DEF0FF',
            iconColor: '#4147D5',
            link: '/database/instance-lists',
            hover: { animation: `db-icon-bounce 0.6s ${EASE}` }
        },

        {
            id: '3',
            title: 'DB Backup',
            iconName: 'CloudUpload',
            bgColor: '#DEFFE2',
            iconColor: '#1C9A2A',
            link: '/database/database-backups',
            hover: { animation: `db-icon-rise 0.6s ${EASE}` }
        },
        {
            id: '4',
            title: 'DB Configuration Group',
            iconName: 'Settings',
            bgColor: '#EFD3F2',
            iconColor: '#8B3397',
            link: '/database/config-groups',
            hover: { transform: 'rotate(90deg) scale(1.15)' }
        }
    ];

    // REFRESH DASHBOARD DATA WHEN PROJECT CHANGES
    useEffect(() => {
        if (!selectedProject?.id) return;
        dispatch(resetAllState());
    }, [selectedProject?.id, dispatch]);

    useEffect(() => {
        if (dashboardSummaryStatus === 'idle') {
            dispatch(fetchDbDashboardSummary({ refresh: false }));
        }
    }, [dashboardSummaryStatus, dispatch]);

    const refreshDashboardSummary = () => {
        dispatch(fetchDbDashboardSummary({ refresh: true }));
    };

    // Converts MB to GB and rounds to a whole number (16384 -> 16)
    const mbToGb = (value: any) => {
        const num = Number(value);
        return Number.isFinite(num) ? Math.round(num / 1024) : value;
    };

    // Values stay raw numbers here; <CountUp> animates + pads them
    const buildSummaryRows = (
        summaryData: any,
        accentColor: string,
        convertToGb: boolean = false,
        unitOverride?: string
    ) => {
        const rawInUse = summaryData?.in_use ?? 0;
        const rawReserved = summaryData?.reserved ?? 0;
        const rawLimit = summaryData?.limit;
        const isNoLimit = rawLimit === -1 || rawLimit === undefined || rawLimit === null;

        const inUse = convertToGb ? mbToGb(rawInUse) : rawInUse;
        const reserved = convertToGb ? mbToGb(rawReserved) : rawReserved;
        // Don't convert the "no limit" value (-1)
        const limit = convertToGb && !isNoLimit ? mbToGb(rawLimit) : rawLimit;

        // Unit priority: RAM conversion -> explicit override (Volume) -> unit from API
        const unit = convertToGb ? 'GB' : (unitOverride ?? summaryData?.unit ?? '');

        return [
            { label: 'In Use', value: inUse, unit, color: accentColor },
            { label: 'Reserved', value: reserved, unit, color: '#1A1A1A' },
            {
                label: 'Limit',
                value: isNoLimit ? '-1' : limit,
                unit,
                color: '#0288D1',
                noLimitText: isNoLimit ? 'no limit' : ''
            }
        ];
    };

    const dbSummaryCards = [
        {
            key: 'backup',
            title: 'Backups',
            data: backupSummary,
            status: dashboardSummaryStatus,
            accentColor: '#3D5AFE',
            convertToGb: false,
            unitOverride: undefined as string | undefined
        },
        {
            key: 'instance',
            title: 'Instance',
            data: instanceSummary,
            status: dashboardSummaryStatus,
            accentColor: '#F08A3C',
            convertToGb: false,
            unitOverride: undefined as string | undefined
        },
        {
            key: 'ram',
            title: 'RAM',
            data: ramSummary,
            status: dashboardSummaryStatus,
            accentColor: '#2E9E2E',
            convertToGb: true,   // MB -> GB, rounded (RAM only)
            unitOverride: undefined as string | undefined
        },
        {
            key: 'volume',
            title: 'Volume',
            data: volumeSummary,
            status: dashboardSummaryStatus,
            accentColor: '#9B3FC2',
            convertToGb: false,
            unitOverride: 'GB'   // show GB label only, no conversion
        }
    ];

    return (
        <ECPBox className="db-root" sx={{ padding: "0px 15px 15px 25px" }}>
            {/* ===== Breadcrumb ===== */}
            <ECPBox
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '15px 6px 8px 6px',
                    animation: `db-slide-in 0.5s ${EASE} both`
                }}
            >
                <ECPTypography sx={{ color: '#8A8A8A', fontSize: '14px' }}>
                    Database&nbsp;/&nbsp;Overview
                </ECPTypography>
            </ECPBox>

            {/* ===== Quick Links heading ===== */}
            <ECPGrid container sx={{ alignItems: 'center', padding: "6px", ...enter(40) }}>
                <ECPGrid size={10}>
                    <ECPTypography style={{
                        fontFamily: 'Poppins !important',
                        fontWeight: 600,
                        fontSize: '24px',
                        lineHeight: '100%',
                        letterSpacing: '0%'
                    }}>
                        Quick Links
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid size={2} textAlign={'end'}>
                    <ECPMuiIcon
                        iconName='Refresh'
                        onClick={refreshDashboardSummary}
                        sx={{
                            cursor: 'pointer',
                            color: '#6B6B6B',
                            transition: `transform .4s ${EASE}, color .3s`,
                            // spins continuously while the dashboard is loading / refreshing
                            animation: isLoading(dashboardSummaryStatus) ? 'db-spin 0.9s linear infinite' : 'none',
                            '&:hover': { color: '#3D5AFE', transform: 'rotate(180deg)' },
                            '&:active': { transform: 'rotate(360deg) scale(0.85)' }
                        }}
                    />
                </ECPGrid>
            </ECPGrid>
            <ECPBox
                sx={{
                    borderBottom: '1px solid #E7E7E7',
                    marginBottom: '20px',
                    transformOrigin: 'left',
                    animation: `db-reveal 0.8s ${EASE} 80ms both`
                }}
            />

            {/* ===== Quick Links cards ===== */}

            <ECPGrid container spacing={2}>
                {
                    dbQuickLinks.map((qlink, i) => {
                        return (
                            <ECPGrid size={3} key={qlink.id} sx={enter(100 + i * 80)}>
                                <ECPBox
                                    className='db-quick-links-container'
                                    onClick={() => navigate(qlink.link)}
                                    sx={{
                                        background: qlink.bgColor,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '14px',
                                        padding: '0 20px',
                                        height: '96px',
                                        borderRadius: '10px',
                                        cursor: 'pointer',
                                        // soft lift + shadow, per-icon hover effect, title nudges right
                                        transition: `transform .3s ${EASE}, box-shadow .3s ${EASE}`,
                                        '&:hover': {
                                            transform: 'translateY(-3px)',
                                            boxShadow: `0 10px 20px -10px ${qlink.iconColor}77`
                                        },
                                        '&:active': { transform: 'translateY(-1px) scale(0.98)' },
                                        // each icon runs its own effect (spin / bounce / rise / turn)
                                        '&:hover .db-ql-icon': qlink.hover,
                                        '&:hover > :last-of-type': { transform: 'translateX(4px)' }
                                    }}
                                >
                                    {/* wrapper carries the animation, so it works even if ECPMuiIcon doesn't forward it to the svg */}
                                    <ECPBox
                                        className="db-ql-icon"
                                        sx={{
                                            display: 'inline-flex',
                                            lineHeight: 0,
                                            flexShrink: 0,
                                            transformOrigin: '50% 50%',
                                            transition: `transform .3s ${EASE}`
                                        }}
                                    >
                                        <ECPMuiIcon
                                            iconName={qlink.iconName}
                                            sx={{ fontSize: '32px', color: qlink.iconColor }}
                                        />
                                    </ECPBox>
                                    <ECPTypography
                                        sx={{
                                            color: '#1A1A1A',
                                            fontWeight: 600,
                                            fontSize: '15px',
                                            fontFamily: "poppins !important",
                                            transition: `transform .3s ${EASE}`
                                        }}
                                    >
                                        {qlink.title}
                                    </ECPTypography>
                                </ECPBox>
                            </ECPGrid>
                        )
                    })
                }
            </ECPGrid>

            {/* ===== Summary heading (separates Summary cards from Quick Links) ===== */}
            <ECPGrid container sx={{ alignItems: 'center', padding: "6px", marginTop: "32px", ...enter(260) }}>
                <ECPGrid size={12}>
                    <ECPTypography style={{
                        fontFamily: 'Poppins !important',
                        fontWeight: 600,
                        fontSize: '24px',
                        lineHeight: '100%',
                        letterSpacing: '0%'
                    }}>
                        Summary
                    </ECPTypography>
                </ECPGrid>
            </ECPGrid>
            <ECPBox
                sx={{
                    borderBottom: '1px solid #E7E7E7',
                    marginBottom: '7px',
                    transformOrigin: 'left',
                    animation: `db-reveal 0.8s ${EASE} 300ms both`
                }}
            />

            {/* ===== Summary cards ===== */}

            <ECPGrid
                container
                spacing={2}
                sx={{ marginTop: "10px" }}
                role="status"
                aria-live="polite"
                aria-busy={isLoading(dashboardSummaryStatus)}
            >

                {
                    dbSummaryCards.map((card, index) => {
                        const loading = isLoading(card.status);
                        const rows = buildSummaryRows(card.data, card.accentColor, card.convertToGb, card.unitOverride);

                        return (
                            <ECPGrid size={3} key={card.key} sx={enter(340 + index * 90)}>
                                <ECPBox
                                    sx={{
                                        background: index % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                                        border: index % 2 === 0 ? "1px solid #EEEEEE" : "",
                                        borderRadius: '10px',
                                        padding: '18px',
                                        marginTop: '13px',
                                        boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.08)'   // lighter shadow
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
                                                animation: `db-slide-in 0.45s ${EASE} both`
                                            }}
                                        >
                                            {card.title}
                                        </ECPTypography>
                                    )}

                                    {
                                        rows.map((row, rIdx) => {
                                            // tiny stagger only - rows and counters start right when data arrives
                                            const rowDelay = rIdx * 70;

                                            return (
                                                <ECPBox
                                                    key={row.label}
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        marginTop: '18px',
                                                        animation: loading
                                                            ? 'none'
                                                            : `db-slide-in 0.4s ${EASE} ${rowDelay}ms both`
                                                    }}
                                                >
                                                    <ECPTypography sx={{ color: '#6B6B6B', fontSize: '14px' }}>
                                                        {row.label}
                                                    </ECPTypography>

                                                    {loading ? (
                                                        <ECPSkeleton animation="wave" width={'110px'} height={'42px'} />
                                                    ) : (
                                                        <ECPBox
                                                            sx={{
                                                                border: '1px solid #E0E0E0',
                                                                borderRadius: '6px',
                                                                background: '#fff',
                                                                padding: '8px 14px',
                                                                minWidth: '100px',
                                                                textAlign: 'right',
                                                                overflow: 'hidden'
                                                            }}
                                                        >
                                                            <CountUp
                                                                value={row.value}
                                                                delay={rowDelay}
                                                                sx={{
                                                                    fontSize: '22px',
                                                                    fontWeight: 700,
                                                                    color: row.color,
                                                                    fontFamily: "poppins !important",
                                                                    fontVariantNumeric: 'tabular-nums'
                                                                }}
                                                            />
                                                            {row.noLimitText ? (
                                                                <ECPTypography
                                                                    component="span"
                                                                    sx={{ fontSize: '13px', color: row.color, marginLeft: '4px', fontFamily: "poppins !important" }}
                                                                >
                                                                    {row.noLimitText}
                                                                </ECPTypography>
                                                            ) : row.unit ? (
                                                                <ECPTypography
                                                                    component="span"
                                                                    sx={{ fontSize: '13px', color: row.color, marginLeft: '4px', fontFamily: "poppins !important" }}
                                                                >
                                                                    {row.unit}
                                                                </ECPTypography>
                                                            ) : null}
                                                        </ECPBox>
                                                    )}
                                                </ECPBox>
                                            )
                                        })
                                    }
                                </ECPBox>
                            </ECPGrid>
                        )
                    })
                }
            </ECPGrid>
        </ECPBox>
    )
}

export default DbDashboard;