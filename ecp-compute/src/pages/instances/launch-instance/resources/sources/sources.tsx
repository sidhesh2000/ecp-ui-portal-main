import {
    ECPAlert, ECPButton, ECPGrid, ECPInput, ECPMuiIcon, ECPRadioGroup, ECPSelect, ECPTable, ECPTableSearch, ECPTypography,
    //ECPTooltip 
} from 'ecp-design-system';
import './sources.scss'
import { Utils, sortTableData, applyClientSideFilters, applyPagination, convertSizeToBytes } from 'ecp-utils-lib';
import { useEffect, useLayoutEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchLaunchInstanceVolumeType, fetchLaunchInstanceVolumeList, fetchLaunchInstanceVolumeSnapshotList } from '../../../../../slices/launch-instance-silce';
import { fetchImageList } from "../../../../../slices/image-list-slice";
// import volumeIcon from '../../../../../assets/Volume.svg';
// import volumeEncIcon from '../../../../../assets/Volume with ENC.svg';
// import snapshotIcon from '../../../../../assets/Snapshot.svg';
// import snapshotEncIcon from '../../../../../assets/Snapshot with ENC.svg';

interface SourceProps {
    SourceTabInfo: SourceInfo;
    getSourceInfo: (property: SourceInfo) => void;
}

export interface SourceInfo {
    bootSource: string;
    isCreateNewVolume: string;
    volumeType: string;
    volumeSize: string;
    isDeleteVolumeOnInstanceDelete: string;
    allocated: Array<any>
}

const SELECT_VOLUME_TYPE = 'select_volume_type';

