import "./login.scss";
import "@fontsource/poppins/400.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import { store } from "ecp-store/store";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchUserDetails } from "../../slices/ecp-login-slice";
import { clearAllECPData } from "../../utils/store-persistence-manager";
import { useEffect, useState } from "react";
import sidevector from "../../assets/images/loginMainvector1.svg";
import vectorTopLogin from "../../assets/images/Vector-Top-Login.png";
import vectorBottomLogin from "../../assets/images/Vector-Bottom-Login.png";
import EnterpriseLogo from "../../assets/images/loginFormVector.svg";
import {
  ECPAlert,
  ECPBox,
  ECPPaper,
  ECPPasswordInput,
  ECPStack,
  ECPTypography,
} from "ecp-design-system";
import { ECPInput } from "ecp-design-system";
import { ECPSubmitButton, ECPBackdrop } from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import api from "ecp-store/api";
import { fetchPermission } from "../../slices/permission-check-slice";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  type RootState = ReturnType<typeof store.getState>;
  const storeData = useSelector((state: RootState) => state);
  const authData = storeData?.loginReducer?.items?.status;
  const loginResponse = storeData?.loginReducer?.items;
  const status = useSelector((state: RootState) => state.loginReducer.status);
  const logoutStatus = useSelector(
    (state: RootState) => state.logoutReducer.status
  );
  const permissionStatus = useSelector((state: RootState) => state.permissionCheckReducer.permissionStatus);
  const error = useSelector((state: RootState) => state.loginReducer.error);
  const [domain, setDomain] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [errorState, setErrorState] = useState(false);

  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'success' | 'error' | 'info' | 'warning'>('error');

  // Check for session expired message from URL parameters
  const sessionMessage = searchParams?.get("message") ?? "";
  const isSessionExpired = sessionMessage === "session-expired";

  // Only show session expired message without alert (you can remove this if not needed)
  useEffect(() => {
    if (isSessionExpired) {
      setAlertMessage('Your session has expired. Please log in again.');
      setAlertSeverity('error');
      localStorage.clear();
      setTimeout(() => {
        setAlertMessage('');
      }, 8000);
    }
  }, [isSessionExpired]);

  useEffect(() => {
    if (authData?.code === 401) {
      setAlertMessage('Invalid credentials');
      setAlertSeverity('error');
      setTimeout(() => {
        setAlertMessage('');
      }, 8000);
    }
  }, [authData?.code, authData]);

  useEffect(() => {
    return () => {
      const routerContainerRef =
        document.getElementsByClassName("router-container");
      if (routerContainerRef.length > 0) {
        (routerContainerRef[0] as HTMLElement).style.top = "113px";
      }
    };
  }, []);

  // Clear all ECP data when login page loads for security - ONLY on page load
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

  const fetchComputeList = async() => {
    await api.post("/nova/instances?refresh=false")
  };
  
  useEffect(() => {
    const routerContainerRef =
      document.getElementsByClassName("router-container");
    (routerContainerRef[0] as HTMLElement).style.top = "0px";

    if (!isInitialCleanupDone) {
      return;
    }

    if (
      logoutStatus !== "succeeded" &&
      status === "succeeded" &&
      loginResponse?.username
    ) {
      fetchComputeList();
     if(permissionStatus==="idle"){
        dispatch(fetchPermission());
      }
      if(permissionStatus==="succeeded"){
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
    return <ECPBackdrop open={true} />;
  }

  if (status === "failed") return <div>Error: {error}</div>;

  const handleSubmit = (e?: React.FormEvent) => {
    if (!userName || !password || !domain) {
      setAlertMessage('Please fill all required fields');
      setAlertSeverity('warning');
      setTimeout(() => {
        setAlertMessage('');
      }, 8000);
      setErrorState(true);
      return;
    }

    if (e) {
      e.preventDefault();
    }
    const userObj = {
      username: userName,
      password: password,
      domain: domain,
    };
    dispatch(fetchUserDetails(userObj));
    setErrorState(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <>
      <div className="newlogin">
        <img src={vectorTopLogin} alt="notcame" className="loginTopVector" />
        <img
          src={vectorBottomLogin}
          alt="notcame"
          className="loginBottomVector"
        />
        <div className="footer">
          <p>&copy; {new Date().getFullYear()} Tata Consultancy Services Limited</p>
          <span className="footer-separator">|</span>
          <a className="footerLinks" href="mailto:Alpha4.cloudsupport@tcs.com">Support</a>
          {/* <span className="footer-separator">|</span>
          <a className="footerLinks" href="">Cookie Policy</a>
          <span className="footer-separator">|</span>
          <a className="footerLinks" href="">Privacy Notice</a> */}
        </div>
        <ECPPaper
          elevation={6}
          square={false}
          sx={{
            width: "902px",
            height: "494px",           
            zIndex: 99,
            display: "flex",
            justifyContent:"space-between"
          }}
        >
            <ECPStack
              spacing={"16px"}
              sx={{
                display: "flex",
                flexDirection: "column",
                width:"424px",
                height:"417px",
                padding: "38px 24px"
              }}
            >
              <img
                src={EnterpriseLogo}
                alt="tcs-logo"
                className="EnterpriseLogo"
                style={{
                  width: "231px",
                  height: "81.64px",
                  position: "relative",
                 // top: "0px",
                  // left: "-7px",
                }}
              />

              <ECPTypography
                variant="h6"
                sx={{
                  width: "156px",
                  height: "30px",
                  fontweight: 500,
                  fontsize: "20px",
                  lineheight: "100%",
                  letterspacing: "0.15%",
                  textTransform: "capitalize",
                }}
              >
                Welcome,
              </ECPTypography>
              <ECPBox sx={{ minHeight: "48px" }}>
                {alertMessage && (
                  <ECPAlert
                    showCloseButton={false}
                    sx={{
                      fontSize: "12px",
                    }}
                    severity={alertSeverity}
                    message={alertMessage}
                  />
                )}
              </ECPBox>

              <ECPInput
                id="outlined-basic-domain"
                label={Utils.translate("portal.login.domain")}
                value={domain}
                error={errorState}
                size="small"
                autoComplete="off"
                onChange={(e: any) => {
                  setAlertMessage('');
                  setDomain(e.target.value);
                }}
                onFocus={() => {
                  setErrorState(false);
                  setAlertMessage('');
                }}
                //   setValue={setDomain}
                onKeyDown={handleKeyDown}
                className="login-formfields"
              />
              <ECPInput
                id="outlined-basic-username"
                label={Utils.translate("portal.login.username")}
                value={userName}
                error={errorState}
                size="small"
                autoComplete="off"
                onChange={(e: any) => {
                  setUserName(e.target.value);
                  setAlertMessage('');
                }}
                onFocus={() => {
                  setErrorState(false);
                  setAlertMessage('');
                }}
                //  setValue={setUserName}
                className="login-formfields"
                onKeyDown={handleKeyDown}
              />
              <ECPPasswordInput
                value={password}
                id="outlined-basic-password"
                //  setValue={setPassword}
                error={errorState}
                className="login-formfields"
                size="small"
                autoComplete="off"
                onChange={(e: any) => {
                  setPassword(e.target.value);
                  setAlertMessage('');
                }}
                onFocus={() => {
                  setErrorState(false);
                  setAlertMessage('');
                }}
                label={Utils.translate("portal.login.password")}
                onKeyDown={handleKeyDown}
              />
              <ECPSubmitButton
                variant="contained"
                label={Utils.translate("portal.login.loginButton")}
                onClick={handleSubmit}
                className="btn btn-primary"
                onKeyDown={handleKeyDown}
                size="large"
                sx={{
                  width: "100% !important",
                  "& .MuiButtonBase-root": {
                    width: "100% !important",
                  },
                }}
              />
            </ECPStack>
          <ECPBox
            sx={{
              width: "395px",
              height: "494px",
              position:"relative",
              //right:"18px",
            }}
          >
            <img
              src={sidevector}
              alt="tcs-logo"
              className="SideVectore"
            />
          </ECPBox>
        </ECPPaper>
      </div>
      <ECPBackdrop open={status === "loading" || permissionStatus==="loading" ? true : false} />
    </>
  );
};
export default Login;
