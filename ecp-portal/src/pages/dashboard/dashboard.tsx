import { ECPBox, ECPDonutChart, ECPGrid, ECPTypography, ECPTable, ECPMuiIcon, ECPIconButton, ECPTextField, ECPButton, ECPBackdrop, ECPSkeleton } from 'ecp-design-system';
import './dashboard.scss';
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import {

    fetchComputeSummary,
    fetchVolumeSummary,
    fetchNetworkSummary,
    fetchObjectStoreSummary,
    fetchUsageSummary,
    downloadCSVSummary,
    // resetAllState,
    resetAllState,
    resetUsageCSVSummary
} from "../../slices/dashboard-slice";
import CreateInstanceIcon from "../../assets/images/create_instance_icon.svg";
import CreateVolumeIcon from "../../assets/images/create_volume_icon.svg";
import ViewBucketIcon from "../../assets/images/view_bucket_icon.svg";
import CreateClusterIcon from "../../assets/images/create_cluster_icon.svg";
import CreateStoreIcon from "../../assets/images/create_store_icon.svg";
import ViewNetworksIcon from "../../assets/images/view_network_icon.svg";
import InstaceIcon from "../../assets/images/compute.svg";
import VolumeIcon from '../../assets/images/volume.svg'
import ShareIcon from "../../assets/images/share.svg";
import ClusterIcon from '../../assets/images/cluster.svg'
import { applyClientSideFilters, applyPagination, sortTableData, Utils } from 'ecp-utils-lib';

const Dashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const navigateToChartPage = (url: string) => {
        navigate(url);
    };
    const isFirstLoading = useRef(true);
    type RootState = ReturnType<typeof store.getState>;
    const computeSummary = useSelector((state: RootState) => state.dashboardReducer.computeSummary?.data);
    const computeSummaryStatus = useSelector((state: RootState) => state.dashboardReducer.computeSummaryStatus);

    const volumeSummary = useSelector((state: RootState) => state.dashboardReducer.volumeSummary?.data);
    const volumeSummaryStatus = useSelector((state: RootState) => state.dashboardReducer.volumeSummaryStatus);

    const networkSummary = useSelector((state: RootState) => state.dashboardReducer.networkSummary?.data);
    const networkSummaryStatus = useSelector((state: RootState) => state.dashboardReducer.networkSummaryStatus);

    const objectStoreSummary = useSelector((state: RootState) => state.dashboardReducer.objectStoreSummary?.data);
    const objectStoreSummaryStatus = useSelector((state: RootState) => state.dashboardReducer.objectStoreSummaryStatus);

    const usageSummary = useSelector((state: RootState) => state.dashboardReducer.usageSummary);
    const usageSummaryStatus = useSelector((state: RootState) => state.dashboardReducer.usageSummaryStatus);

    const usageCSVSummary = useSelector((state: RootState) => state.dashboardReducer.usageCSVSummary);
    const usageCSVSummaryStatus = useSelector((state: RootState) => state.dashboardReducer.usageCSVSummaryStatus);
  
    // Permission checks for Compute (Nova) - Create Instance
    const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
    const userPermissionComputeData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
    const computePermissions = computePermissionList ? computePermissionList : userPermissionComputeData;
    const isCreateInstance = computePermissions?.allowed_rules_grouped?.os_compute_api?.includes("servers:create");

    // Permission checks for Volume (Cinder) - Create Volume
    const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
    const userPermissionVolumeData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'cinder');
    const volumePermissions = volumePermissionList ? volumePermissionList : userPermissionVolumeData;
    const isCreateVolume = volumePermissions?.allowed_rules_grouped?.volume?.includes("create");

    // Permission checks for Share (Manila) - Create Share
    const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
    const userPermissionManilaData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'manila');
    const manilaPermissions = manilaPermissionList ? manilaPermissionList : userPermissionManilaData;
    const isCreateShare = manilaPermissions?.allowed_rules_grouped?.share?.includes("create");

    // Permission checks for Cluster (Magnum) - Create Cluster
    const magnumPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.magnumPermissionList);
    const userPermissionMagnumData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'magnum');
    const magnumPermissions = magnumPermissionList ? magnumPermissionList : userPermissionMagnumData;
    const isCreateCluster = magnumPermissions?.allowed_rules_grouped?.cluster?.includes("create");

    // Get selected project
    const selectedProject = useSelector(
        (state: RootState) => state?.loginReducer?.items?.selected_project
    );

    // REFRESH DASHBOARD DATA WHEN PROJECT CHANGES
    useEffect(() => {
        if (!selectedProject?.id) return;

        // 1. Clear old dashboard data
        dispatch(resetAllState());

        // 2. Re-fetch all dashboard summaries
        // dispatch(fetchComputeSummary({}));
        // dispatch(fetchVolumeSummary({}));
        // dispatch(fetchNetworkSummary({}));
        // dispatch(fetchObjectStoreSummary({}));
        // dispatch(
        //     fetchUsageSummary({
        //         from: "",  // supply correct date if required
        //         to: "",    // supply correct date if required
        //     })
        // );
    }, [selectedProject?.id, dispatch]);


    const [activeFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [usageSummaryItems, setUsageSummaryItems] = useState([] as any);
    const [allUsageSummaryItems, setAllUsageSummaryItems] = useState([] as any);
    const [startData, setStartDate] = useState('');
    const [endData, setEndDate] = useState('');
    const [usageSammaryParam, setUsageSammaryParam] = useState({
        from: '',
        to: '',
        sort_by: "",
        sort_dir: "",
        page_size: 0
    });
    // Pagination state for the table
    const [pageNumber, setPageNumber] = useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);

    const isLoading = (status?: string) => status === 'idle' || status === 'loading';

    const usageTableColumns: any[] = [
        {
            id: 'instance_name',
            type: 'text',
            disablePadding: false,
            label: 'Instance Name'
        },
        {
            id: 'vcpus',
            type: 'text',
            disablePadding: false,
            label: 'VCPUs',
        },
        {
            id: 'disk_gb',
            type: 'text',
            disablePadding: false,
            label: 'Disk',
        },
        {
            id: 'ram_gb',
            type: 'text',
            disablePadding: false,
            label: 'RAM',
        },
        {
            id: 'age',
            type: 'text',
            disablePadding: false,
            label: 'Age',
        }
    ]

    // Build quickLinks dynamically based on permissions
    const quickLinks = [
        // Create Instance - requires compute create permission
        ...(isCreateInstance ? [
            {
            id: '1',
            title: 'Create Instance',
            icon: CreateInstanceIcon,
            imageUrl: '',
            bgColor: 'lightblue',
            link: '/compute/instance/launch'
        }
    ] : [
         {
            id: '1',
            title: 'View Instances',
            icon: InstaceIcon,
            imageUrl: '',
            bgColor: 'lightblue',
            link: '/compute/instance'
        }
    ]),
        // Create Volume - requires volume create permission
        ...(isCreateVolume ? [{
            id: '2',
            title: 'Create Volume',
            icon: CreateVolumeIcon,
            imageUrl: '',
            bgColor: '#FFD1C1',
            link: '/storage/alpha-block-storage/volumes',
            state: { state: { openAccordion: "create" } }
        }] : [
           {
            id: '2',
            title: 'View Volumes',
            icon: VolumeIcon,
            imageUrl: '',
            bgColor: '#FFD1C1',
            link: '/storage/alpha-block-storage/volumes'
        } 
        ]),
        // Create Cluster - requires cluster create permission
        ...(isCreateCluster ? [{
            id: '3',
            title: 'Create Cluster',
            icon: CreateClusterIcon,
            imageUrl: '',
            bgColor: '#D5F0C1',
            link: '/infra/clusters/create'
        }] : [
            {
            id: '3',
            title: 'View Clusters',
            icon: ClusterIcon,
            imageUrl: '',
            bgColor: '#D5F0C1',
            link: '/infra/clusters'
        }
        ]),
        // Create Share - requires share create permission
        ...(isCreateShare ? [{
            id: '4',
            title: 'Create Share',
            icon: CreateStoreIcon,
            imageUrl: '',
            bgColor: '#E1C9F7',
            link: '/storage/alpha-file-storage/shares',
            state: { state: { openCreateForm: true } }
        }] : [
            {
            id: '4',
            title: 'View Shares',
            icon: ShareIcon,
            imageUrl: '',
            bgColor: '#E1C9F7',
            link: '/storage/alpha-file-storage/shares'
        }
        ]),
        // View Buckets - always visible (no create permission needed)
        {
            id: '5',
            title: 'View Buckets',
            icon: ViewBucketIcon,
            imageUrl: '',
            bgColor: '#BFE6E0',
            link: '/storage/Alpha-object-store/Buckets'
        },
        // View Networks - always visible (no create permission needed)
        {
            id: '6',
            title: 'View Networks',
            icon: ViewNetworksIcon,
            imageUrl: '',
            bgColor: '#F2EAFB',
            link: '/network/networks'
        }
    ];

    // useEffect(() => {
    //     return () => {
    //         dispatch(resetAllState());
    //         isFirstLoading.current = true;
    //     }
    // }, [])

    useEffect(() => {

        if (computeSummaryStatus === 'idle') {
            dispatch(fetchComputeSummary({ refresh: false }));
        }

        if (volumeSummaryStatus === 'idle') {
            dispatch(fetchVolumeSummary({ refresh: false }));
        }

        if (networkSummaryStatus === 'idle') {
            dispatch(fetchNetworkSummary({ refresh: false }));
        }

        if (objectStoreSummaryStatus === 'idle') {
            dispatch(fetchObjectStoreSummary({ refresh: false }));
        }

        if (usageSummaryStatus === 'idle') {
            const currentDate = new Date();
            const reqParam = {
                from: getYesterdayFormatted(),
                to: currentDate.toISOString().slice(0, 10),
                sort_by: "instance_name",
                sort_dir: "asc",
                refresh: false,
                page_size: 0,
            }
            setStartDate(getYesterdayFormatted());
            setEndDate(currentDate.toISOString().slice(0, 10));
            setUsageSammaryParam(reqParam);
            dispatch(fetchUsageSummary(reqParam));
        }

    }, [computeSummaryStatus, volumeSummaryStatus, networkSummaryStatus, objectStoreSummaryStatus, usageSummaryStatus, dispatch]);


    useEffect(() => {
        if (usageSummaryStatus === 'succeeded' && usageSummary?.items) {
            const formattedRows = usageSummary?.items.map((item: any) => item);
            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage);
            setUsageSummaryItems(formattedRows?.slice(start, end));
            setAllUsageSummaryItems(formattedRows);
        }

    }, [usageSummaryStatus, usageSummary, pageNumber, rowsPerPage]);


    useEffect(() => {
        if (isFirstLoading.current) {
            isFirstLoading.current = false;
            return;
        }
        if (usageCSVSummaryStatus === 'succeeded') {
            const hiddenElement = document.createElement('a');
            hiddenElement.href = 'data:text/csv;charset=utf-8,\uFEFF' + encodeURIComponent(usageCSVSummary);
            hiddenElement.target = '_blank';
            hiddenElement.download = 'summary.csv';
            document.body.appendChild(hiddenElement);
            hiddenElement.click();
            document.body.removeChild(hiddenElement);
            dispatch(resetUsageCSVSummary());
        }
    }, [usageCSVSummaryStatus])

    useEffect(() => {
        const filtered = applyClientSideFilters(allUsageSummaryItems, activeFilters);
        setFilteredData(filtered);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setUsageSummaryItems(paginated);
    }, [allUsageSummaryItems, activeFilters, pageNumber, rowsPerPage]);

    const getYesterdayFormatted = () => {
        let d = new Date();
        d.setDate(d.getDate() - 1);
        // get ISO format string and split to get just the date part
        return d.toISOString().split('T')[0];
    }

    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            const sorted = sortTableData(allUsageSummaryItems, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setUsageSummaryItems(paginated);
            return setAllUsageSummaryItems(sorted);
        }
    }

    const refreshComputeSummary = () => {
        dispatch(fetchComputeSummary({ refresh: true }));
    }

    const refreshNetworkSummary = () => {
        dispatch(fetchNetworkSummary({ refresh: true }));
    }

    const refreshVolumeSummary = () => {
        dispatch(fetchVolumeSummary({ refresh: true }));
    }

    const refreshObjectStoreSummary = () => {
        dispatch(fetchObjectStoreSummary({ refresh: true }));
    }

    const refreshUsageSummary = () => {
        dispatch(fetchUsageSummary({ ...usageSammaryParam, refresh: true }));
    }

    if (usageCSVSummaryStatus === 'loading') return <ECPBackdrop open={true} />;

    return (
        <ECPBox sx={{ padding: "0px 15px 15px 25px" }}>
            <ECPTypography style={{ padding: "15px 6px", fontSize: "20px" }}>
                Quick Links
            </ECPTypography>
            <ECPGrid container>
                {
                    quickLinks.map((qlink) => {
                        return (
                            <ECPGrid size={2}>
                                <ECPBox
                                    className='quick-links-container'
                                    onClick={() => qlink.state ? navigate(qlink.link, qlink.state) : navigate(qlink.link)}
                                    sx={{
                                        background: qlink.bgColor
                                    }}>
                                    <img className='quick-links-icon' src={qlink.icon} />
                                    <ECPTypography sx={{ color: '#003560', fontWeight: "500" }}>{qlink.title}</ECPTypography>
                                </ECPBox>
                            </ECPGrid>
                        )
                    })
                }
            </ECPGrid>
            <ECPGrid container sx={{ marginTop: "10px" }}>
                <ECPGrid size={6} sx={{ marginTop: "13px" }}>
                    {/* ===== Compute Summary ===== */}
                    <ECPBox
                        sx={{
                            height: "210px",
                            boxShadow: "1px 2px 7px #888888",
                            borderRadius: "8px",
                            marginRight: "12px",
                            marginBottom: "13px"
                        }}
                        role="status"
                        aria-live="polite"
                        aria-busy={isLoading(computeSummaryStatus)}
                    >
                        {/* Header */}
                        <ECPGrid container sx={{ padding: "8px", borderBottom: "1px solid #DADADA", alignItems: 'center' }}>
                            <ECPGrid size={10}>
                                {isLoading(computeSummaryStatus) ? (
                                    <ECPSkeleton headerLine animation="wave" />
                                ) : (
                                    <ECPTypography>Compute Summary</ECPTypography>
                                )}
                            </ECPGrid>
                            <ECPGrid size={2} textAlign={'end'}>
                                <ECPIconButton
                                    onClick={refreshComputeSummary}
                                    sx={{ padding: "0", color: "#000" }}
                                    disabled={isLoading(computeSummaryStatus)} // disable while loading (optional)
                                >
                                    <ECPMuiIcon iconName='Refresh' />
                                </ECPIconButton>
                            </ECPGrid>
                        </ECPGrid>

                        {isLoading(computeSummaryStatus) ? (
                            // ---------- SKELETON CONTENT ----------
                            <ECPGrid container sx={{ position: "relative", top: "10px" }}>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading Instance donut" />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading vCPU donut" />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading RAM donut" />
                                </ECPGrid>
                            </ECPGrid>
                        ) : (
                            // ---------- REAL CONTENT ----------
                            <ECPGrid container sx={{ position: "relative", top: "10px" }}>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPDonutChart
                                        outerWidth={'140px'}
                                        innerWidth={'120px'}
                                        chartHeading='INSTANCE'
                                        navigateUrl="/compute/instance"
                                        onNavigate={navigateToChartPage}
                                        centerTextView='Ratio'
                                        isShowDetails={false}
                                        dataArray={[
                                            { value: computeSummary?.[0]?.used ?? 0, name: 'Used', color: '#B7EAF4' },
                                            { value: computeSummary?.[0]?.total ?? 0, name: 'Total', color: '#D9D9D9' }
                                        ]}
                                    />
                                </ECPGrid>

                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPDonutChart
                                        outerWidth={'140px'}
                                        innerWidth={'120px'}
                                        chartHeading='VCPU'
                                        centerTextView='Ratio'
                                        isShowDetails={false}
                                        dataArray={[
                                            { value: computeSummary?.[1]?.used ?? 0, name: 'Used', color: '#BFE6E0' },
                                            { value: computeSummary?.[1]?.total ?? 0, name: 'Total', color: '#D9D9D9' }
                                        ]}
                                    />
                                </ECPGrid>

                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    {(() => {
                                        // Safely parse strings like "2 TB"
                                        const usedStr = computeSummary?.[2]?.used ?? '';
                                        const totalStr = computeSummary?.[2]?.total ?? '';
                                        const [usedNumStr = '0', usedUnit = ''] = typeof usedStr === 'string' ? usedStr.split(' ') : [];
                                        const [totalNumStr = '0', totalUnit = ''] = typeof totalStr === 'string' ? totalStr.split(' ') : [];
                                        const usedNum = Number(usedNumStr);
                                        const totalNum = Number(totalNumStr);
                                        const unit = usedUnit || totalUnit;

                                        return (
                                            <ECPDonutChart
                                                outerWidth={'140px'}
                                                innerWidth={'120px'}
                                                chartHeading={`RAM (${unit})`}
                                                centerTextView='Ratio'
                                                isShowDetails={false}
                                                dataArray={[
                                                    { value: Number.isFinite(usedNum) ? usedNum : 0, name: 'Used', color: '#D5F0C1' },
                                                    { value: Number.isFinite(totalNum) ? totalNum : 0, name: 'Total', color: '#D9D9D9' }
                                                ]}
                                            />
                                        );
                                    })()}
                                </ECPGrid>
                            </ECPGrid>
                        )}
                    </ECPBox>
                    {/* ===== Alpha Block Storage Summary ===== */}
                    <ECPBox
                        sx={{ height: "210px", boxShadow: "1px 2px 7px #888888", borderRadius: "8px", margin: "0 13px 0 0" }}
                        role="status"
                        aria-live="polite"
                        aria-busy={isLoading(volumeSummaryStatus)}
                    >
                        {/* Header */}
                        <ECPGrid container sx={{ padding: "8px", borderBottom: "1px solid #DADADA", alignItems: 'center' }}>
                            <ECPGrid size={10}>
                                {isLoading(volumeSummaryStatus) ? (
                                    <ECPSkeleton animation="wave" headerLine />
                                ) : (
                                    <ECPTypography>Alpha Block Storage Summary</ECPTypography>
                                )}
                            </ECPGrid>
                            <ECPGrid size={2} textAlign={'end'}>
                                <ECPIconButton
                                    onClick={refreshVolumeSummary}
                                    sx={{ padding: "0", color: "#000" }}
                                    disabled={isLoading(volumeSummaryStatus)}
                                >
                                    <ECPMuiIcon iconName='Refresh' />
                                </ECPIconButton>
                            </ECPGrid>
                        </ECPGrid>

                        {isLoading(volumeSummaryStatus) ? (
                            // ---------- SKELETON CONTENT ----------
                            <ECPGrid container sx={{ position: "relative", top: "10px" }}>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading Volume donut" />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading Volume Snapshots donut" />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading Volume Storage donut" />
                                </ECPGrid>
                            </ECPGrid>
                        ) : (
                            // ---------- REAL CONTENT ----------
                            <ECPGrid container sx={{ position: "relative", top: "10px" }}>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPDonutChart
                                        outerWidth={'140px'}
                                        innerWidth={'120px'}
                                        chartHeading='VOLUME'
                                        centerTextView='Ratio'
                                        navigateUrl="/storage/alpha-block-storage/volumes"
                                        onNavigate={navigateToChartPage}
                                        isShowDetails={false}
                                        dataArray={[
                                            { value: volumeSummary?.[0]?.current ?? 0, name: 'Used', color: '#E1C9F7' },
                                            { value: volumeSummary?.[0]?.max ?? 0, name: 'Total', color: '#D9D9D9' }
                                        ]}
                                    />
                                </ECPGrid>

                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPDonutChart
                                        outerWidth={'140px'}
                                        innerWidth={'120px'}
                                        chartHeading='VOLUME SNAPSHOTS'
                                        navigateUrl="/storage/alpha-block-storage/snapshots"
                                        onNavigate={navigateToChartPage}
                                        centerTextView='Ratio'
                                        isShowDetails={false}
                                        dataArray={[
                                            { value: volumeSummary?.[2]?.current ?? 0, name: 'Used', color: '#F7B5B5' },
                                            { value: volumeSummary?.[2]?.max ?? 0, name: 'Total', color: '#D9D9D9' }
                                        ]}
                                    />
                                </ECPGrid>

                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    {(() => {
                                        // Safely parse "880 1000" like values if they come as "880 GB"
                                        const cur = volumeSummary?.[1]?.current ?? '';
                                        const max = volumeSummary?.[1]?.max ?? '';
                                        const [curNumStr = '0', curUnit = ''] = typeof cur === 'string' ? cur.split(' ') : [];
                                        const [maxNumStr = '0', maxUnit = ''] = typeof max === 'string' ? max.split(' ') : [];
                                        const curNum = Number(curNumStr);
                                        const maxNum = Number(maxNumStr);
                                        const unit = curUnit || maxUnit;

                                        return (
                                            <ECPDonutChart
                                                outerWidth={'140px'}
                                                innerWidth={'120px'}
                                                chartHeading={`VOLUME STORAGE (${unit})`}
                                                centerTextView='Ratio'
                                                isShowDetails={false}
                                                dataArray={[
                                                    { value: Number.isFinite(curNum) ? curNum : 0, name: 'Used', color: '#F9C6D1' },
                                                    { value: Number.isFinite(maxNum) ? maxNum : 0, name: 'Total', color: '#D9D9D9' }
                                                ]}
                                            />
                                        );
                                    })()}
                                </ECPGrid>
                            </ECPGrid>
                        )}
                    </ECPBox>
                </ECPGrid>

                <ECPGrid size={6}>
                    <ECPBox sx={{ height: "210px", boxShadow: "1px 2px 7px #888888", borderRadius: "8px", margin: "13px 10px 0 0" }}
                        role="status"
                        aria-live="polite"
                        aria-busy={isLoading(networkSummaryStatus)}>
                        {/* Header */}
                        <ECPGrid container sx={{ padding: "8px", borderBottom: "1px solid #DADADA", alignItems: 'center' }}>
                            <ECPGrid size={10}>
                                {isLoading(networkSummaryStatus) ? (
                                    <ECPSkeleton animation="wave" headerLine />
                                ) : (
                                    <ECPTypography>Network Summary</ECPTypography>
                                )}
                            </ECPGrid>
                            <ECPGrid size={2} textAlign={'end'}>
                                <ECPIconButton
                                    onClick={refreshNetworkSummary}
                                    sx={{ padding: "0", color: "#000" }}
                                    disabled={isLoading(networkSummaryStatus)}  // optional: disable while loading
                                >
                                    <ECPMuiIcon iconName='Refresh' />
                                </ECPIconButton>
                            </ECPGrid>
                        </ECPGrid>

                        {isLoading(networkSummaryStatus) ? (
                            // ---------- SKELETON CONTENT ----------
                            <ECPGrid container sx={{ position: "relative", top: "11px" }}>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading Networks donut" />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading Load Balancers donut" />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPSkeleton animation="wave" donutDiameter={140} sx={{ margin: '0 auto', display: 'block' }} aria-label="Loading Routers donut" />
                                </ECPGrid>
                            </ECPGrid>
                        ) : (
                            // ---------- REAL CONTENT ----------
                            <ECPGrid container sx={{ position: "relative", top: "11px" }}>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPDonutChart
                                        outerWidth={'140px'}
                                        innerWidth={'120px'}
                                        chartHeading='NETWORKS'
                                        navigateUrl="/network/networks"
                                        onNavigate={navigateToChartPage} 
                                        centerTextView='Ratio'
                                        isShowDetails={false}
                                        dataArray={[
                                            { value: networkSummary?.networks ?? 0, name: 'Used', color: '#FFD1C1' }
                                        ]}
                                    />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPDonutChart
                                        outerWidth={'140px'}
                                        innerWidth={'120px'}
                                        chartHeading='LOAD BALANCERS'
                                        navigateUrl="/network/load-balancers"
                                        onNavigate={navigateToChartPage}
                                        centerTextView='Ratio'
                                        isShowDetails={false}
                                        dataArray={[
                                            { value: networkSummary?.load_balancers ?? 0, name: 'Used', color: '#F9C6D1' }
                                        ]}
                                    />
                                </ECPGrid>
                                <ECPGrid size={4} sx={{ paddingLeft: "20px" }}>
                                    <ECPDonutChart
                                        outerWidth={'140px'}
                                        innerWidth={'120px'}
                                        chartHeading='ROUTERS'
                                        navigateUrl="/network/router"
                                        onNavigate={navigateToChartPage}
                                        centerTextView='Ratio'
                                        isShowDetails={false}
                                        dataArray={[
                                            { value: networkSummary?.routers ?? 0, name: 'Used', color: '#DAD3F0' }
                                        ]}
                                    />
                                </ECPGrid>
                            </ECPGrid>
                        )}
                    </ECPBox>
                    {/* ===== Alpha Object Store Summary ===== */}
                    <ECPBox
                        sx={{ height: "210px", boxShadow: "1px 2px 7px #888888", borderRadius: "8px", margin: "13px 10px 0 0" }}
                        role="status"
                        aria-live="polite"
                        aria-busy={isLoading(objectStoreSummaryStatus)}
                    >
                        {/* Header */}
                        <ECPGrid container sx={{ padding: "8px", borderBottom: "1px solid #DADADA", alignItems: 'center' }}>
                            <ECPGrid size={10}>
                                {isLoading(objectStoreSummaryStatus) ? (
                                    <ECPSkeleton animation="wave" headerLine />
                                ) : (
                                    <ECPTypography>Alpha Object Store Summary</ECPTypography>
                                )}
                            </ECPGrid>
                            <ECPGrid size={2} textAlign={'end'}>
                                <ECPIconButton
                                    onClick={refreshObjectStoreSummary}
                                    sx={{ padding: "0", color: "#000" }}
                                    disabled={isLoading(objectStoreSummaryStatus)}
                                >
                                    <ECPMuiIcon iconName='Refresh' />
                                </ECPIconButton>
                            </ECPGrid>
                        </ECPGrid>

                        {isLoading(objectStoreSummaryStatus) ? (
                            // ---------- SKELETON CONTENT (3 rectangular tiles) ----------
                            <ECPGrid container sx={{ position: "relative", bottom: "7px", padding: "0 6px" }}>
                                <ECPGrid size={4}>
                                    <ECPBox sx={{ height: "145px", margin: "18px 7px 0px 7px", borderRadius: "10px" }}>
                                        <ECPSkeleton animation="wave" variant="rectangular" width="100%" height="100%" sx={{ borderRadius: "10px" }} />
                                    </ECPBox>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <ECPBox sx={{ height: "145px", margin: "18px 7px 0px 7px", borderRadius: "10px" }}>
                                        <ECPSkeleton animation="wave" variant="rectangular" width="100%" height="100%" sx={{ borderRadius: "10px" }} />
                                    </ECPBox>
                                </ECPGrid>
                                <ECPGrid size={4}>
                                    <ECPBox sx={{ height: "145px", margin: "18px 7px 0px 7px", borderRadius: "10px" }}>
                                        <ECPSkeleton animation="wave" variant="rectangular" width="100%" height="100%" sx={{ borderRadius: "10px" }} />
                                    </ECPBox>
                                </ECPGrid>
                            </ECPGrid>
                        ) : (
                            // ---------- REAL CONTENT ----------
                            <ECPGrid container sx={{ position: "relative", bottom: "7px", padding: "0 6px" }}>
                                <ECPGrid size={4}>
                                    <ECPBox sx={{
                                        height: "145px",
                                        background: "#D5F0C1",
                                        margin: "18px 7px 0px 7px",
                                        borderRadius: "10px",
                                        justifyItems: "center",
                                        alignContent: "center",
                                        
                                        cursor:  'pointer'
                                    }}
                                    onClick={()=>{
                                        navigate('/storage/Alpha-object-store/Buckets')
                                    }}>
                                        <ECPTypography sx={{ fontSize: "35px", fontWeight: "600" }}>
                                            {objectStoreSummary?.container_count ?? 0}
                                        </ECPTypography>
                                        <ECPTypography>
                                            Number of Buckets
                                        </ECPTypography>
                                    </ECPBox>
                                </ECPGrid>

                                <ECPGrid size={4}>
                                    <ECPBox sx={{
                                        height: "145px",
                                        background: "#CFE6D8",
                                        margin: "18px 7px 0px 7px",
                                        borderRadius: "10px",
                                        justifyItems: "center",
                                        alignContent: "center"
                                    }}>
                                        <ECPTypography sx={{ fontSize: "35px", fontWeight: "600" }}>
                                            {objectStoreSummary?.total_objects ?? 0}
                                        </ECPTypography>
                                        <ECPTypography>
                                            Number of Objects
                                        </ECPTypography>
                                    </ECPBox>
                                </ECPGrid>

                                <ECPGrid size={4}>
                                    {(() => {
                                        const sizeHuman = objectStoreSummary?.total_size_human ?? '';
                                        const [numStr = '0', unit = ''] = typeof sizeHuman === 'string' ? sizeHuman.split(' ') : [];
                                        const num = Number(numStr);
                                        return (
                                            <ECPBox sx={{
                                                height: "145px",
                                                background: "#E3F3D9",
                                                margin: "18px 7px 0px 7px",
                                                borderRadius: "10px",
                                                justifyItems: "center",
                                                alignContent: "center"
                                            }}>
                                                <ECPTypography sx={{ fontSize: "35px", fontWeight: "600" }}>
                                                    {Number.isFinite(num) ? num : 0}
                                                </ECPTypography>
                                                <ECPTypography sx={{ textAlign: "center", padding: "0 30px" }}>
                                                    Total Number of Bytes ({unit})
                                                </ECPTypography>
                                            </ECPBox>
                                        );
                                    })()}
                                </ECPGrid>
                            </ECPGrid>
                        )}
                    </ECPBox>
                </ECPGrid>
            </ECPGrid>
            <ECPGrid container sx={{ marginTop: "15px", display: 'block', marginRight: "9px" }}>
                <ECPBox sx={{ boxShadow: "1px 2px 7px #888888", borderRadius: "8px" }}>
                    <ECPGrid container sx={{ padding: "8px", borderBottom: "1px solid #DADADA" }}>
                        <ECPGrid size={10}>
                            <ECPTypography>
                                Usage Summary
                            </ECPTypography>
                        </ECPGrid>
                        <ECPGrid size={2} textAlign={'end'}>
                            <ECPIconButton onClick={refreshUsageSummary} sx={{ padding: "0", color: "#000" }}>
                                <ECPMuiIcon iconName='Refresh' />
                            </ECPIconButton>
                        </ECPGrid>
                    </ECPGrid>


                    <div className="usage-time-container">
                        <div className="usage-time-left">
                            <div style={{ fontSize: 14 }}>Select a period of time to query its usage</div>
                            <div className="date-row">
                                <div className="date-field">
                                    <label style={{ fontSize: 12 }}>Start Date</label>
                                    <ECPTextField
                                        className="date-input"
                                        type="date"
                                        placeholder="MM/DD/YYYY"
                                        variant={'outlined'}
                                        size='small'
                                        value={startData}
                                        slotProps={{
                                            input: {
                                                maxRows: '2026-01-24'
                                            },
                                        }}
                                        onChange={(event: any) => {
                                            if (new Date(event.target.value) < new Date()) {
                                                setStartDate(event.target.value);
                                            } else {
                                                setStartDate('');
                                            }
                                        }}
                                    />
                                </div>
                                <div className="date-field">
                                    <label style={{ fontSize: 12 }}>End Date</label>
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                        <ECPTextField
                                            className="date-input"
                                            type="date"
                                            placeholder="MM/DD/YYYY"
                                            variant={'outlined'}
                                            size='small'
                                            disabled={startData === ''}
                                            value={endData}
                                            onChange={(event: any) => {
                                                if (new Date(startData) < new Date(event.target.value) && new Date(event.target.value) < new Date()) {
                                                    setEndDate(event.target.value);
                                                } else {
                                                    setEndDate('');
                                                }
                                            }}
                                        />
                                        <button className="submit-button" onClick={(() => {
                                            if (startData !== '' && endData !== '') {
                                                const reqParam = {
                                                    from: startData,
                                                    to: endData,
                                                    sort_by: "instance_name",
                                                    sort_dir: "asc",
                                                    refresh: true,
                                                    page_size: 0
                                                }
                                                setUsageSammaryParam(reqParam);
                                                dispatch(fetchUsageSummary(reqParam));
                                            }
                                        })}>SUBMIT</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <ECPGrid container>
                            <div className="usage-stats">
                                {
                                    usageSummary?.summary_rows && usageSummary?.summary_rows.map((row: any) => {
                                        return (
                                            <div className="usage-stat-item">
                                                <span>{row?.title}:</span>
                                                <span>{row?.value}</span>
                                            </div>
                                        )
                                    })
                                }
                            </div>
                            <ECPBox>
                                <ECPButton
                                    onClick={() => {
                                        if (startData !== '' && endData !== '') {
                                            const param = {
                                                from: startData,
                                                to: endData
                                            };
                                            dispatch(downloadCSVSummary(param));
                                        }
                                    }}
                                    variant='outlined'
                                    sx={{ border: "1px solid rgb(0, 129, 167)", color: "rgb(0, 129, 167)" }}
                                    startIcon={<ECPMuiIcon iconName={'FileDownload'}></ECPMuiIcon>}
                                    label={'DOWNLOAD CSV SUMMARY'}></ECPButton>
                            </ECPBox>
                        </ECPGrid>

                    </div>

                    {/* Dummy table below the chart */}
                    <div style={{ padding: '0 12px' }}>
                        {/* Columns and rows for ECPTable */}
                        {/* Define columns inline for the dummy data */}
                        <ECPTable
                            columns={usageTableColumns}
                            rows={usageSummaryItems}
                            showRefreshButton={false}
                            showActionButton={false}
                            showDeleteButton={false}
                            showCheckBox={false}
                            doPaginationAndSorting={handleSortingAndPagination}
                            pageNumber={pageNumber}
                            perPage={rowsPerPage}
                            totalItem={filteredData?.length > 0 ? filteredData?.length : usageSummaryItems?.length}
                            rowsPerPageOptions={[5, 10, 20]}
                            pageSize={Utils?.constants?.pageSize}
                        />
                    </div>
                </ECPBox>
            </ECPGrid>
        </ECPBox>

    )
}

export default Dashboard;