import { ECPBox, ECPButton, ECPGrid, ECPSelect, ECPDateTimePicker, ECPTypography,ECPAccordian, ECPDivider, ECPMuiIcon } from "ecp-design-system";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchGenerateToken } from "../../../../../ecp-portal/src/slices/Iframe-token-slice";
import './monitoring.scss'
import dayjs, { Dayjs } from 'dayjs';
type Props = {
    instanceId: string;
    instanceName?: string;
    volumesAttched?:Number ;
};


const Monitoring = ({  instanceName, volumesAttched}: Props) => {

    const dispatch = useDispatch()
    // Selected values (what user is currently choosing)
    const [selectedRange, setSelectedRange] = useState("now-15m")
    const [selectedFromDate, setSelectedFromDate] = useState<Dayjs | null>(dayjs().subtract(15, 'minute'));
    const [selectedToDate, setSelectedToDate] = useState<Dayjs | null>(dayjs());
    
    // Applied values (what's actually being used in iframes after GO is clicked)
    const [appliedRange, setAppliedRange] = useState("now-15m")
    const [appliedFromDate, setAppliedFromDate] = useState<Dayjs | null>(dayjs().subtract(15, 'minute'));
    const [appliedToDate, setAppliedToDate] = useState<Dayjs | null>(dayjs());
    
    const [accordionOpen, setAccordionOpen] = useState(true)
    const [volumeAccordionOpen, setVolumeAccordionOpen] = useState(true)
    
    // Get domain name from Redux store and localStorage (fallback)
    type RootState = ReturnType<typeof store.getState>;
    const authData = useSelector((state: RootState) => state?.loginReducer?.items);
    const storedUserAuthData = localStorage.getItem('userAuthData');
    const localAuthData = storedUserAuthData ? JSON.parse(storedUserAuthData) : null;
    
    // Use Redux first, fallback to localStorage
    const domainName = authData?.domain_name || localAuthData?.domain_name || '';
    const SelectedProject = authData?.selected_project?.name || localAuthData?.selected_project?.name || '';



    //  const projectListData = useSelector((state: RootState) => 
    //   state.loginReducer.items?.projects)
     const projectListData = authData?.projects?.length > 0 ? authData.projects : localAuthData?.projects || [];

    const currentProjectDetails = projectListData?.find((item: any) => item.name === SelectedProject);
    const currentProjectMetadata = currentProjectDetails?.metadata

  const baseIframeurl = currentProjectMetadata?.["base-mon-iframe-url"]
  const cpuPanel = currentProjectMetadata?.["panel-cpu-util"]
  const iposReadPanel = currentProjectMetadata?.["panel-iops-read"]
  const iposWritePanel = currentProjectMetadata?.["panel-iops-write"]
  const memPanel = currentProjectMetadata?.["panel-mem-util"]
  const readLatencyPanel = currentProjectMetadata?.["panel-read-latency"]
  const writeLatencyPanel = currentProjectMetadata?.["panel-write-latency"]

    // Get token from Redux state
    const tokenData = useSelector((state: RootState) => state?.iframeTokenReducer?.items);
    const tokenStatus = useSelector((state: RootState) => state?.iframeTokenReducer?.status);
    const authToken = tokenData?.token || '';
    
    // Fetch auth token from API using Redux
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
            dispatch(fetchGenerateToken({ org_name: domainName }) as any);
        } else {
            console.log('Using existing token - Status:', tokenStatus, 'Token Valid:', isTokenValid());
        }
    }, [domainName, tokenStatus, dispatch]);



    const timeRangeOptions = [ 
        { label: "Select Custom Range", value: "selectRange", from: null, to: null },
        // Quick ranges (single value for both from and to with 'now')
        { label: "Last 5 minutes", value: "now-5m", from: "now-5m", to: "now" },
        { label: "Last 15 minutes", value: "now-15m", from: "now-15m", to: "now" },  
        { label: "Last 30 minutes", value: "now-30m", from: "now-30m", to: "now" },
        { label: "Last 1 hour", value: "now-1h", from: "now-1h", to: "now" },     
        { label: "Last 3 hours", value: "now-3h", from: "now-3h", to: "now" },
        { label: "Last 6 hours", value: "now-6h", from: "now-6h", to: "now" },
        { label: "Last 12 hours", value: "now-12h", from: "now-12h", to: "now" },
        { label: "Last 24 hours", value: "now-24h", from: "now-24h", to: "now" },
        { label: "Last 2 days", value: "now-2d", from: "now-2d", to: "now" },
        { label: "Last 7 days", value: "now-7d", from: "now-7d", to: "now" },
        { label: "Last 30 days", value: "now-30d", from: "now-30d", to: "now" },
        { label: "Last 90 days", value: "now-90d", from: "now-90d", to: "now" },
        { label: "Last 6 months", value: "now-6M", from: "now-6M", to: "now" },
        { label: "Last 1 year", value: "now-1y", from: "now-1y", to: "now" },
        { label: "Last 2 years", value: "now-2y", from: "now-2y", to: "now" },
        { label: "Last 5 years", value: "now-5y", from: "now-5y", to: "now" },
        // Other ranges with specific from/to values
        { label: "Yesterday", value: "yesterday", from: "now-1d%2Fd", to: "now-1d%2Fd" },
        { label: "Day before yesterday", value: "day_before_yesterday", from: "now-2d%2Fd", to: "now-2d%2Fd" },
        { label: "This day last week", value: "this_day_last_week", from: "now-7d%2Fd", to: "now-7d%2Fd" },
        { label: "Previous week", value: "previous_week", from: "now-1w%2Fw", to: "now-1w%2Fw" },
        { label: "Previous month", value: "previous_month", from: "now-1M%2FM", to: "now-1M%2FM" },
        { label: "Previous fiscal quarter", value: "previous_fiscal_quarter", from: "now-1Q%2FfQ", to: "now-1Q%2FfQ" },
        { label: "Previous year", value: "previous_year", from: "now-1y%2Fy", to: "now-1y%2Fy" },
        { label: "Previous fiscal year", value: "previous_fiscal_year", from: "now-1y%2Ffy", to: "now-1y%2Ffy" },
        { label: "Today", value: "today", from: "now%2Fd", to: "now%2Fd" },
        { label: "Today so far", value: "today_so_far", from: "now%2Fd", to: "now" },
        { label: "This week", value: "this_week", from: "now%2Fw", to: "now%2Fw" },
        { label: "This week so far", value: "this_week_so_far", from: "now%2Fw", to: "now" },
        { label: "This month", value: "this_month", from: "now%2FM", to: "now%2FM" },
        { label: "This month so far", value: "this_month_so_far", from: "now%2FM", to: "now" },
        { label: "This year", value: "this_year", from: "now%2Fy", to: "now%2Fy" },
        { label: "This year so far", value: "this_year_so_far", from: "now%2Fy", to: "now" },
        { label: "This fiscal quarter so far", value: "this_fiscal_quarter_so_far", from: "now%2FfQ", to: "now" },
        { label: "This fiscal quarter", value: "this_fiscal_quarter", from: "now%2FfQ", to: "now%2FfQ" },
        { label: "This fiscal year so far", value: "this_fiscal_year_so_far", from: "now%2Ffy", to: "now" },
        { label: "This fiscal year", value: "this_fiscal_year", from: "now%2Ffy", to: "now%2Ffy" },
    ];

    const getTimeParams = () => {
        if (appliedRange === 'selectRange') {
            // Custom range - use date picker values
            const fromParam = appliedFromDate ? appliedFromDate.valueOf() : 'now-15m'; // Unix timestamp in milliseconds
            const toParam = appliedToDate ? appliedToDate.valueOf() : 'now';
            return { from: fromParam, to: toParam };
        } else {
            // Find the selected option to get its from/to values
            const selectedOption = timeRangeOptions.find(opt => opt.value === appliedRange);
            if (selectedOption && selectedOption.from && selectedOption.to) {
                return { from: selectedOption.from, to: selectedOption.to };
            }
            // Fallback
            return { from: appliedRange, to: 'now' };
        }
    };

    const timeParams = getTimeParams();
    
    // Handler for GO button click
    const handleApplyTimeRange = () => {
        setAppliedRange(selectedRange);
        setAppliedFromDate(selectedFromDate);
        setAppliedToDate(selectedToDate);
    };

    const handleIframeRefresh = ()=>{
         setSelectedRange("now-15m");
        setSelectedFromDate(dayjs().subtract(15, 'minute'));
        setSelectedToDate(dayjs());
        setAppliedRange("now-15m");
        setAppliedFromDate(dayjs().subtract(15, 'minute'));
        setAppliedToDate(dayjs());
    }

    const url2 = `${baseIframeurl}?auth_token=${authToken}&var-Tenant=${domainName}&var-VM_NAME=${instanceName}&var-Instance_id=$__all&var-domain=$__all&from=${timeParams.from}&to=${timeParams.to}&timezone=browser&refresh=5m&theme=light&panelId=${cpuPanel}&__feature.dashboardSceneSolo=true`

    const url3 = `${baseIframeurl}?auth_token=${authToken}&var-Tenant=${domainName}&var-VM_NAME=${instanceName}&var-Instance_id=$__all&var-domain=$__all&from=${timeParams.from}&to=${timeParams.to}&timezone=browser&refresh=5m&theme=light&panelId=${memPanel}&__feature.dashboardSceneSolo=true`

    const url4 = `${baseIframeurl}?auth_token=${authToken}&var-Tenant=${domainName}&var-VM_NAME=${instanceName}&var-Instance_id=$__all&var-domain=$__all&from=${timeParams.from}&to=${timeParams.to}&timezone=browser&refresh=5m&theme=light&panelId=${iposReadPanel}&__feature.dashboardSceneSolo=true`

    const url5 = `${baseIframeurl}?auth_token=${authToken}&var-Tenant=${domainName}&var-VM_NAME=${instanceName}&var-Instance_id=$__all&var-domain=$__all&from=${timeParams.from}&to=${timeParams.to}&timezone=browser&refresh=5m&theme=light&panelId=${iposWritePanel}&__feature.dashboardSceneSolo=true`
    
    const url6 = `${baseIframeurl}?auth_token=${authToken}&var-Tenant=${domainName}&var-VM_NAME=${instanceName}&var-Instance_id=$__all&var-domain=$__all&from=${timeParams.from}&to=${timeParams.to}&timezone=browser&refresh=5m&theme=light&panelId=${readLatencyPanel}&__feature.dashboardSceneSolo=true`

    const url7 = `${baseIframeurl}?auth_token=${authToken}&var-Tenant=${domainName}&var-VM_NAME=${instanceName}&var-Instance_id=$__all&var-domain=$__all&from=${timeParams.from}&to=${timeParams.to}&timezone=browser&refresh=5m&theme=light&panelId=${writeLatencyPanel}&__feature.dashboardSceneSolo=true`

    return (
        <ECPBox padding="16px" >
            {/* Header */}
            <ECPTypography sx={{mb: 2,fontsize:'10px',fontweight:400,color:'#8C8C8C'}}>
                    Select a quick range to view VM health, or define a custom date and time range for detailed analysis.
            </ECPTypography>
            <ECPBox
                sx={{
                    display: "flex",
                    justifyContent: "flex-start",
                    alignItems: "center",
                    mb: 2
                }}
            >

                <ECPBox sx={{ display: "flex", gap: 2, alignItems: "center",justifyContent:"space-between" ,width:"100%"}} >
                 
                <ECPBox className="rangeselector" sx={{ display: "flex", gap: 2, alignItems: "center",justifyContent:"space-between" }} >
                    <ECPSelect 
                        variant="outlined"
                        value={selectedRange}
                        onChange={(e: any) => setSelectedRange(e.target.value)}
                        options={timeRangeOptions}
                        label="Quick range"
                        sx={{ 
                            width: "250px",
                            minWidth: "250px",
                            maxWidth: "250px",
                            '& .MuiFormControl-root': {
                                width: "250px",
                                minWidth: "250px",
                                maxWidth: "250px"
                            },
                            '& .MuiInputBase-root': {
                                width: "250px"
                            },
                           
                        }}
                    />
                    <ECPBox sx={{display: selectedRange === 'selectRange' ? "block" : "none" }}>
                            <ECPGrid container spacing={2}>
                                <ECPGrid size={6}>
                                <ECPDateTimePicker
                                    value={selectedFromDate}
                                    
                                    onChange={setSelectedFromDate}
                                    label="From"
                                    maxDate={selectedToDate || undefined}
                                    sx={{
                                        height:"40px",
                                        '& .MuiPickersInputBase-root':{
                                        height:"40px"
                                        }
                                    }}
                                />
                                </ECPGrid>
                                <ECPGrid size={6}>
                                <ECPDateTimePicker
                                    value={selectedToDate}
                                    onChange={setSelectedToDate}
                                    label="To"
                                    minDate={selectedFromDate || undefined}
                                    sx={{
                                        height:"40px",
                                        '& .MuiPickersInputBase-root':{
                        height:"40px"
                                        }
                                    }}
                                />
                                </ECPGrid>
                            </ECPGrid>
                    </ECPBox>
                    <ECPButton label='GO' onClick={handleApplyTimeRange} sx={{ width:"auto", backgroundColor:"#0081a7",color:"#FFFFFF",borderRadius:'4px',fontWeight:500,fontSize:'14px'}}/>
                </ECPBox> 
                <ECPButton  
                variant="outlined"
                startIcon={<ECPMuiIcon iconName="Autorenew" />} 
                label='Refresh' 
                onClick={handleIframeRefresh} 
                sx={{ width:"auto",
                //  color:"#003560",
                //  backgroundColor:"#FFFFFF",
                //  border:'1px solid #00356080',
                //  borderRadius:'4px'
                 }}/>
                </ECPBox>
            </ECPBox>
            {/* iFrames Grid Layout */}
          
            <ECPGrid container columns={12} spacing={2} >
                 <ECPGrid size={12} className="monitoring-accordion">
                    <ECPAccordian
                        title="Instance Metrics"
                        expanded={accordionOpen}                       
                        handleExpand={() => setAccordionOpen(!accordionOpen)}
                    >
                        <ECPGrid container columns={12} spacing={2} >
                            <ECPGrid size={8}>
                                {url2 ? (
                                    <iframe
                                        src={url2}
                                        title="Instance Console 1"
                                        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-presentation"
                                        allow="camera; microphone; geolocation"
                                        style={{
                                            width: "100%",
                                            height: "40vh",
                                            border: "none"
                                        }}
                                    />
                                ) : (
                                    <ECPTypography>Loading console...</ECPTypography>
                                )}
                            </ECPGrid>
                            {/* Second iframe - Half width (6 grid) */}
                            <ECPGrid size={4}>
                                {url3 ? (
                                    <iframe
                                        src={url3}
                                        title="Instance Console 2"
                                        style={{
                                            width: "100%",
                                            height: "40vh",
                                            border: "none"
                                        }}
                                    />
                                ) : (
                                    <ECPTypography>Loading console...</ECPTypography>
                                )}
                            </ECPGrid>
                        </ECPGrid>
                    </ECPAccordian>
                </ECPGrid>   
                <ECPGrid size={12}>
                    <ECPDivider/>
                </ECPGrid>
{Boolean(volumesAttched) && 
<>
                <ECPGrid size={12} className="monitoring-accordion">
                    <ECPAccordian
                        title="Attached Volume Metrics"
                       // leftIcon={volumeAccordionOpen ? "KeyboardArrowUp" : "KeyboardArrowDown"}
                        expanded={volumeAccordionOpen}
                       
                        handleExpand={() => setVolumeAccordionOpen(!volumeAccordionOpen)}
                    >
                        <ECPGrid container columns={12} spacing={2} >
                         {/* Third iframe - Half width (6 grid) */}
                            <ECPGrid size={6}>
                                {url4 ? (
                                    <iframe
                                        src={url4}
                                        title="Instance Console 3"
                                        style={{
                                            width: "100%",
                                            height: "40vh",
                                            border: "none"
                                        }}
                                    />
                                ) : (
                                    <ECPTypography>Loading console...</ECPTypography>
                                )}
                            </ECPGrid>
                            {/* Fourth iframe - Full width (12 grid) */}
                            <ECPGrid size={6}>
                                {url5 ? (
                                    <iframe
                                        src={url5}
                                        title="Instance Console 4"
                                        style={{
                                            width: "100%",
                                            height: "40vh",
                                            border: "none"
                                        }}
                                    />
                                ) : (
                                    <ECPTypography>Loading console...</ECPTypography>
                                )}
                            </ECPGrid>
                            <ECPGrid size={6}>
                                {url6 ? (
                                    <iframe
                                        src={url6}
                                        title="Instance Console 4"
                                        style={{
                                            width: "100%",
                                            height: "40vh",
                                            border: "none"
                                        }}
                                    />
                                ) : (
                                    <ECPTypography>Loading console...</ECPTypography>
                                )}
                            </ECPGrid>
                            <ECPGrid size={6}>
                                {url7 ? (
                                    <iframe
                                        src={url7}
                                        title="Instance Console 4"
                                        style={{
                                            width: "100%",
                                            height: "40vh",
                                            border: "none"
                                        }}
                                    />
                                ) : (
                                    <ECPTypography>Loading console...</ECPTypography>
                                )}
                            </ECPGrid>
                            </ECPGrid>
                    </ECPAccordian>
                </ECPGrid>
                 <ECPGrid size={12}>
                    <ECPDivider/>
                </ECPGrid>
           </>
                }
            </ECPGrid>
            </ECPBox>
        
    );
};

export default Monitoring;
