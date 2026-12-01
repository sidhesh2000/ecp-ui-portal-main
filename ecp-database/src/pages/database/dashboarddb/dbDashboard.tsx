import { ECPBox, ECPGrid, ECPTypography, ECPMuiIcon, ECPSkeleton } from 'ecp-design-system';
// import './db-dashboard.scss';
import { useNavigate } from "react-router-dom";
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import {
    fetchDbDashboardSummary,
    resetAllState
} from "../../../slices/db-dashboard-slice";

const DbDashboard = () => {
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

    const dbQuickLinks = [
        {
            id: '1',
            title: 'DB Instance',
            iconName: 'Dns',
            bgColor: '#DEF0FF',
            iconColor: '#4147D5',
            link: '/database/db-instance-lists'
        },
        {
            id: '2',
            title: 'DB Cluster',
            iconName: 'Hub',
            bgColor: '#FFEBDE',
            iconColor: '#F48E40',
            link: '/database/clusters'
        },
        {
            id: '3',
            title: 'DB Backup',
            iconName: 'CloudUpload',
            bgColor: '#DEFFE2',
            iconColor: '#1C9A2A',
            link: '/database/db-backups'
        },
        {
            id: '4',
            title: 'DB Configuration Group',
            iconName: 'Settings',
            bgColor: '#EFD3F2',
            iconColor: '#8B3397',
            link: '/database/db-config-groups'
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

    // Pads single-digit values to match "04" / "03" / "00" style in the design
    const formatValue = (value: any) => {
        if (typeof value === 'number' && value >= 0 && value < 10) {
            return String(value).padStart(2, '0');
        }
        return value ?? 0;
    };

    const buildSummaryRows = (summaryData: any, accentColor: string) => {
        const inUse = summaryData?.in_use ?? 0;
        const reserved = summaryData?.reserved ?? 0;
        const limit = summaryData?.limit;
        const unit = summaryData?.unit ?? '';
        const isNoLimit = limit === -1 || limit === undefined || limit === null;

        return [
            { label: 'In Use', value: formatValue(inUse), unit, color: accentColor },
            { label: 'Reserved', value: formatValue(reserved), unit, color: '#1A1A1A' },
            {
                label: 'Limit',
                value: isNoLimit ? '-1' : formatValue(limit),
                unit,
                color: '#0288D1',
                noLimitText: isNoLimit ? 'no limit' : ''
            }
        ];
    };

    const dbSummaryCards = [
        {
            key: 'backup',
            title: 'Backup Summary',
            data: backupSummary,
            status: dashboardSummaryStatus,
            accentColor: '#3D5AFE'
        },
        {
            key: 'instance',
            title: 'Instance Summary',
            data: instanceSummary,
            status: dashboardSummaryStatus,
            accentColor: '#F08A3C'
        },
        {
            key: 'ram',
            title: 'RAM',
            data: ramSummary,
            status: dashboardSummaryStatus,
            accentColor: '#2E9E2E'
        },
        {
            key: 'volume',
            title: 'Volume',
            data: volumeSummary,
            status: dashboardSummaryStatus,
            accentColor: '#9B3FC2'
        }
    ];

    return (
        <ECPBox sx={{ padding: "0px 15px 15px 25px" }}>
            {/* ===== Breadcrumb ===== */}
            <ECPBox sx={{ display: 'flex', alignItems: 'center', padding: '15px 6px 8px 6px' }}>
                <ECPTypography sx={{ color: '#8A8A8A', fontSize: '14px' }}>
                    Database&nbsp;/&nbsp;Overview
                </ECPTypography>
            </ECPBox>

            {/* ===== Quick Links heading ===== */}
            <ECPGrid container sx={{ alignItems: 'center', padding: "6px" }}>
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
                        sx={{ cursor: 'pointer', color: '#6B6B6B' }}
                    />
                </ECPGrid>
            </ECPGrid>
            <ECPBox sx={{ borderBottom: '1px solid #E7E7E7', marginBottom: '20px' }} />

            {/* ===== Quick Links cards ===== */}
            <ECPGrid container spacing={2}>
                {
                    dbQuickLinks.map((qlink) => {
                        return (
                            <ECPGrid size={3} key={qlink.id}>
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
                                        
                                    }}
                                >
                                    <ECPMuiIcon
                                        iconName={qlink.iconName}
                                        sx={{ fontSize: '32px', color: qlink.iconColor }}
                                    />
                                    <ECPTypography sx={{ color: '#1A1A1A', fontWeight: 600, fontSize: '15px',fontFamily:"poppins !important" }}>
                                        {qlink.title}
                                    </ECPTypography>
                                </ECPBox>
                            </ECPGrid>
                        )
                    })
                }
            </ECPGrid>

            {/* ===== Summary cards ===== */}
            <ECPGrid size={10}>
                    <ECPTypography style={{
    fontFamily: 'Poppins !important',
    fontWeight: 600,
    fontSize: '24px',
    lineHeight: '100%',
    letterSpacing: '0%'
}}>
                        OVERVIEW
                    </ECPTypography>
                </ECPGrid>
            <ECPGrid
    container
    spacing={2}
    sx={{ marginTop: "10px" }}
    role="status"
    aria-live="polite"
    aria-busy={isLoading(dashboardSummaryStatus)}
>
    {
        dbSummaryCards.map((card, index) => {  // Added index parameter
            const loading = isLoading(card.status);
            const rows = buildSummaryRows(card.data, card.accentColor);

            return (
                <ECPGrid size={3} key={card.key}>
                    <ECPBox
                        sx={{
                            background: index % 2 === 0 ? '#FFFFFF' : '#F8FAFC',  // Using index from map
                            border:index % 2 === 0 ? "1px solid #EEEEEE":"",
                            borderRadius: '10px',
                            padding: '18px',
                            marginTop: '13px'
                        }}
                    >
                        {loading ? (
                            <ECPSkeleton animation="wave" headerLine />
                        ) : (
                            <ECPTypography sx={{ fontSize: "17px", fontWeight: 700, marginBottom: "18px", fontFamily:"poppins !important" }}>
                                {card.title}
                            </ECPTypography>
                        )}

                        {
                            rows.map((row) => (
                                <ECPBox
                                    key={row.label}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        marginTop: '18px'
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
                                                textAlign: 'right'
                                            }}
                                        >
                                            <ECPTypography
                                                component="span"
                                                sx={{ fontSize: '22px', fontWeight: 700, color: row.color,fontFamily:"poppins !important" }}
                                            >
                                                {row.value}
                                            </ECPTypography>
                                            {row.noLimitText ? (
                                                <ECPTypography
                                                    component="span"
                                                    sx={{ fontSize: '13px', color: row.color, marginLeft: '4px', fontFamily:"poppins !important" }}
                                                >
                                                    {row.noLimitText}
                                                </ECPTypography>
                                            ) : row.unit ? (
                                                <ECPTypography
                                                    component="span"
                                                    sx={{ fontSize: '13px', color: row.color, marginLeft: '4px',fontFamily:"poppins !important" }}
                                                >
                                                    {row.unit}
                                                </ECPTypography>
                                            ) : null}
                                        </ECPBox>
                                    )}
                                </ECPBox>
                            ))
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