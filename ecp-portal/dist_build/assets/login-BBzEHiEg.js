import { i as importShared } from './_virtual___federation_fn_import-Rctizy0a.js';
import { _ as __federation_method_getRemote, b as __federation_method_unwrapDefault } from './db-dashboard-slice-C6um3ay_.js';
import { j as jsxRuntimeExports, E as ECPBackdrop, z as ECPPaper, I as ECPStack, b as ECPTypography, a as ECPBox, o as ECPAlert, J as ECPInput, q as ECPPasswordInput, K as ECPSubmitButton } from './index.es-Ddyt1sYM.js';
import { R as fetchPermission, V as fetchUserDetails } from './root-reducer-C4lwCjQu.js';
import { U as Utils, g as clearAllECPData } from './store-persistence-manager-C6-WBIep.js';

const sidevector = "/assets/loginMainvector1-Bt3__EoF.svg";

const vectorTopLogin = "/assets/Vector-Top-Login-CRSBOff_.png";

const vectorBottomLogin = "/assets/Vector-Bottom-Login-zoL0nmgA.png";

const EnterpriseLogo = "/assets/loginFormVector-BirqXNTP.svg";

const {useNavigate,useSearchParams} = await importShared('react-router-dom');

const __federation_var_ecpstorestore = await __federation_method_getRemote("ecp-store" , "./store");
 let {store} = __federation_var_ecpstorestore;
const __federation_var_ecpstoreAppProvider = await __federation_method_getRemote("ecp-store" , "./AppProvider");
 let {useDispatch,useSelector} = __federation_var_ecpstoreAppProvider;
