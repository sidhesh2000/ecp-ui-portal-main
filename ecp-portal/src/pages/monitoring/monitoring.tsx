import { ECPBox, ECPTypography } from "ecp-design-system";
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { useEffect } from "react";
import { fetchGenerateToken } from "../../slices/Iframe-token-slice";

// const dashboards = [
//     { DashBoardid: "addr4rp", domain: "Portal-Dev", project: "Portal-Dev", DashBoardName: "Libvirt-unified-dashboard-DEV",  },
//     { DashBoardid: "adt9xsd", domain: "Portal-Dev1", project: "Portal-Dev1", DashBoardName: "Libvirt-unified-dashboard-DEV1", },
//     { DashBoardid: "ad88cgb", domain: "Portal-Dev2", project: "Portal-Dev2", DashBoardName: "Libvirt-unified-dashboard-DEV2",  },
//     { DashBoardid: "adfwlj9", domain: "admin_domain", project: "development", DashBoardName: "Libvirt-unified-dashboard-Development", },
// ];

const MonitoringConsole = () => {

    const dispatch = useDispatch();
    
    // Get domain name from Redux store and localStorage (fallback)
    type RootState = ReturnType<typeof store.getState>;
    const authData = useSelector((state: RootState) => state?.loginReducer?.items);
    const storedUserAuthData = localStorage.getItem('userAuthData');
    const localAuthData = storedUserAuthData ? JSON.parse(storedUserAuthData) : null;
    
    // Use Redux first, fallback to localStorage
    const domainName = authData?.domain_name || localAuthData?.domain_name || '';
    const SelectedProject = authData?.selected_project?.name || localAuthData?.selected_project?.name || '';

    // Get token from Redux state
    const tokenData = useSelector((state: RootState) => state?.iframeTokenReducer?.items);
    const tokenStatus = useSelector((state: RootState) => state?.iframeTokenReducer?.status);
    const authToken = tokenData?.token || '';

    //      const projectListMetaData = useSelector((state: RootState) => 
    //   state.projectListReducer.items?.data[0]?.projects[0]?.metadata);

              const projectListData = useSelector((state: RootState) => 
      state.loginReducer.items?.projects)

    const currentProjectDetails = projectListData?.find((item: any) => item.name === SelectedProject);
    const currentProjectMetadata = currentProjectDetails.metadata

//       const projectListStatus = useSelector(
//     (state: RootState) => state?.projectListReducer.status
//   );

  //const projectListError =  useSelector((state: RootState) => state.projectListReducer.error);
  

  const baseMoneurl = currentProjectMetadata?.["base-mon-dash-url"]

    console.log(projectListData,"new projectlistData from login reducer",)
    console.log(currentProjectDetails,"new currentProjectDetails from login reducer",)
    console.log(currentProjectMetadata,"new currentProjectMetadata from login reducer",)
    console.log(baseMoneurl,"new baseMoneurl from login reducer",)

    // const getDashboardByDomain = (domain: string) => {
    //     const found = dashboards.find(db => db.domain === domain);
    //     console.log("Project found:", found ? found.project : "No match, using default");
    //     return found || dashboards[0];
    // };

    // // Get current dashboard config based on user's domain
    // const currentDashboard = getDashboardByDomain(domainName);
    // const { DashBoardid, DashBoardName } = currentDashboard;

    // Fetch auth token from API
    useEffect(() => {
        // Check if token is still valid
        const isTokenValid = () => {
            if (!tokenData?.token_validity) return false;
            
            const validityTime = new Date(tokenData.token_validity);
            const currentTime = new Date();
            
            return currentTime < validityTime; // Token is valid if current time is before validity time
        };

        // Only fetch new token if domain name exists AND (status is idle OR token has expired)
        const shouldFetchToken = domainName && (tokenStatus === 'idle' || (tokenStatus === 'succeeded' && !isTokenValid()));
        
        if (shouldFetchToken) {
            console.log('Fetching new token - Status:', tokenStatus, 'Token Valid:', isTokenValid());
            dispatch(fetchGenerateToken({ org_name: domainName }) as any);
        } else {
            console.log('Using existing token - Status:', tokenStatus, 'Token Valid:', isTokenValid());
            console.log('Token Validity (UTC):', tokenData?.token_validity);
            console.log('Token Validity (Local):', tokenData?.token_validity ? new Date(tokenData.token_validity).toLocaleString() : 'N/A');
            console.log('Current Time (Local):', new Date().toLocaleString());
        }
    }, [domainName, tokenStatus, dispatch]);


    // const url = "https://172.10.10.20:3000/public-dashboards/d89a3aa9d1bd483cb7887d2e2bac9b33"


    const url = `${baseMoneurl}?auth_token=${authToken}&var-Tenant=${domainName}&theme=light&kiosk`
    return (
        <ECPBox padding="16px">
            

            {/* iFrame */}
            {url ? (
                <iframe
                    src={url}
                    title="Instance Console"
                    sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-presentation"
                    allow="camera; microphone; geolocation"
                    style={{
                        width: "100%",
                        height: "80vh",
                        border: "none"
                    }}
                />
            ) : (
                <ECPTypography>Loading console...</ECPTypography>
            )}
        </ECPBox>
    );
};

export default MonitoringConsole;