const Sources = (props: SourceProps) => {
    const dispatch = useDispatch();
    const location = useLocation();
    type RootState = ReturnType<typeof store.getState>;
    const instanceType = useSelector((state: RootState) => state.launchInstanceReducer.instanceType);
    // const gpuRequired = useSelector((state: RootState) => state.launchInstanceReducer.gpuRequired);
    const volumeTypeList = useSelector((state: RootState) => state.launchInstanceReducer?.volumeTypes);
    const volumeTypeListStatus = useSelector((state: RootState) => state.launchInstanceReducer.volumeTypesStatus);
    const imageList = useSelector((state: RootState) => state.imageListReducer?.items?.data);
    const imageListStatus = useSelector((state: RootState) => state.imageListReducer.status);
    const volumeList = useSelector((state: RootState) => state.launchInstanceReducer?.volumeList);
    const volumeListStatus = useSelector((state: RootState) => state.launchInstanceReducer.volumeListStatus);
    const volumeSnapshotList = useSelector((state: RootState) => state.launchInstanceReducer?.volumeSnapshotList?.data);
    const volumeSnapshotListStatus = useSelector((state: RootState) => state.launchInstanceReducer.volumeSnapshotListStatus);
    const isFirstRender = useRef(true);
    const DetailsInfoAvailabilityZone = useSelector((state: RootState) => state.launchInstanceReducer.availabilityZone);
    const [volumeSizeTouched, setVolumeSizeTouched] = useState(false);
    const [encryption, setEncryption] = useState<boolean>(false);
    // Check if navigated from volume list with selected volume
    const selectedVolumeFromNavigation = (location.state as any)?.selectedVolume;

    // Check if navigated from volume snapshot list with selected snapshot
    const selectedSnapshotFromNavigation = (location.state as any)?.volSnapShotDetails;

    // Check if navigated from image list with selected image
    // const selectedImageFromNavigation = (location.state as any)?.imgDetails;

    // const [payload, setPayload] = useState<SourceInfo>({
    //     bootSource: selectedSnapshotFromNavigation ? 'volume_snapshot' : (selectedVolumeFromNavigation ? 'volume' : (selectedImageFromNavigation ? 'image' : props.SourceTabInfo.bootSource)),
    //     isCreateNewVolume: (selectedSnapshotFromNavigation || selectedVolumeFromNavigation) ? 'no' : props.SourceTabInfo.isCreateNewVolume,
    //     volumeType: props.SourceTabInfo.volumeType,
    //     volumeSize: selectedSnapshotFromNavigation ? selectedSnapshotFromNavigation.size?.toString() : (selectedVolumeFromNavigation ? selectedVolumeFromNavigation.size?.toString() : (selectedImageFromNavigation ? (location?.state?.imgSize?.toString()) : props.SourceTabInfo.volumeSize.split(' ')[0])),
    //     isDeleteVolumeOnInstanceDelete: props.SourceTabInfo.isDeleteVolumeOnInstanceDelete || 'no',
    //     allocated: selectedSnapshotFromNavigation ? [selectedSnapshotFromNavigation] : (selectedVolumeFromNavigation ? [selectedVolumeFromNavigation] : (selectedImageFromNavigation ? [selectedImageFromNavigation] : props.SourceTabInfo.allocated)),
    // })
    const [payload, setPayload] = useState<SourceInfo>(
        () => ({
            ...props.SourceTabInfo,
            volumeType: props.SourceTabInfo.volumeType || SELECT_VOLUME_TYPE,
        })
    );
    const [volumeTypeTouched, setVolumeTypeTouched] = useState(false);
    //Volume size based on allocated
    const [allocatedMinimumSizeGB, setAllocatedMinimumSizeGB] = useState(0);
    const columns: any = {
        image: [
            {
                id: 'name',
                type: 'text',
                disablePadding: true,
                label: 'Name'
            },
            {
                id: 'type',
                type: 'text',
                disablePadding: false,
                label: 'Type',
            },
            {
                id: 'status',
                type: 'text',
                disablePadding: false,
                label: 'Status',
            },
            {
                id: 'visibility',
                type: 'text',
                disablePadding: false,
                label: 'Visibility',
            },
            {
                id: 'protected',
                type: 'text',
                disablePadding: false,
                label: 'Protection',
            },
            {
                id: 'disk_format',
                type: 'text',
                disablePadding: false,
                label: 'Disk Format',
            },
            {
                id: 'size',
                type: 'text',
                disablePadding: false,
                label: 'Size',
            },
            {
                label: '',
                id: 'action',
                type: 'action',
                disablePadding: false
            }
        ],
        instance_snapshot: [
            {
                id: 'name',
                type: 'text',
                disablePadding: true,
                label: 'Name'
            },
            {
                id: 'type',
                type: 'text',
                disablePadding: false,
                label: 'Type',
            },
            {
                id: 'status',
                type: 'text',
                disablePadding: false,
                label: 'Status',
            },
            {
                id: 'visibility',
                type: 'text',
                disablePadding: false,
                label: 'Visibility',
            },
            {
                id: 'protected',
                type: 'text',
                disablePadding: false,
                label: 'Protection',
            },
            {
                id: 'disk_format',
                type: 'text',
                disablePadding: false,
                label: 'Disk Format',
            },
            {
                id: 'size',
                type: 'text',
                disablePadding: false,
                label: 'Size',
            },
            {
                label: '',
                id: 'action',
                type: 'action',
                disablePadding: false
            }
        ],
        volume: [
            {
                id: 'name',
                type: 'text',
                disablePadding: true,
                label: 'Name'
            },
            {
                id: 'description',
                type: 'text',
                disablePadding: false,
                label: 'Description',
            },
            {
                id: 'size',
                type: 'text',
                disablePadding: false,
                label: 'Size',
            },
            {
                id: 'status',
                type: 'text',
                disablePadding: false,
                label: 'Status',
            },
            {
                id: 'availability_zone',
                type: 'text',
                disablePadding: false,
                label: 'Available Zones',
            },
            {
                id: 'volume_type',
                type: 'text',
                disablePadding: false,
                label: 'Volume Type(s)',
            },
            {
                id: 'encrypted',
                type: 'text',
                disablePadding: false,
                label: 'Encrypted',
            },
            {
                id: 'has_snapshots',
                type: 'text',
                disablePadding: false,
                label: 'Has Snapshot',
            },
            {
                label: '',
                id: 'action',
                type: 'action',
                disablePadding: false
            }
        ],
        volume_snapshot: [
            {
                id: 'name',
                type: 'text',
                disablePadding: true,
                label: 'Name'
            },
            {
                id: 'description',
                type: 'text',
                disablePadding: false,
                label: 'Description',
            },
            {
                id: 'size',
                type: 'text',
                disablePadding: false,
                label: 'Size',
            },
            {
                id: 'status',
                type: 'text',
                disablePadding: false,
                label: 'Status',
            },
            {
                id: 'group_snapshot_name',
                type: 'text',
                disablePadding: false,
                label: 'Group Snapshot Name'
            },
            {
                id: 'volume_name',
                type: 'text',
                disablePadding: false,
                label: 'Volume Name'
            },
            {
                id: 'encrypted',
                type: 'text',
                disablePadding: false,
                label: 'Encrypted',
            },
            {
                label: '',
                id: 'action',
                type: 'action',
                disablePadding: false
            }
        ]
    };
    const [volumeTypeListOptions, setVolumeTypeListOptions] = useState<Array<{ label: string; value: any }>>([]);
    const [bootSourceOptions] = useState<Array<{ label: string; value: any }>>([
        { label: 'Images', value: 'image' },
        { label: 'Instance Snapshot', value: 'instance_snapshot' },
        { label: 'Volume', value: 'volume' },
        { label: 'Volume Snapshot', value: 'volume_snapshot' }
    ]);


    const [allAvailableList, setAllAvailableList] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [pageInit, setPageInit] = useState(false);
    const [order, setOrder] = useState("desc");
    const [orderBy, setOrderBy] = useState<string>("");
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [availableList, setAvailableList] = useState([] as any[]);
    const [searchData, setSearchData] = useState<string[]>([]);
    const [allocatedList, setAllocatedList] = useState<any[]>(
        () => [...(props.SourceTabInfo.allocated || [])]
    );
    // const availableVolumeCount = volumeList?.meta?.counts?.available ?? 0;
    const availableVolumeCount = volumeList?.meta?.total ?? 0;

    //Volume Size validation for selecting from available to allocated 
    const [volumeSizeError, setVolumeSizeError] = useState("");


    const volumeFilteredCount =
        volumeList?.meta?.total ??
        volumeList?.meta?.count ?? volumeList?.data?.length ?? 0;

    // Ensure parent gets updated when volume/snapshot/image selected from navigation
    // useEffect(() => {
    //     if (selectedVolumeFromNavigation || selectedSnapshotFromNavigation || selectedImageFromNavigation) {
    //         // Mark that we've done first render so the useEffect will trigger on payload
    //         isFirstRender.current = false;
    //         // Call immediately with the navigation data
    //         const navigationPayload: SourceInfo = {
    //             bootSource: selectedSnapshotFromNavigation ? 'volume_snapshot' : (selectedImageFromNavigation ? 'image' : 'volume'),
    //             isCreateNewVolume: 'no',
    //             volumeType: props.SourceTabInfo.volumeType,
    //             volumeSize: selectedSnapshotFromNavigation ? selectedSnapshotFromNavigation.size?.toString() : (selectedVolumeFromNavigation ? selectedVolumeFromNavigation.size?.toString() : (selectedImageFromNavigation ? selectedImageFromNavigation.size?.toString() : '')),
    //             isDeleteVolumeOnInstanceDelete: props.SourceTabInfo.isDeleteVolumeOnInstanceDelete || 'no',
    //             allocated: selectedSnapshotFromNavigation ? [selectedSnapshotFromNavigation] : (selectedVolumeFromNavigation ? [selectedVolumeFromNavigation] : (selectedImageFromNavigation ? [selectedImageFromNavigation] : []))
    //         };
    //         props.getSourceInfo(navigationPayload);
    //     }
    // }, []);

    useEffect(() => {
        if (volumeTypeListStatus === 'idle') {
            dispatch(fetchLaunchInstanceVolumeType({ refresh: false }));
        } else if (volumeTypeListStatus === 'succeeded') {
            let items = volumeTypeList?.data || volumeTypeList || [];
            if (items) {
                // Step 1: Filter by Availability Zone
                let zoneFiltered = items;
                if (DetailsInfoAvailabilityZone === 'zone1') {
                    // For zone1, keep only types that contain "az1"
                    zoneFiltered = items.filter((type: any) =>
                        String(type.name).toLowerCase().includes("az1")
                    );
                } else if (DetailsInfoAvailabilityZone === 'zone2') {
                    // For zone2, keep only types that contain "az2"
                    zoneFiltered = items.filter((type: any) =>
                        String(type.name).toLowerCase().includes("az2")
                    );
                }

                // Step 2: Filter based on encryption checkbox
                let filteredItems = zoneFiltered;
                if (encryption) {
                    // If encryption is enabled, show only encrypted types (contain "enc")
                    filteredItems = zoneFiltered.filter((type: any) =>
                        String(type.name).toLowerCase().includes('enc')
                    );
                } else if (!encryption) {
                    // If encryption is disabled, exclude encrypted types
                    filteredItems = zoneFiltered.filter((type: any) =>
                        !String(type.name).toLowerCase().includes('enc')
                    );
                }

                setVolumeTypeListOptions((filteredItems || []).map((a: any) => ({ label: a.name, value: a.id })));
            }

            // if (items) {    // Filter based on encryption checkbox
            //     let filteredItems = items;

            //     if (encryption) {
            //         filteredItems = items.filter((type: any) =>
            //             String(type.name).toLowerCase().includes('enc') ||
            //             String(type.id).toLowerCase().includes('enc')
            //         );
            //     }
            //     setVolumeTypeListOptions((filteredItems || []).map((a: any) => ({ label: a.name, value: a.id })));
            // }
        }
    }, [volumeTypeListStatus, dispatch, encryption, DetailsInfoAvailabilityZone]);

    useEffect(() => {
        if (volumeTypeListStatus !== 'succeeded' || volumeTypeListOptions.length === 0) {
            return;
        }

        const hasMatchingVolumeType = volumeTypeListOptions.some(
            (option) => String(option.value) === String(payload.volumeType)
        );

        if (!payload.volumeType || !hasMatchingVolumeType) {
            setPayload((currentPayload) => ({
                ...currentPayload,
                volumeType: SELECT_VOLUME_TYPE,
            }));
        }
    }, [volumeTypeListOptions, payload.volumeType]);

    // Initialize volume list when navigated from volume list
    useEffect(() => {
        if (selectedVolumeFromNavigation) {
            dispatch(fetchLaunchInstanceVolumeList(
                {
                    page: pageNumber,
                    per_page: rowsPerPage,
                    status: "available",
                    sort: `${orderBy}:${order}`,
                    az: DetailsInfoAvailabilityZone.toLowerCase(),

                }
            ));
        }
    }, [selectedVolumeFromNavigation, dispatch]);

    // Initialize snapshot list when navigated from snapshot list
    useEffect(() => {
        if (selectedSnapshotFromNavigation) {
            dispatch(fetchLaunchInstanceVolumeSnapshotList({ refresh: false }));
        }
    }, [selectedSnapshotFromNavigation, dispatch]);

    useEffect(() => {
        if (imageListStatus === 'idle') {
            dispatch(fetchImageList({ refresh: false }));
        } else if (imageListStatus === "succeeded" && imageList && (payload.bootSource === 'image' || payload.bootSource === 'instance_snapshot')) {
            const type = (payload.bootSource === 'image') ? `Image` : `Snapshot`;
            let formattedRows = imageList?.filter((imageItem: any) => imageItem.type === type)
                .filter((image: any) => allocatedList.findIndex((itemInfo: any) => itemInfo.id === image.id) === -1)
                .map((list: any) => ({
                    id: list?.id,
                    name: list?.name,
                    type: list?.type,
                    status: list?.status,
                    visibility: list?.visibility,
                    protected: list?.protected,
                    disk_format: list?.disk_format,
                    size: list?.size,
                    min_ram: list?.min_ram, min_disk: list?.min_disk
                })) || [];
            // Apply additional filter for availableList
            formattedRows = formattedRows.filter((item: any) =>
                item.status === 'Active' &&
                item.disk_format !== 'AKI' &&
                item.disk_format !== 'ARI' &&
                item.type !== 'snapshot' &&
                (instanceType === 'vm' ? true : item.name?.toLowerCase().includes('-bm'))
                // (instanceType !== 'baremetal' && gpuRequired !== 'yes' ? true : item.name?.toLowerCase().includes('bm-'))
            );
            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage)
            setAllAvailableList(formattedRows)
            setAvailableList(formattedRows?.slice(start, end));
        }
    }, [imageListStatus, imageList, allocatedList,
        // pageNumber, rowsPerPage, 
        payload.bootSource]);

    useEffect(() => {
        if (volumeListStatus === "succeeded" && volumeList && payload.bootSource === 'volume') {
            const formattedRows = volumeList?.data?.filter((volume: any) => allocatedList.findIndex((itemInfo: any) => itemInfo.id === volume.id) === -1)
                .filter((volume: any) => volume.status?.toLowerCase() === 'available' && (!DetailsInfoAvailabilityZone || volume.availability_zone?.toLowerCase() === DetailsInfoAvailabilityZone.toLowerCase()))
                .map((list: any) => {
                    // const isEncrypted = list?.encrypted?.toLowerCase() === 'yes';
                    // const encryptionTooltip = isEncrypted ? 'Volume with Encryption' : 'Volume without Encryption';
                    // const selectedImage = isEncrypted ? volumeEncIcon : volumeIcon;

                    return {
                        id: list?.id,
                        // name: (
                        //     <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        //         {/* <ECPTooltip title={encryptionTooltip} placement="top" arrow>
                        //             <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        //                 <img src={selectedImage} alt={encryptionTooltip} style={{ width: '24px', height: '24px' }} />
                        //             </span>
                        //         </ECPTooltip> */}
                        //         <ECPTypography variant="body2">{list?.name}</ECPTypography>
                        //     </div>
                        // ),
                        name: list?.name,
                        size: list?.size,
                        description: list?.description,
                        status: list?.status,
                        availability_zone: list?.availability_zone,
                        volume_type: list?.type,
                        has_snapshots: list?.snapshot,
                        encrypted: list?.encrypted
                    };
                }) || [];
            setAvailableList(formattedRows);
        }
    }, [volumeListStatus, volumeList, payload.bootSource]);

    useLayoutEffect(() => {
        if (!pageInit) {
            setPageInit(true);
        }
    }, [pageInit]);

    useEffect(() => {
        if (pageInit && payload.bootSource === "volume" && (order !== "" || pageNumber !== 0)) {
            const extractedObj = searchData?.reduce((acc: any, curr: any) => {
                // Transform key names for search parameters
                let columnKey = curr.column;
                if (columnKey === "availability_zone") {
                    columnKey = "az";
                } else if (columnKey === "volume_type") {
                    columnKey = "type";
                }
                acc[columnKey] = curr.value;
                return acc;
            }, {} as Record<string, string>);
            const objPayload = {
                ...extractedObj,
                page: pageNumber,
                per_page: rowsPerPage,
                status: "available",
                sort: `${orderBy}:${order}`,
                az: DetailsInfoAvailabilityZone.toLowerCase(),
            };
            dispatch(fetchLaunchInstanceVolumeList(objPayload));
        }
    }, [order, pageNumber, rowsPerPage]);


    const handleVolumeSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(rowsPerPage);
        setPageNumber(pageNumber);
        setOrderBy(orderBy);
        setOrder(order === "asc" ? "desc" : "asc");
    };

    useEffect(() => {
        if (volumeSnapshotListStatus === "succeeded" && volumeSnapshotList && payload.bootSource === 'volume_snapshot') {
            const formattedRows = volumeSnapshotList?.filter((volumeSnap: any) => allocatedList.findIndex((itemInfo: any) => itemInfo.id === volumeSnap.id) === -1).map((list: any) => {
                // const isEncrypted = list?.metadata?.enc?.toLowerCase() === 'yes';
                // const encryptionTooltip = isEncrypted ? 'Snapshot with Encryption' : 'Snapshot without Encryption';
                // const selectedImage = isEncrypted ? snapshotEncIcon : snapshotIcon;

                return {
                    id: list?.id,
                    // name: (
                    //     <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    //         <ECPTooltip title={encryptionTooltip} placement="top" arrow>
                    //             <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    //                 <img src={selectedImage} alt={encryptionTooltip} style={{ width: '24px', height: '24px' }} />
                    //             </span>
                    //         </ECPTooltip>
                    //         <ECPTypography variant="body2">{list?.name}</ECPTypography>
                    //     </div>
                    // ),
                    name: list?.name,
                    description: list?.description,
                    size: list?.size,
                    status: list?.status,
                    group_snapshot_name: list?.group_snapshot_name,
                    volume_name: list?.volume_name,
                    encrypted: list?.metadata?.enc ?? '-'
                };
            }) || [];
            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage)
            setAllAvailableList(formattedRows);
            setAvailableList(formattedRows?.slice(start, end));
        }
    }, [volumeSnapshotListStatus, volumeSnapshotList, allocatedList, pageNumber, rowsPerPage, payload.bootSource]);

    useEffect(() => {
        if (payload.bootSource === "volume") {
            return;
        }
        const filtered = applyClientSideFilters(allAvailableList, activeFilters);
        setFilteredData(filtered);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setAvailableList(paginated);
    }, [allAvailableList, activeFilters, pageNumber, rowsPerPage]);

    useEffect(() => {
        // Skip first render to avoid duplicate calls
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        props.getSourceInfo(payload);
    }, [payload]);

    // Update payload when instanceType changes to baremetal
    useEffect(() => {
        if (instanceType === 'baremetal' && payload.isCreateNewVolume !== 'no') {
            setPayload({
                ...payload,
                isCreateNewVolume: 'no',
                volumeType: SELECT_VOLUME_TYPE,
                volumeSize: '',
                isDeleteVolumeOnInstanceDelete: 'no'
            });
        }
    }, [instanceType]);

    //image and volume snapshot redirect
    useEffect(() => {
        switch (payload?.bootSource) {
            case "volume_snapshot":
                if (volumeSnapshotListStatus === "idle") {
                    dispatch(fetchLaunchInstanceVolumeSnapshotList({ refresh: false }));
                }
                break;
        }
    }, [payload?.bootSource]);

    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            // const sorted = sortTableData(allAvailableList, order, orderBy);
            let sorted = allAvailableList;
            // Custom sorting for size field
            if (orderBy === 'size') {
                sorted = [...allAvailableList].sort((a, b) => {
                    const aBytes = convertSizeToBytes(a.size);
                    const bBytes = convertSizeToBytes(b.size);
                    return order === 'asc' ? aBytes - bBytes : bBytes - aBytes;
                });
            } else {
                sorted = sortTableData(allAvailableList, order, orderBy);
            }
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setAvailableList(paginated);
            return setAllAvailableList(sorted);
        }
    }

    const refreshAvailableList = () => {
        switch (payload.bootSource) {
            case 'image':
                dispatch(fetchImageList({ refresh: true }));
                break;
            case 'instance_snapshot':
                dispatch(fetchImageList({ refresh: true }));
                break;
            case 'volume':
                dispatch(fetchLaunchInstanceVolumeList({
                    page: pageNumber,
                    per_page: rowsPerPage,
                    sort: `${orderBy}:${order}`,
                    status: "available",
                    az: DetailsInfoAvailabilityZone.toLowerCase(),
                    refresh: true,
                }));
                break;
            case 'volume_snapshot':
                dispatch(fetchLaunchInstanceVolumeSnapshotList({ refresh: true }));
                break;
        }
    }

    //Client search
    const getSearchDetail = (data: any) => {
        if (!data || data.length === 0) {
            // Clear all filters
            setActiveFilters([]);
            setPageNumber(1);
            return;
        }
        // Convert search data to filter format
        const newFilters = data.map((item: any) => ({
            id: Date.now() + Math.random(), // Unique ID
            column: item.column,
            value: item.value
        }));
        // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
        setActiveFilters(newFilters);
        setPageNumber(1);
    }

    const getVolumeListSearchDetial = (data: any) => {
        setSearchData(data || []);
        setPageNumber(1);

        const extractedObj = (data || []).reduce((acc: any, curr: any) => {
            let columnKey = curr.column;

            if (columnKey === "availability_zone") {
                columnKey = "az";
            } else if (columnKey === "volume_type") {
                columnKey = "type";
            }

            acc[columnKey] = curr.value;
            return acc;
        }, {});

        dispatch(fetchLaunchInstanceVolumeList({
            ...extractedObj,
            page: 1,
            per_page: rowsPerPage,
            status: "available",
            sort: `${orderBy}:${order}`,
            az: DetailsInfoAvailabilityZone.toLowerCase(),
        }));

    }

    // const resetListInfo = (bootSourceType: string) => {
    //     setAllAvailableList([]);
    //     setPageNumber(1);
    //     setRowsPerPage(10);
    //     setActiveFilters([]); // Store active search filters
    //     setFilteredData([]); // Store filtered data
    //     setAvailableList([] as any[]);
    //     setAllocatedList([]);
    //     setPayload({
    //         ...payload,
    //         bootSource: bootSourceType,
    //         volumeSize: '',
    //         volumeType: '',
    //         allocated: [],
    //         isDeleteVolumeOnInstanceDelete: 'no'
    //     })
    // }

    const resetListInfo = (bootSourceType: string) => {
        setAllAvailableList([]);
        setPageNumber(1);
        setRowsPerPage(10);
        setActiveFilters([]);
        setFilteredData([]);
        setAvailableList([]);
        setAllocatedList([]);
        setAllocatedMinimumSizeGB(0);
        setVolumeSizeTouched(false);
        setPayload({
            ...payload,
            bootSource: bootSourceType,
            volumeSize: '',
            volumeType: SELECT_VOLUME_TYPE,
            allocated: [],
            isDeleteVolumeOnInstanceDelete: 'no'
        });
    };


    const getSizeInGB = (size: any): number => {
        if (size === null || size === undefined || size === '') {
            return 0;
        }

        const value = parseFloat(String(size));

        if (Number.isNaN(value)) {
            return 0;
        }

        const unit = String(size).toUpperCase();

        let sizeInGB = value;

        if (unit.includes('MB')) {
            sizeInGB = value / 1024;
        } else if (unit.includes('TB')) {
            sizeInGB = value * 1024;
        }

        return Math.ceil(sizeInGB);
    };

    const updateAllocatedList = (itm: any, action: string) => {
        const usesVolumeSize =
            payload.bootSource === 'image' ||
            payload.bootSource === 'instance_snapshot';

        if (action === 'add') {
            const newAllocatedList = [itm];
            setAllocatedList(newAllocatedList);

            if (usesVolumeSize) {
                const allocatedSizeGB = getSizeInGB(itm.size);
                setAllocatedMinimumSizeGB(allocatedSizeGB);
                setPayload({
                    ...payload,
                    allocated: newAllocatedList,
                    volumeSize: `${allocatedSizeGB} GB`,
                });
            } else {
                setPayload({
                    ...payload,
                    allocated: newAllocatedList,
                });
            }
            return;
        }

        // Remove allocated item
        const removedSizeGB = getSizeInGB(itm.size);
        const newAllocatedList = allocatedList.filter(
            (item: any) => item.id !== itm.id
        );
        setAllocatedList(newAllocatedList);

        if (usesVolumeSize) {
            const currentVolumeSizeGB = getSizeInGB(payload.volumeSize);

            const newVolumeSizeGB = Math.max(
                0,
                currentVolumeSizeGB - removedSizeGB
            );

            setAllocatedMinimumSizeGB(0);
            setPayload({
                ...payload,
                allocated: newAllocatedList,
                volumeSize: `${newVolumeSizeGB} GB`,
            });
        } else {
            setPayload({
                ...payload,
                allocated: newAllocatedList,
            });
        }
    };


    return (
        <>
            <ECPGrid container>
                <ECPGrid size={9}>
                    <ECPTypography fontSize={'small'}>
                        {Utils.translate('compute.launchInstance.sourcePageInstruction')}
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid container size={3}>
                    <ECPGrid size={8}></ECPGrid>
                    <div style={{ display: "none" }}>
                        <ECPGrid size={4} textAlign={'end'}>
                            <ECPButton
                                label={Utils.translate('compute.launchInstance.helpCaps')}
                                variant="outlined"
                                startIcon={<ECPMuiIcon iconName="HelpOutline" />}
                                size="small"
                                color="primary"
                                type="button"
                            />

                        </ECPGrid>
                    </div>
                </ECPGrid>
            </ECPGrid>

            <ECPGrid container sx={{ marginTop: "20px" }}>
                <ECPGrid container size={12} gap={0.5}>
                    <ECPGrid size={3}>
                        <ECPSelect
                            label={'Select the Boot Source*'}
                            disabled={instanceType === 'baremetal'}
                            options={bootSourceOptions}
                            value={payload.bootSource}
                            size='small'
                            onChange={(event: any) => {
                                setVolumeTypeListOptions([]);
                                dispatch(fetchLaunchInstanceVolumeType({ refresh: false }));
                                resetListInfo(event.target.value);
                                switch (event.target.value) {
                                    case 'image':
                                        dispatch(fetchImageList({ refresh: false }));
                                        break;
                                    case 'instance_snapshot':
                                        dispatch(fetchImageList({ refresh: false }));
                                        break;
                                    case 'volume':
                                        dispatch(fetchLaunchInstanceVolumeList({
                                            page: pageNumber,
                                            per_page: rowsPerPage,
                                            status: "available",
                                            sort: `${orderBy}:${order}`,
                                            refresh: false,
                                            az: DetailsInfoAvailabilityZone.toLowerCase(),
                                        }));
                                        break;
                                    case 'volume_snapshot':
                                        dispatch(fetchLaunchInstanceVolumeSnapshotList({ refresh: false }));
                                        break;
                                }
                            }}
                        >
                        </ECPSelect>
                    </ECPGrid>
                    <ECPGrid size={payload.bootSource === 'image' || payload.bootSource === 'instance_snapshot' ? 2 : 3}>
                        <ECPTypography>
                            {payload.bootSource === 'image' || payload.bootSource === 'instance_snapshot' ?
                                Utils.translate('compute.launchInstance.createNewVolumeTxt') : Utils.translate('compute.launchInstance.deleteVolumeInstanceDeleteTxt')}
                        </ECPTypography>
                    </ECPGrid>
                    <ECPGrid size={2}>
                        {payload.bootSource === 'image' || payload.bootSource === 'instance_snapshot' ?
                            <ECPRadioGroup
                                row
                                value={instanceType === 'baremetal' ? 'no' : payload.isCreateNewVolume}
                                disabled={instanceType === 'baremetal'}
                                options={[
                                    { value: "yes", label: "Yes" },
                                    { value: "no", label: "No" }
                                ]}
                                onChange={(event) => {
                                    const newValue = event.target.value;
                                    setPayload({
                                        ...payload,
                                        isCreateNewVolume: newValue,
                                        // Only clear volume-related fields when switching from "yes" to "no"
                                        // This preserves any initial values when just loading the component
                                        ...(newValue === 'no' && payload.isCreateNewVolume === 'yes' && {
                                            volumeType: SELECT_VOLUME_TYPE,
                                            volumeSize: '',
                                            isDeleteVolumeOnInstanceDelete: 'no'
                                        })
                                    })
                                }}
                            ></ECPRadioGroup> :
                            <ECPRadioGroup
                                row
                                value={payload.isDeleteVolumeOnInstanceDelete}
                                options={[
                                    { value: "yes", label: "Yes" },
                                    { value: "no", label: "No" }
                                ]}
                                onChange={(event) => {
                                    setPayload({
                                        ...payload,
                                        isDeleteVolumeOnInstanceDelete: event.target.value
                                    })
                                }}
                            ></ECPRadioGroup>
                        }
                    </ECPGrid>
                    {
                        (payload.bootSource === 'image' || payload.bootSource === 'instance_snapshot') &&
                        payload.isCreateNewVolume === 'yes' && instanceType !== 'baremetal' &&
                        <ECPGrid size={4} sx={{ display: 'flex', alignItems: 'center' }} >

                            <ECPTypography sx={{ width: '180px' }}>Enable Encryption For This Volume </ECPTypography>

                            <ECPRadioGroup
                                row
                                value={encryption ? "yes" : "no"}
                                options={[
                                    { value: "yes", label: "Yes" },
                                    { value: "no", label: "No" }
                                ]}
                                onChange={(event: any) => {
                                    // setEncryption(event?.target?.value === "yes")
                                    const isEncrypted = event?.target?.value === "yes";

                                    setEncryption(isEncrypted);

                                    setPayload({
                                        ...payload,
                                        volumeType: SELECT_VOLUME_TYPE
                                    });

                                    setVolumeTypeTouched(false);
                                }}

                            ></ECPRadioGroup>
                        </ECPGrid>
                    }
                </ECPGrid>
            </ECPGrid>
            {encryption &&
                <ECPGrid size={12} sx={{ marginTop: "1rem" }}>
                    <ECPAlert
                        message="You Have Selected Encrypted 'YES'. Once The Volume Is Created. The Encryption Setting And Volume Type Cannot Be Changed"
                        showCloseButton={false} />
                </ECPGrid>
            }

            {
                (payload.bootSource === 'image' || payload.bootSource === 'instance_snapshot') &&
                payload.isCreateNewVolume === 'yes' && instanceType !== 'baremetal' &&
                <ECPGrid container sx={{ marginTop: "20px" }}>
                    <ECPGrid container size={8} gap={2}>
                        <ECPGrid size={5}>
                            <ECPSelect
                                id='value_type'
                                fullWidth
                                size='small'
                                label={'Volume Type'}
                                placeholder={payload.volumeType === SELECT_VOLUME_TYPE ? "Select Volume Type" : ""}
                                required={instanceType !== 'baremetal'}
                                error={instanceType !== 'baremetal' && volumeTypeTouched && payload.volumeType === SELECT_VOLUME_TYPE}
                                helperText={volumeTypeTouched && payload.volumeType === SELECT_VOLUME_TYPE ? "Volume Type is required" : ""}
                                options={volumeTypeListOptions || []}
                                value={payload.volumeType === SELECT_VOLUME_TYPE ? '' : payload.volumeType}
                                onSelect={(value: any) => {
                                    setVolumeTypeTouched(true);
                                    setPayload({
                                        ...payload,
                                        volumeType: value,
                                    });
                                }}
                                onFocus={() => setVolumeTypeTouched(true)}
                                MenuProps={{
                                    PaperProps: {
                                        style: {
                                            maxHeight: 240,
                                        },
                                    },
                                }}
                            >
                            </ECPSelect>
                        </ECPGrid>
                        <ECPGrid size={3}>
                            <ECPInput
                                id="volumSize"
                                label="Volume Size (GB)"
                                value={payload.volumeSize.split(' ')[0]}
                                type="number"
                                inputProps={{ min: Math.max(1, allocatedMinimumSizeGB) }}
                                required={instanceType !== 'baremetal'}
                                error={
                                    Boolean(volumeSizeError) ||
                                    (
                                        volumeSizeTouched &&
                                        instanceType !== "baremetal" &&
                                        allocatedMinimumSizeGB === 0 &&
                                        Number(payload.volumeSize.split(" ")[0]) === 0
                                    )
                                }
                                helperText={
                                    volumeSizeError ||
                                    (
                                        volumeSizeTouched &&
                                            instanceType !== "baremetal" &&
                                            allocatedMinimumSizeGB === 0 &&
                                            (
                                                !payload.volumeSize ||
                                                Number(payload.volumeSize.split(" ")[0]) === 0
                                            )
                                            ? "Volume Size is required"
                                            : ""
                                    )
                                }
                                onBlur={() => {
                                    setVolumeSizeTouched(true);
                                }}
                                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                    if (e.key === '-') {
                                        e.preventDefault();
                                    }
                                }}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    const minimumSize = Math.max(1, allocatedMinimumSizeGB);

                                    if (value === "") {
                                        if (allocatedMinimumSizeGB > 0) {
                                            setVolumeSizeError(
                                                `Minimum Volume Size is ${minimumSize} GB or above`
                                            );
                                            return;
                                        }

                                        setVolumeSizeError("");
                                        setPayload({
                                            ...payload,
                                            volumeSize: "",
                                        });
                                        return;
                                    }

                                    const numericValue = Number(value);

                                    if (Number.isNaN(numericValue)) {
                                        return;
                                    }

                                    if (numericValue < minimumSize) {
                                        setVolumeSizeError(
                                            `Minimum Volume Size is ${minimumSize} GB or above`
                                        );
                                        return;
                                    }
                                    setVolumeSizeError("");
                                    setPayload({
                                        ...payload,
                                        volumeSize: `${numericValue} GB`,
                                    });
                                }}
                                size="small"
                            />
                        </ECPGrid>
                        <ECPGrid size={3}>
                            <ECPTypography>
                                {Utils.translate('compute.launchInstance.deleteVolumeInstanceDeleteTxt')}
                            </ECPTypography>
                        </ECPGrid>
                    </ECPGrid>
                    <ECPGrid container size={4} sx={{ position: "relative", left: "-40px" }}>
                        <ECPGrid size={8}>
                            <ECPRadioGroup
                                row
                                value={payload.isDeleteVolumeOnInstanceDelete}
                                options={[
                                    { value: "yes", label: "Yes" },
                                    { value: "no", label: "No" }
                                ]}
                                onChange={(event) => {
                                    setPayload({
                                        ...payload,
                                        isDeleteVolumeOnInstanceDelete: event.target.value
                                    })
                                }}
                            ></ECPRadioGroup>
                        </ECPGrid>
                    </ECPGrid>
                </ECPGrid>
            }

            {instanceType === 'baremetal' && <ECPGrid size={12} >
                <ECPAlert severity={"info"}
                    sx={{ margin: "24px 0px" }}
                    message={Utils.translate('compute.launchInstance.baremetalBootSourceInfo')}
                    showCloseButton={false}
                />
            </ECPGrid>}
            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.allocated')}
                    <span className='badge-container'>{allocatedList.length}</span>
                </ECPTypography>
                {allocatedList.length > 0 &&
                    allocatedList[0]?.name && (
                        ((instanceType === 'vm' && String(allocatedList[0]?.name)?.toLowerCase().includes('-bm')) || (instanceType === 'baremetal' && !String(allocatedList[0]?.name)?.toLowerCase().includes('-bm'))) && <ECPGrid size={8} >
                            <ECPAlert
                                severity={"error"}
                                message={Utils.translate(`The allocated image is not compatabe for ${instanceType} creation. please select one from below available list`)}
                                showCloseButton={false}
                            />
                        </ECPGrid>
                    )}


                <ECPTable
                    columns={columns[payload.bootSource]}
                    rows={allocatedList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="RemoveCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedList(info, 'remove') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={allocatedList?.length}
                    pageSize={Utils?.constants?.pageSize}
                // showExpandableRow={true}
                >
                </ECPTable>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.available')}
                    <span className='badge-container'>{payload.bootSource === "volume" ? (availableVolumeCount - allocatedList.length) : allAvailableList?.length}</span>
                </ECPTypography>
                <ECPGrid container>
                    <ECPGrid size={6}>
                        <ECPTableSearch
                            columns={columns[payload.bootSource].filter((col: any) =>
                                col.id !== 'action' &&
                                col.id !== 'select' &&
                                col.type !== 'action' &&
                                col.id !== 'description' &&
                                col.id !== 'size' &&
                                col.id !== 'has_snapshots'

                            )}
                            data={availableList}
                            label='Columns'
                            allowEmpty={false}
                            onFilter={payload.bootSource === "volume" ? (data) => getVolumeListSearchDetial(data) : getSearchDetail}
                            isAPISearch={payload.bootSource === "volume" ? true : false}
                            className='available-table-search-box'
                        />
                    </ECPGrid>
                    <ECPGrid size={6} textAlign={'end'}>
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.refreshCaps')}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="Autorenew" />}
                            size="small"
                            sx={{ width:"auto",
                                // color: "rgb(0, 129, 167)", 
                                // border: "1px solid rgb(0, 129, 167)" 
                            }}
                            type="button"
                            onClick={() => refreshAvailableList()}
                        />
                    </ECPGrid>
                </ECPGrid>
                <ECPTable
                    columns={columns[payload.bootSource]}
                    rows={availableList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedList(info, 'add') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={payload.bootSource === "volume"
                        ? volumeFilteredCount :
                        (filteredData?.length > 0 ? filteredData?.length : availableList?.length)}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={payload.bootSource === "volume" ? handleVolumeSortingAndPagination : handleSortingAndPagination}
                // showExpandableRow={true}
                >
                </ECPTable>
            </ECPGrid>
        </>
    )
}

export default Sources;