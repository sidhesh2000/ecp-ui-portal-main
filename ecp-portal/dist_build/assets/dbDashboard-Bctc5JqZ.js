import { i as importShared } from './_virtual___federation_fn_import-Rctizy0a.js';
import { r as resetAllState, f as fetchDbDashboardSummary, _ as __federation_method_getRemote } from './db-dashboard-slice-C6um3ay_.js';
import { j as jsxRuntimeExports, a as ECPBox, b as ECPTypography, c as ECPGrid, f as ECPMuiIcon, d as ECPSkeleton } from './index.es-Ddyt1sYM.js';

const {useNavigate} = await importShared('react-router-dom');

const {useEffect} = await importShared('react');

const __federation_var_ecpstoreAppProvider = await __federation_method_getRemote("ecp-store" , "./AppProvider");
 let {useDispatch,useSelector} = __federation_var_ecpstoreAppProvider;
const __federation_var_ecpstorestore = await __federation_method_getRemote("ecp-store" , "./store");
 let {store} = __federation_var_ecpstorestore;
const DbDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dashboardSummary = useSelector((state) => state.dbDashboardReducer?.dashboardSummary?.data);
  const dashboardSummaryStatus = useSelector((state) => state.dbDashboardReducer?.dashboardSummaryStatus);
  const instanceSummary = dashboardSummary?.instance;
  const backupSummary = dashboardSummary?.backup;
  const ramSummary = dashboardSummary?.ram;
  const volumeSummary = dashboardSummary?.volume;
  const selectedProject = useSelector(
    (state) => state?.loginReducer?.items?.selected_project
  );
  const isLoading = (status) => status === "idle" || status === "loading";
  const dbQuickLinks = [
    {
      id: "1",
      title: "Overview",
      iconName: "Hub",
      bgColor: "#FFEBDE",
      iconColor: "#F48E40",
      link: "/database/Overview"
    },
    {
      id: "2",
      title: "DB Instance",
      iconName: "Dns",
      bgColor: "#DEF0FF",
      iconColor: "#4147D5",
      link: "/database/instance-lists"
    },
    {
      id: "3",
      title: "DB Backup",
      iconName: "CloudUpload",
      bgColor: "#DEFFE2",
      iconColor: "#1C9A2A",
      link: "/database/database-backups"
    },
    {
      id: "4",
      title: "DB Configuration Group",
      iconName: "Settings",
      bgColor: "#EFD3F2",
      iconColor: "#8B3397",
      link: "/database/config-groups"
    }
  ];
  useEffect(() => {
    if (!selectedProject?.id) return;
    dispatch(resetAllState());
  }, [selectedProject?.id, dispatch]);
  useEffect(() => {
    if (dashboardSummaryStatus === "idle") {
      dispatch(fetchDbDashboardSummary({ refresh: false }));
    }
  }, [dashboardSummaryStatus, dispatch]);
  const refreshDashboardSummary = () => {
    dispatch(fetchDbDashboardSummary({ refresh: true }));
  };
  const formatValue = (value) => {
    if (typeof value === "number" && value >= 0 && value < 10) {
      return String(value).padStart(2, "0");
    }
    return value ?? 0;
  };
  const buildSummaryRows = (summaryData, accentColor) => {
    const inUse = summaryData?.in_use ?? 0;
    const reserved = summaryData?.reserved ?? 0;
    const limit = summaryData?.limit;
    const unit = summaryData?.unit ?? "";
    const isNoLimit = limit === -1 || limit === void 0 || limit === null;
    return [
      { label: "In Use", value: formatValue(inUse), unit, color: accentColor },
      { label: "Reserved", value: formatValue(reserved), unit, color: "#1A1A1A" },
      {
        label: "Limit",
        value: isNoLimit ? "-1" : formatValue(limit),
        unit,
        color: "#0288D1",
        noLimitText: isNoLimit ? "no limit" : ""
      }
    ];
  };
  const dbSummaryCards = [
    {
      key: "backup",
      title: "Backup Summary",
      data: backupSummary,
      status: dashboardSummaryStatus,
      accentColor: "#3D5AFE"
    },
    {
      key: "instance",
      title: "Instance Summary",
      data: instanceSummary,
      status: dashboardSummaryStatus,
      accentColor: "#F08A3C"
    },
    {
      key: "ram",
      title: "RAM",
      data: ramSummary,
      status: dashboardSummaryStatus,
      accentColor: "#2E9E2E"
    },
    {
      key: "volume",
      title: "Volume",
      data: volumeSummary,
      status: dashboardSummaryStatus,
      accentColor: "#9B3FC2"
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(ECPBox, { sx: { padding: "0px 15px 15px 25px" }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(ECPBox, { sx: { display: "flex", alignItems: "center", padding: "15px 6px 8px 6px" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(ECPTypography, { sx: { color: "#8A8A8A", fontSize: "14px" }, children: "Database / Overview" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(ECPGrid, { container: true, sx: { alignItems: "center", padding: "6px" }, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(ECPGrid, { size: 10, children: /* @__PURE__ */ jsxRuntimeExports.jsx(ECPTypography, { style: {
        fontFamily: "Poppins !important",
        fontWeight: 600,
        fontSize: "24px",
        lineHeight: "100%",
        letterSpacing: "0%"
      }, children: "Quick Links" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ECPGrid, { size: 2, textAlign: "end", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        ECPMuiIcon,
        {
          iconName: "Refresh",
          onClick: refreshDashboardSummary,
          sx: { cursor: "pointer", color: "#6B6B6B" }
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ECPBox, { sx: { borderBottom: "1px solid #E7E7E7", marginBottom: "20px" } }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ECPGrid, { container: true, spacing: 2, children: dbQuickLinks.map((qlink) => {
      return /* @__PURE__ */ jsxRuntimeExports.jsx(ECPGrid, { size: 3, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        ECPBox,
        {
          className: "db-quick-links-container",
          onClick: () => navigate(qlink.link),
          sx: {
            background: qlink.bgColor,
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "0 20px",
            height: "96px",
            borderRadius: "10px",
            cursor: "pointer"
          },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ECPMuiIcon,
              {
                iconName: qlink.iconName,
                sx: { fontSize: "32px", color: qlink.iconColor }
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ECPTypography, { sx: { color: "#1A1A1A", fontWeight: 600, fontSize: "15px", fontFamily: "poppins !important" }, children: qlink.title })
          ]
        }
      ) }, qlink.id);
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ECPGrid,
      {
        container: true,
        spacing: 2,
        sx: { marginTop: "10px" },
        role: "status",
        "aria-live": "polite",
        "aria-busy": isLoading(dashboardSummaryStatus),
        children: dbSummaryCards.map((card, index) => {
          const loading = isLoading(card.status);
          const rows = buildSummaryRows(card.data, card.accentColor);
          return /* @__PURE__ */ jsxRuntimeExports.jsx(ECPGrid, { size: 3, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            ECPBox,
            {
              sx: {
                background: index % 2 === 0 ? "#FFFFFF" : "#F8FAFC",
                // Using index from map
                border: index % 2 === 0 ? "1px solid #EEEEEE" : "",
                borderRadius: "10px",
                padding: "18px",
                marginTop: "13px"
              },
              children: [
                loading ? /* @__PURE__ */ jsxRuntimeExports.jsx(ECPSkeleton, { animation: "wave", headerLine: true }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ECPTypography, { sx: { fontSize: "17px", fontWeight: 700, marginBottom: "18px", fontFamily: "poppins !important" }, children: card.title }),
                rows.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  ECPBox,
                  {
                    sx: {
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: "18px"
                    },
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ECPTypography, { sx: { color: "#6B6B6B", fontSize: "14px" }, children: row.label }),
                      loading ? /* @__PURE__ */ jsxRuntimeExports.jsx(ECPSkeleton, { animation: "wave", width: "110px", height: "42px" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        ECPBox,
                        {
                          sx: {
                            border: "1px solid #E0E0E0",
                            borderRadius: "6px",
                            background: "#fff",
                            padding: "8px 14px",
                            minWidth: "100px",
                            textAlign: "right"
                          },
                          children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              ECPTypography,
                              {
                                component: "span",
                                sx: { fontSize: "22px", fontWeight: 700, color: row.color, fontFamily: "poppins !important" },
                                children: row.value
                              }
                            ),
                            row.noLimitText ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                              ECPTypography,
                              {
                                component: "span",
                                sx: { fontSize: "13px", color: row.color, marginLeft: "4px", fontFamily: "poppins !important" },
                                children: row.noLimitText
                              }
                            ) : row.unit ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                              ECPTypography,
                              {
                                component: "span",
                                sx: { fontSize: "13px", color: row.color, marginLeft: "4px", fontFamily: "poppins !important" },
                                children: row.unit
                              }
                            ) : null
                          ]
                        }
                      )
                    ]
                  },
                  row.label
                ))
              ]
            }
          ) }, card.key);
        })
      }
    )
  ] });
};

export { DbDashboard as default };