const {useEffect,useState} = await importShared('react');
const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const storeData = useSelector((state) => state);
  const authData = storeData?.loginReducer?.items?.status;
  const loginResponse = storeData?.loginReducer?.items;
  const status = useSelector((state) => state.loginReducer.status);
  const logoutStatus = useSelector(
    (state) => state.logoutReducer.status
  );
  const permissionStatus = useSelector((state) => state.permissionCheckReducer.permissionStatus);
  const error = useSelector((state) => state.loginReducer.error);
  const [domain, setDomain] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorState, setErrorState] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState("error");
  const sessionMessage = searchParams?.get("message") ?? "";
  const isSessionExpired = sessionMessage === "session-expired";
  useEffect(() => {
    if (isSessionExpired) {
      setAlertMessage("Your session has expired. Please log in again.");
      setAlertSeverity("error");
      localStorage.clear();
      setTimeout(() => {
        setAlertMessage("");
      }, 8e3);
    }
  }, [isSessionExpired]);
  useEffect(() => {
    if (authData?.code === 401) {
      setAlertMessage("Invalid credentials");
      setAlertSeverity("error");
      setTimeout(() => {
        setAlertMessage("");
      }, 8e3);
    }
  }, [authData?.code, authData]);
  useEffect(() => {
    return () => {
      const routerContainerRef = document.getElementsByClassName("router-container");
      if (routerContainerRef.length > 0) {
        routerContainerRef[0].style.top = "113px";
      }
    };
  }, []);
  const [isInitialCleanupDone, setIsInitialCleanupDone] = useState(false);
  useEffect(() => {
    const performInitialCleanup = async () => {
      try {
        await clearAllECPData();
        setIsInitialCleanupDone(true);
      } catch (err) {
        console.warn("Failed to clear ECP data:", err);
        setIsInitialCleanupDone(true);
      }
    };
    performInitialCleanup();
  }, []);
  const fetchComputeList = async () => {
    await api.post("/nova/instances?refresh=false");
  };
  useEffect(() => {
    const routerContainerRef = document.getElementsByClassName("router-container");
    routerContainerRef[0].style.top = "0px";
    if (!isInitialCleanupDone) {
      return;
    }
    if (logoutStatus !== "succeeded" && status === "succeeded" && loginResponse?.username) {
      fetchComputeList();
      if (permissionStatus === "idle") {
        dispatch(fetchPermission());
      }
      if (permissionStatus === "succeeded") {
        navigate("/dashboard");
      }
    }
  }, [
    status,
    logoutStatus,
    authData,
    userName,
    password,
    isInitialCleanupDone,
    permissionStatus
  ]);
  if (!isInitialCleanupDone) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(ECPBackdrop, { open: true });
  }
  if (status === "failed") return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    "Error: ",
    error
  ] });
  const handleSubmit = (e) => {
    if (!userName || !password || !domain) {
      setAlertMessage("Please fill all required fields");
      setAlertSeverity("warning");
      setTimeout(() => {
        setAlertMessage("");
      }, 8e3);
      setErrorState(true);
      return;
    }
    if (e) {
      e.preventDefault();
    }
    const userObj = {
      username: userName,
      password,
      domain
    };
    dispatch(fetchUserDetails(userObj));
    setErrorState(false);
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "newlogin", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: vectorTopLogin, alt: "notcame", className: "loginTopVector" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "img",
        {
          src: vectorBottomLogin,
          alt: "notcame",
          className: "loginBottomVector"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "footer", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          "© ",
          (/* @__PURE__ */ new Date()).getFullYear(),
          " Tata Consultancy Services Limited"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "footer-separator", children: "|" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "footerLinks", href: "mailto:Alpha4.cloudsupport@tcs.com", children: "Support" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        ECPPaper,
        {
          elevation: 6,
          square: false,
          sx: {
            width: "902px",
            height: "494px",
            zIndex: 99,
            display: "flex",
            justifyContent: "space-between"
          },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              ECPStack,
              {
                spacing: "16px",
                sx: {
                  display: "flex",
                  flexDirection: "column",
                  width: "424px",
                  height: "417px",
                  padding: "38px 24px"
                },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "img",
                    {
                      src: EnterpriseLogo,
                      alt: "tcs-logo",
                      className: "EnterpriseLogo",
                      style: {
                        width: "231px",
                        height: "81.64px",
                        position: "relative"
                        // top: "0px",
                        // left: "-7px",
                      }
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    ECPTypography,
                    {
                      variant: "h6",
                      sx: {
                        width: "156px",
                        height: "30px",
                        fontweight: 500,
                        fontsize: "20px",
                        lineheight: "100%",
                        letterspacing: "0.15%",
                        textTransform: "capitalize"
                      },
                      children: "Welcome,"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ECPBox, { sx: { minHeight: "48px" }, children: alertMessage && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    ECPAlert,
                    {
                      showCloseButton: false,
                      sx: {
                        fontSize: "12px"
                      },
                      severity: alertSeverity,
                      message: alertMessage
                    }
                  ) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    ECPInput,
                    {
                      id: "outlined-basic-domain",
                      label: Utils.translate("portal.login.domain"),
                      value: domain,
                      error: errorState,
                      size: "small",
                      autoComplete: "off",
                      onChange: (e) => {
                        setAlertMessage("");
                        setDomain(e.target.value);
                      },
                      onFocus: () => {
                        setErrorState(false);
                        setAlertMessage("");
                      },
                      onKeyDown: handleKeyDown,
                      className: "login-formfields"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    ECPInput,
                    {
                      id: "outlined-basic-username",
                      label: Utils.translate("portal.login.username"),
                      value: userName,
                      error: errorState,
                      size: "small",
                      autoComplete: "off",
                      onChange: (e) => {
                        setUserName(e.target.value);
                        setAlertMessage("");
                      },
                      onFocus: () => {
                        setErrorState(false);
                        setAlertMessage("");
                      },
                      className: "login-formfields",
                      onKeyDown: handleKeyDown
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    ECPPasswordInput,
                    {
                      value: password,
                      id: "outlined-basic-password",
                      error: errorState,
                      className: "login-formfields",
                      size: "small",
                      autoComplete: "off",
                      onChange: (e) => {
                        setPassword(e.target.value);
                        setAlertMessage("");
                      },
                      onFocus: () => {
                        setErrorState(false);
                        setAlertMessage("");
                      },
                      label: Utils.translate("portal.login.password"),
                      onKeyDown: handleKeyDown
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    ECPSubmitButton,
                    {
                      variant: "contained",
                      label: Utils.translate("portal.login.loginButton"),
                      onClick: handleSubmit,
                      className: "btn btn-primary",
                      onKeyDown: handleKeyDown,
                      size: "large",
                      sx: {
                        width: "100% !important",
                        "& .MuiButtonBase-root": {
                          width: "100% !important"
                        }
                      }
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ECPBox,
              {
                sx: {
                  width: "395px",
                  height: "494px",
                  position: "relative"
                  //right:"18px",
                },
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "img",
                  {
                    src: sidevector,
                    alt: "tcs-logo",
                    className: "SideVectore"
                  }
                )
              }
            )
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ECPBackdrop, { open: status === "loading" || permissionStatus === "loading" ? true : false })
  ] });
};

export { Login as default };
