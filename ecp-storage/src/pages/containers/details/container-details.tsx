import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions, Typography, IconButton,  } from '@mui/material';
import { ECPAlert, ECPBackdrop, ECPBox, ECPBreadcrumb, ECPButton, ECPDialog, ECPDivider, ECPGrid, ECPMuiIcon, ECPSelect, ECPSplitButton, ECPTable, 
    ECPTableSearch, ECPTextField, ECPTypography ,ECPFileUploader,ECPAccordian} from "ecp-design-system";
import type { FileWithStatus } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { fetchContainerObjects, resetContainerObjects } from '../../../slices/container-objects-slice';
import {
    createFolder,
    resetCreateFolder
} from '../../../slices/object-store-create-folder-slice';
import {
    deleteFolder,
    resetDeleteFolder
} from '../../../slices/object-store-delete-folder-slice';
import {
    CopyFolder,
    resetCopyFolder
} from '../../../slices/object-store-copy-folder-slice'
import './container-details.scss';

import {
    UploadFolder,
    resetUploadFolder
} from '../../../slices/object-store-upload-folder-slice';
import {
    EditFolder,
    resetEditFolder
} from '../../../slices/object-store-edit-folder-slice';
import {
    downloadFolder,
    resetDownloadFolder
} from '../../../slices/object-store-download-folder-slice';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { fetchContainersList, resetContainersList } from '../../../slices/container-list-slice';
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";

interface ContainerItems {
    label: string;
    value: string;

}

const ContainerDetails = React.memo(() => {
    const [containers, setContainers] = useState<ContainerItems[]>([]);
    const containersList = useSelector((state: RootState) => state.storagecontainerListReducer?.items);
    const listStatus = useSelector((state: RootState) => state.storagecontainerListReducer?.status);
    const [destnationContainer, setDestinationContainer] = useState<string>("")
    const [destinationPath, setDestinationPath] = useState<string>("")
    //const listError = useSelector((state: RootState) => state.storagecontainerListReducer?.error);
    const { containerName } = useParams<{ containerName: string }>();
    const location = useLocation();


    const navigate = useNavigate();
    const dispatch = useDispatch();


    // need to chnage as per usage
    const [newFolder_name, setNewFolder_name] = useState("")


    // current page all details state
    type RootState = ReturnType<typeof store.getState>;
    const containerObjects = useSelector((state: RootState) => state.storageConatinerObjectReducer?.items);
    // const [originalData, setOriginalData] = useState<any[]>([]); // Store original unfiltered data
    const containerInfo = useSelector((state: RootState) => state.storageConatinerObjectReducer?.containerInfo);
    const currentPath = useSelector((state: RootState) => state.storageConatinerObjectReducer?.currentPath);
    const status = useSelector((state: RootState) => state.storageConatinerObjectReducer?.status);
    const error = useSelector((state: RootState) => state.storageConatinerObjectReducer?.error);
    const createStatus = useSelector((state: RootState) => state.ObjectStoreCreateFolderReducer?.status);
    const createStatusmessage = useSelector((state: RootState) => state?.ObjectStoreCreateFolderReducer?.items?.status?.message);
    const createError = useSelector((state: RootState) => state?.ObjectStoreCreateFolderReducer?.error);

    const copyStatus = useSelector((state: RootState) => state.objectStoreCopyFolderReducer?.status);
    const copyStatusMessage = useSelector((state: RootState) => state?.objectStoreCopyFolderReducer?.items?.status?.message);
    const copyError = useSelector((state: RootState) => state?.objectStoreCopyFolderReducer?.items?.status?.message);

    const deleteStatus = useSelector((state: RootState) => state.objectStoreDeleteFolderReducer?.status);
    const deleteStatusmessage = useSelector((state: RootState) => state?.objectStoreDeleteFolderReducer?.items?.status?.message);
    const deleteError = useSelector((state: RootState) => state?.objectStoreDeleteFolderReducer?.error);

    const uploadStatus = useSelector((state: RootState) => state.objectStoreUploadFolderReducer?.status);
    const uploadStatusmessage = useSelector((state: RootState) => state?.objectStoreUploadFolderReducer?.items?.status?.message);
    const uploadError = useSelector((state: RootState) => state?.objectStoreUploadFolderReducer?.error);

    const EditStatus = useSelector((state: RootState) => state.objectStoreEditFolderReducer?.status);
    const EditStatusmessage = useSelector((state: RootState) => state?.objectStoreEditFolderReducer?.items?.status?.message);
    const editError = useSelector((state: RootState) => state?.objectStoreEditFolderReducer?.error);

    const downloadStatus = useSelector((state: RootState) => state.objectStoreDownloadFolderReducer?.status);
    const downloadStatusmessage = useSelector((state: RootState) => state?.objectStoreDownloadFolderReducer?.items?.status?.message);
    const downloadError = useSelector((state: RootState) => state?.objectStoreDownloadFolderReducer?.error);


    const [uploadStatusAlert, setUploadStatusAlert] = useState<any>(null)
    const [createStatusAlert, setCreateStatusAlert] = useState<any>(null)
    const [editStatusAlert, setEditStatusAlert] = useState<any>(null)
    const [deleteStatusAlert, setDeleteStatusAlert] = useState<any>(null)
    const [copyStatusAlert, setCopyStatusAlert] = useState<any>(null)
    const [downloadStatusAlert, setDownloadStatusAlert] = useState<any>(null)
    const [errorAlert, setErrorAlert] = useState<any>(null) // Add error alert for failed status
    

    useEffect(() => {
        setUploadStatusAlert(null);
        setCreateStatusAlert(null);
        setCopyStatusAlert(null);
        setDeleteStatusAlert(null);
        setEditStatusAlert(null);
        setDownloadStatusAlert(null);
        setErrorAlert(null);

        // Reset Redux states to ensure clean slate for new operations
        dispatch(resetCreateFolder());
        dispatch(resetDeleteFolder());
        dispatch(resetCopyFolder());
        dispatch(resetUploadFolder());
        dispatch(resetEditFolder());
        dispatch(resetDownloadFolder());
    }, [])

    // Handle create folder status alerts
    useEffect(() => {
        if (createStatus === 'succeeded' && createStatusmessage) {
            setCreateStatusAlert({ message: createStatusmessage, severity: 'success' });
            // Reset the reducer state immediately to prevent re-triggers
            dispatch(resetCreateFolder());
            // Only clear the alert display after timeout
            setTimeout(() => {
                setCreateStatusAlert(null);
            }, 5000);
        } else if (createStatus === 'failed') {
            const errorMessage = createStatusmessage ||
                createError?.details ||
                createError?.message ||
                createError ||
                'Create folder operation failed';
            setCreateStatusAlert({
                message: errorMessage,
                severity: 'error'
            });
            // Reset on failure to prevent stale alerts
            dispatch(resetCreateFolder());
            setTimeout(() => {
                setCreateStatusAlert(null);
            }, 60000);
        }
    }, [createStatus, createStatusmessage, createError]);

    // Handle upload status alerts
    useEffect(() => {
        if (uploadStatus === 'succeeded' && uploadStatusmessage) {
            setUploadStatusAlert({ message: uploadStatusmessage, severity: 'success' });
            // Reset the reducer state immediately to prevent re-triggers
            dispatch(resetUploadFolder());
            // Only clear the alert display after timeout
            setTimeout(() => {
                setUploadStatusAlert(null);
            }, 5000);
        } else if (uploadStatus === 'failed') {
            const errorMessage = uploadStatusmessage ||
                uploadError?.details ||
                uploadError?.message ||
                uploadError ||
                'Upload operation failed';
            setUploadStatusAlert({
                message: errorMessage,
                severity: 'error'
            });
            // Reset on failure to prevent stale alerts
            dispatch(resetUploadFolder());
            setTimeout(() => {
                setUploadStatusAlert(null);
            }, 60000);
        }
    }, [uploadStatus, uploadStatusmessage, uploadError]);
    // Handle EDIT status alerts
    useEffect(() => {
        if (EditStatus === 'succeeded' && EditStatusmessage) {
            setEditStatusAlert({ message: EditStatusmessage, severity: 'success' });
            // Reset the reducer state immediately to prevent re-triggers
            dispatch(resetEditFolder());
            // Only clear the alert display after timeout
            setTimeout(() => {
                setEditStatusAlert(null);
            }, 5000);
        } else if (EditStatus === 'failed') {
            const errorMessage = EditStatusmessage ||
                editError?.details ||
                editError?.message ||
                editError ||
                'Edit operation failed';
            setEditStatusAlert({
                message: errorMessage,
                severity: 'error'
            });
            // Reset on failure to prevent stale alerts
            dispatch(resetEditFolder());
            setTimeout(() => {
                setEditStatusAlert(null);
            }, 60000);
        }
    }, [EditStatus, EditStatusmessage, editError]);
    // Handle Delete status alerts
    useEffect(() => {
        if (deleteStatus === 'succeeded' && deleteStatusmessage) {
            setDeleteStatusAlert({ message: deleteStatusmessage, severity: 'success' });
            // Reset the reducer state immediately to prevent re-triggers
            dispatch(resetDeleteFolder());
            // Only clear the alert display after timeout
            setTimeout(() => {
                setDeleteStatusAlert(null);
            }, 5000);
        } else if (deleteStatus === 'failed') {
            const errorMessage = deleteStatusmessage ||
                deleteError?.details ||
                deleteError?.message ||
                deleteError ||
                'Delete operation failed';
            setDeleteStatusAlert({
                message: errorMessage,
                severity: 'error'
            });
            // Reset on failure to prevent stale alerts
            dispatch(resetDeleteFolder());
            setTimeout(() => {
                setDeleteStatusAlert(null);
            }, 60000);
        }
    }, [deleteStatus, deleteStatusmessage, deleteError]);
    // Handle copy status alerts
    useEffect(() => {
        if (copyStatus === 'succeeded' && copyStatusMessage) {
            setCopyStatusAlert({ message: copyStatusMessage, severity: 'success' });
            // Reset the reducer state immediately to prevent re-triggers
            dispatch(resetCopyFolder());
            // Only clear the alert display after timeout
            setTimeout(() => {
                setCopyStatusAlert(null);
            }, 5000);
        } else if (copyStatus === 'failed') {
            const errorMessage = copyStatusMessage ||
                copyError?.details ||
                copyError?.message ||
                copyError ||
                'Copy operation failed';
            setCopyStatusAlert({
                message: errorMessage,
                severity: 'error'
            });
            // Reset on failure to prevent stale alerts
            dispatch(resetCopyFolder());
            setTimeout(() => {
                setCopyStatusAlert(null);
            }, 60000);
        }
    }, [copyStatus, copyStatusMessage, copyError]);
    // Handle download status alerts
    useEffect(() => {
        if (downloadStatus === 'succeeded' && downloadStatusmessage) {
            setDownloadStatusAlert({ message: downloadStatusmessage, severity: 'success' });
            // Reset the reducer state immediately to prevent re-triggers
            dispatch(resetDownloadFolder());
            // Only clear the alert display after timeout
            setTimeout(() => {
                setDownloadStatusAlert(null);
            }, 5000);
        } else if (downloadStatus === 'failed') {
            const errorMessage = downloadStatusmessage ||
                downloadError?.details ||
                downloadError?.message ||
                downloadError ||
                'Download operation failed';
            setDownloadStatusAlert({
                message: errorMessage,
                severity: 'error'
            });
            // Reset on failure to prevent stale alerts
            dispatch(resetDownloadFolder());
            setTimeout(() => {
                setDownloadStatusAlert(null);
            }, 60000);
        }
    }, [downloadStatus, downloadStatusmessage, downloadError]);



    const [value, setValue] = useState("")
    const [selectedContainer, setSelectedContainer] = useState<any>(null) //for copy,create,edit api requirement
    const [selectedRowName, setSelectedRowName] = useState<string>("")  //for copy,create,edit api requirement

    // Dialog Boxes states
    const [deleteConfirmationDialog, setDeleteConfirmationDialog] = useState(false)
    const [deleteDialog, setDeleteDialog] = useState(false);
    const [editDialog, setEditDialog] = useState(false)
    const [copyDialog, setCopyDialog] = useState(false)
    const [createDialog, setCreateDialog] = useState(false)

    const [selectedRows, setSelectedRows] = useState<any[]>([]);  // for Bul row delete actions ,
console.log(selectedRows)
    const [tableData, setTableData] = useState<any[]>([]);
    const [allTableData, setAllTableData] = useState<any[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [activeFilters, setActiveFilters] = useState([]);


    // Local path tracking - simple array to track folder navigation
    const [pathArray, setPathArray] = useState<string[]>([]);


    const [newFolderName, setNewFolderName] = useState<string>("")  //for folder creation dialog
    const currentPathLocal = pathArray.join('/'); // Convert array to path string


    // Upload file dialog state
    const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
    const [uploadFiles, setUploadFiles] = useState<FileWithStatus[]>([]);
    const [editFiles, setEditFiles] = useState<FileWithStatus[]>([]);
    
    

    // 3 useEffects for fetching containersList for copying folder -- selectfield options
    useEffect(() => {
        return () => {
            dispatch(resetContainersList());
        }
    }, [dispatch])

    useEffect(() => {
        dispatch(fetchContainersList({}));
    }, [dispatch]);

    useEffect(() => {
        if (listStatus === 'idle') {
            dispatch(fetchContainersList({}));
        } else if (listStatus === 'succeeded') {

            const tempContainers = containersList?.data?.map((container: any) => {
                return {
                    value: container?.name,
                    label: container?.name.replace(/[-_]/g, " ").toLowerCase().split(/\s+/).map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join(" "),

                }
            });
            setContainers(tempContainers || []);

        }
    }, [listStatus, containersList]);






    // Table columns definition
    const columns: any[] = [
        {
            id: 'icon',
            disablePadding: false,
        },
        {
            id: 'name',
            label: 'Name',
            type: 'text',
            isLink: false,
            disablePadding: false,
        },
        {
            id: 'size',
            label: 'Size',
            type: 'text',
            isLink: false,
            disablePadding: false,
        },
        {
            id: 'type',
            label: 'Type',
            type: 'text',
            isLink: false,
            disablePadding: false,
        },
        {
            id: 'timestamp',
            label: 'Timestamp',
            type: 'text',
            isLink: false,
            disablePadding: false,
        },
        {
            id: 'actionButton',
            label: 'Action',
            type: 'actionButton',
            isLink: false,
            disablePadding: true,
            textalign: 'center'
        },

    ];

    useEffect(() => {
        // Reset path array and Redux state when component mounts or containerName changes
        setPathArray([]);
        dispatch(resetContainerObjects());
        return () => {
            dispatch(resetContainerObjects());
        };
    }, [containerName]);

    // Row Download Button Logic

    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
    const [selectedItem, setSelectedItem] = useState<any>(null); //row Clicked

    // Menu handlers for 3-dots menu
    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, item: any) => {
        setAnchorEl(event.currentTarget);
        setSelectedItem(item);
    };

    const handlemenuclose = () => {
        setAnchorEl(null);
    };

    // Row action items for the menu
    const rowActionItems = [
        {
            id: 'Edit',
            label: 'Edit '
        },
        { id: 'Copy', label: 'Copy' },
        {
            id: 'Delete',
            label: 'Delete',
            isDisabled: false,
            itemListColor: "#d32f2f",
            icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
        },

    ];

    // Main APi call
    useEffect(() => {
        if (containerName) {
            dispatch(fetchContainerObjects({
                containerName,
                path: currentPathLocal || undefined
            }));
        }
    }, [dispatch, containerName, pathArray, currentPathLocal, EditStatus, deleteStatus, uploadStatus, createStatus, copyStatus]);
    useEffect(() => {
        if (status === 'succeeded') {
            // Use ONLY actual API response data - no simulation
            let formattedData = [];
            if (containerObjects && containerObjects.length > 0) {
                formattedData = containerObjects.map((item: any, index: number) => {
                    const isFolder = item.content_type === 'folder' ? true : false;

                    return {
                        id: index,
                        icon: isFolder ? <ECPMuiIcon iconName="Folder" sx={{
                            color: '#F4D35E'
                        }} /> : <ECPMuiIcon sx={{
                            color: '#8338EC'
                        }} iconName="InsertDriveFile" />,
                        name: item.name,

                        size: isFolder ? '-' : item.size_human,
                        type: isFolder ? 'Folder' : getFileType(item.content_type),
                        timestamp: item.last_modified || '-',
                        isFolder: isFolder,
                        originalItem: item,
                        actionButton: isFolder ?
                            <ECPButton
                                label={<span
                                    style={{
                                        display: 'flex', alignItems: 'end', justifyContent: 'center',
                                        gap: '8%', fontSize: '0.8125rem',
                                    }}
                                ><ECPMuiIcon iconName='Delete' sx={{
                                    width: '1rem', height: '1.5rem'
                                }} />DELETE</span>
                                }
                                sx={{
                                    backgroundColor: '#d81c35',
                                    width: '70 %',
                                    padding: '0.25rem 0.635rem'

                                }}
                                onClick={(e: any) => {
                                    e.stopPropagation();
                                    doRowAction(item, { id: 'Delete', label: 'Delete' });

                                }} />
                            :
                            <ECPSplitButton
                                item={item}
                                buttonLabel="DOWNLOAD"
                                mainButtonAction={(item: any, action: any) => {
                                    console.log(item, 'mAinbutton action click', action),
                                        doRowAction(item, { id: 'Download', label: 'Download' });
                                }}
                                onMoreSelect={(e: any) => {
                                    e.stopPropagation();
                                    handleMenuOpen(e, item);
                                }}
                            />
                    };
                });
            } else {
                formattedData = [];
            }
            
            // Sort by timestamp (most recent first)
            formattedData.sort((a: any, b: any) => {
                const dateA = new Date(a.timestamp || 0).getTime();
                const dateB = new Date(b.timestamp || 0).getTime();
                return dateB - dateA; // Descending order (newest first)
            });
            
            //  setOriginalData(formattedData);   // Store original data (never filtered)
            setAllTableData(formattedData);    // If no search is active, show all data
            // Pagination
            const start = (pageNumber - 1) * rowsPerPage;
            const end = start + rowsPerPage;
            const paginatedData = formattedData.slice(start, end);
            setTableData(paginatedData);

            // Clear error alert on successful data load
            setErrorAlert(null);

        } else if (status === 'succeeded' && (!containerObjects || containerObjects.length === 0)) {

            setAllTableData([]);
            setTableData([]);
            
            // Clear error alert on successful (empty) data load
            setErrorAlert(null);
        } else if (status === 'failed') {
            // Handle error similar to volume-list.tsx pattern
            const errMsg = typeof error === 'string'
                ? error
                : error?.details || error?.message || error?.error ||
                (typeof error?.data === 'string' ? error.data : 'Something went wrong');
            
            setErrorAlert({
                message: errMsg,
                severity: 'error'
            });
            
            // Auto-dismiss error alert after 60 seconds (inline approach)
            setTimeout(() => {
                setErrorAlert(null);
            }, 60000);
            
            // Clear table data on error
            setAllTableData([]);
            setTableData([]);
        }
    }, [dispatch, status, createStatus, uploadStatus, pathArray, EditStatus, deleteStatus, currentPathLocal, containerObjects, currentPath, containerName, copyStatus]);



    //Pagination
    useEffect(() => {
        // Slice data for current page
        const start = (pageNumber - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        setTableData(allTableData?.slice(start, end));
    }, [pageNumber, rowsPerPage, allTableData]);

    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            const sorted = sortTableData(allTableData, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setTableData(paginated);
            return setAllTableData(sorted);
        }
    };
    // Client-side search/filter functionality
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

    useEffect(() => {
        const filtered = applyClientSideFilters(allTableData, activeFilters);
        setFilteredData(filtered);
        // setPageNumber(pageNumber);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setTableData(paginated);
    }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

    const getFileType = (contentType: string) => {
        if (!contentType) return 'Unknown';
        if (contentType.includes('image')) return 'Image';
        if (contentType.includes('text')) return 'Text';
        if (contentType.includes('application/zip')) return 'Archive';
        if (contentType.includes('application/pdf')) return 'PDF';
        return 'File';
    };


    const handleCellClick = (row: any, column: any) => {

        if (column.id === 'action') {
            // Handle action button click
            handleRowAction(row);
        } else if (column.id === 'name' && row.isFolder) {
            // Handle folder name click for navigation
            handleRowClick(row);
        }
    };

    const handleRowClick = (row: any) => {

        if (row.isFolder) {
            // Extract the actual folder name without the icon
            const folderName = row.originalItem.name;
            const newUrl = location.pathname + "/" + folderName;

            navigate(newUrl)

            const newPathArray = [...pathArray, folderName];


            setAllTableData([]);
            setTableData([]);

            setPathArray(newPathArray);

        }
    };

    // @ts-ignore
    const handleRowAction = (rowInfo: any, action?: any) => {


        const actualName = rowInfo.originalItem.name;

        if (rowInfo.isFolder) {
            // Handle folder deletion
            if (window.confirm(`Are you sure you want to delete the folder "${actualName}"?`)) {

                // TODO: Implement delete API call
            }
        } else {
            // Handle file download

            // TODO: Implement download functionality
            const downloadUrl = `${containerInfo?.public_access_link}/${currentPathLocal ? currentPathLocal + '/' : ''}${actualName}`;
            window.open(downloadUrl, '_blank');
        }
    };

    // @ts-ignore
    const handleRowSelect = (selectedRowIds: any[], selectedRows: any[]) => {
        setSelectedRows(selectedRows);

    };


    const handleRefresh = () => {
        if (containerName) {

            dispatch(fetchContainerObjects({
                containerName,
                path: currentPathLocal || undefined
            }));
        }
    };


    const handleCreateFolderDialog = () => {
        setCreateDialog(true)

    }

    const handleCreateFolder = () => {

        const folderPathWithNewFolder = `${pathArray.join('/')}/${newFolderName}`

        const newObjectData = {
            containerName: containerName,
            newFolderNameWithPath: {
                folder_name: folderPathWithNewFolder
            }
        }
        dispatch(createFolder(newObjectData))
        setCreateDialog(false)
        setNewFolderName("")

    };


    const handleEditFolder = () => {

        // Get the actual file from the edit file uploader state
        const completedFile = editFiles.find(f => f.status === 'complete')?.file;
        
        if (!completedFile) return;

        const folderPath = `${pathArray.join('/')}`

        const ObjectData = {
            containerName: containerName,
            folderPath: pathArray.length > 0 ? `${folderPath}/${selectedRowName}` : `${selectedRowName}`,
            file: completedFile,
        }
        dispatch(EditFolder(ObjectData))

        setEditDialog(false)
        setEditFiles([])
        setNewFolderName("")

    };


    // Accordion State
    const [expanded, setExpanded] = React.useState(false);
    const handleAccordionChange = () => setExpanded(!expanded);



    const handleUploadFiles = () => {
        const completedFiles = uploadFiles.filter(f => f.status === 'complete');
        if (completedFiles.length === 0) {
            alert('Please select files to upload');
            return;
        }
        // Process each completed file
        completedFiles.forEach((fileWithStatus) => {
            const file = fileWithStatus.file;
            if (file) {
                const obj = {
                    containerName: containerName,
                    file: file,
                    folder: pathArray.join('/'),
                    file_name: file.name,
                };
                dispatch(UploadFolder(obj));
            }
        });

         // Close dialog and reset state
        setUploadDialogOpen(false);
        setUploadFiles([]);
    };

    const handleUploadCancel = () => {
        setUploadDialogOpen(false);
        setUploadFiles([]);
        setExpanded(false);
        setNewFolder_name('');
    };

    


    const renderBreadcrumb = () => {
        if (pathArray.length === 0) return null;

        const handleBreadcrumbClick = (targetIndex: number) => {
            // Create new path array up to the clicked index
            const newPathArray = pathArray.slice(0, targetIndex + 1);
            const newPath = newPathArray.join('/');
            console.log(newPathArray, targetIndex, '- New path string:', newPath);

            setAllTableData([]);
            setTableData([]);

            // Update path array
            setPathArray(newPathArray);
        };

        const handleRootClick = () => {
            setAllTableData([]);
            setTableData([]);
            setPathArray([]);
        };
        console.log(renderBreadcrumb)

        return (
            <div style={{ marginBottom: '10px', fontSize: '14px', color: '#666' }}>
                <span
                    onClick={handleRootClick}
                    style={{ cursor: 'pointer', color: '#0066cc' }}
                >
                    {containerName}
                </span>
                {pathArray.map((part, index) => {
                    return (
                        <span key={index}>
                            {' / '}
                            <span
                                onClick={() => handleBreadcrumbClick(index)}
                                style={{ cursor: 'pointer', color: '#0066cc' }}
                            >
                                {part}
                            </span>
                        </span>
                    );
                })}
            </div>
        );
    };

    if (status === 'loading') {
        return (<ECPGrid size={12} >
            <ECPBackdrop open={status === 'loading' ? true : false} />
            {/* <h2>Loading containers...</h2> */}
        </ECPGrid>);
    }

    const doRowAction = (selectedItem: any, action: any) => {
        setSelectedItem(selectedItem)
        const actualName = selectedItem?.name;
        setSelectedRowName(actualName)

        try {
            if (action.id === 'Edit') {
                setSelectedContainer(selectedItem)
                    setEditFiles([]) // Reset edit files when opening edit dialog
                setEditDialog(true)

                return;
            }
            if (action.id === 'Delete') {
                setSelectedContainer(selectedItem)
                setDeleteConfirmationDialog(true)

                return;
            }
            if (action.id === 'Copy') {
                setSelectedContainer(selectedItem)
                setCopyDialog(true)

                return;

            }
            if (action.id === 'Download') {

                let downloadPath = "";

                if (pathArray.length > 0) {
                    //  in a subdirectory
                    downloadPath = `${pathArray.join("/")}/${selectedItem?.name}`;
                } else {
                    // in root directory
                    downloadPath = selectedItem?.name;
                }

                // Remove leading slash and clean up double slashes
                downloadPath = downloadPath.replace(/^\/+/, "").replace(/\/+/g, "/");
                const ObjectData = {
                    containerName: containerName,
                    folder_path: downloadPath, // Clean path without leading slash
                };
                dispatch(downloadFolder(ObjectData))
            }

        }
        catch (err: any) {
            console.error(err?.message, 'err msg')
        }
    }

    const handleCopyFile = () => {


        if (!containerName || !destnationContainer) return;

        const folderPath = `${pathArray.join('/')}`

        const ObjectData = {
            containerName: containerName,
            folderPath: pathArray.length > 0 ? `${folderPath}/${selectedRowName}` : `${selectedRowName}`,
            dst_container: destnationContainer,
            dst_name: destinationPath,

        }

        dispatch(CopyFolder(ObjectData))
        setCopyDialog(false)
        setDestinationContainer('')
        setDestinationPath('')
    }

    const handleContinueDialog = () => {


        setDeleteConfirmationDialog(false);
        setDeleteDialog(true)

        setValue("")

    }

    const handleDeleteDialog = () => {
        const folderPathWithDeleteFolder = `${pathArray.join('/')}/${selectedRowName}`

        const FinalPath = selectedItem.content_type === 'folder' ? `${folderPathWithDeleteFolder}/` : `${folderPathWithDeleteFolder}`
        const deleteFolderName = (pathArray.length > 0) ? `/${FinalPath}` : `${FinalPath}`
        const deleteObjectData = {
            containerName: containerName,
            folder_name: deleteFolderName
        }

        setNewFolderName("")
        dispatch(deleteFolder(deleteObjectData))
        setDeleteConfirmationDialog(false);
        setDeleteDialog(false)
        setValue("")
    }

    const handleUpload = () => {
        const completedFiles = uploadFiles.filter(f => f.status === 'complete');
        if (!completedFiles.length) return;

        const folderPath = `${pathArray.join('/')}`

        completedFiles.forEach((fileWithStatus) => {
            const file = fileWithStatus.file;
            if (file) {
                let finalFileName = file.name;
                
                // If user provided a custom name, handle extension carefully
                if (newFolder_name && newFolder_name.trim()) {
                    const originalName = file.name;
                    const lastDotIndex = originalName.lastIndexOf('.');
                    const originalExtension = lastDotIndex !== -1 ? originalName.substring(lastDotIndex) : '';
                    
                    // Check if custom name already ends with the correct extension
                    if (originalExtension && newFolder_name.endsWith(originalExtension)) {
                        finalFileName = newFolder_name;
                    } else if (originalExtension) {
                        // Add extension if it's missing
                        finalFileName = newFolder_name + originalExtension;
                    } else {
                        finalFileName = newFolder_name;
                    }
                }
                const obj = {
                    containerName: containerName,
                    file: file,
                    folder: folderPath,
                    file_name:  finalFileName,
                };
                dispatch(UploadFolder(obj));
            }
        });

        setExpanded(false);
        setUploadFiles([]);
        setNewFolder_name("");
    };

    const handleClosedialog = () => {
        setDeleteConfirmationDialog(false);
        setDeleteDialog(false);
        setEditDialog(false);
        setCreateDialog(false);
        setCopyDialog(false);

        // Reset file uploader states
        setUploadFiles([]);
        setNewFolderName("");
        setDestinationContainer('');
        setDestinationPath('');
    };
    // storage/Alpha-object-store/Buckets
    const fullBreadcrumbpaths = ["storage", "alpha-object-store", "Buckets", containerName];
    return (

        <>

            {/* Rows Actions Menu */}
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handlemenuclose}>
                {
                    rowActionItems.map((action) => (
                        <MenuItem
                            key={action.id}
                            disabled={action.isDisabled}
                            sx={{
                                color: action.itemListColor || 'inherit',
                                '&:hover': {
                                    backgroundColor: action.itemListColor ? `${action.itemListColor}15` : undefined
                                }
                            }}
                            onClick={() => {
                                if (selectedItem) {
                                    doRowAction(selectedItem, action);
                                }
                                handlemenuclose();
                            }}>
                            {action.icon && (
                                <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                                    {action.icon}
                                </Box>
                            )}
                            {action.label}
                        </MenuItem>
                    ))
                }

            </Menu>


            <ECPGrid size={12}>

                <ECPBreadcrumb
                    pathname={`/storage/alpha-object-store/Buckets/${containerName}/${currentPathLocal}`}
                    onNavigate={(path: any, index?: number) => {
                        const segments = path.split("/").filter(Boolean);
                        const newPath = segments.slice(-1);
                        const combinedArrayPath = fullBreadcrumbpaths.concat(pathArray);
                        let newcombined: any[] = [];
                        newcombined = combinedArrayPath.slice(0, (index ?? 0) + 1);
                        setPathArray(newcombined);
                        let newcombinedArrasd: any[] = [];
                        const [, , , , ...newcombinedArr] = newcombined;

                        newcombinedArrasd = newcombinedArr || [];
                        setPathArray(newcombinedArr);
                        navigate(path);
                        console.log(newcombinedArrasd, 'rnv newcombinedArr', newcombinedArr, newPath);
                    }
                    } />

                <ECPDivider variant="fullWidth" />
            </ECPGrid>

            {uploadStatusAlert && (
                <ECPGrid size={12}>
                    <ECPAlert
                        severity={uploadStatusAlert?.severity || "success"}
                        message={uploadStatusAlert?.message || uploadStatusAlert}

                    />
                </ECPGrid>
            )}
            {createStatusAlert && (
                <ECPGrid size={12}>
                    <ECPAlert
                        severity={createStatusAlert?.severity || "success"}
                        message={createStatusAlert?.message || createStatusAlert}

                    />
                </ECPGrid>
            )}

            {editStatusAlert && (
                <ECPGrid size={12}>
                    <ECPAlert
                        severity={editStatusAlert?.severity || "success"}
                        message={editStatusAlert?.message || editStatusAlert}

                    />
                </ECPGrid>
            )}
            {deleteStatusAlert && (
                <ECPGrid size={12}>
                    <ECPAlert
                        severity={deleteStatusAlert?.severity || "success"}
                        message={deleteStatusAlert?.message || deleteStatusAlert}

                    />
                </ECPGrid>
            )}
            {copyStatusAlert && (
                <ECPGrid size={12}>
                    <ECPAlert
                        severity={copyStatusAlert?.severity || "success"}
                        message={copyStatusAlert?.message || copyStatusAlert}

                    />
                </ECPGrid>
            )}
            {downloadStatusAlert && (
                <ECPGrid size={12}>
                    <ECPAlert
                        severity={downloadStatusAlert?.severity || "success"}
                        message={downloadStatusAlert?.message || downloadStatusAlert}

                    />
                </ECPGrid>
            )}
            {errorAlert && (
                <ECPGrid size={12}>
                    <ECPAlert
                        severity={errorAlert?.severity || "error"}
                        message={errorAlert?.message || errorAlert}

                    />
                </ECPGrid>
            )}





            <ECPGrid size={12}>
               

            <ECPAccordian
            expanded={expanded}
            handleExpand={handleAccordionChange}
            title="Upload File"
            leftIcon={"CreateNewFolder"}
          >
            <ECPBox className="container-bucket-accordion-wrap">
              {/* left side */}
              <ECPBox className='container-bucket-accordion-left-field' >
                <ECPFileUploader
                  initialFiles={uploadFiles}
                  onFilesChange={(files: FileWithStatus[]) => {
                    setUploadFiles(files);
                    // Auto-populate file name when single file is selected
                    if (files.length === 1 && files[0].file) {
                      const fileName = files[0].file.name;
                      // Keep full filename with extension
                      setNewFolder_name(fileName);
                    } else if (files.length === 0) {
                      setNewFolder_name("");
                    }
                  }}
                  multiple={false}
                  className="accordion-file-uploader"
                />
              </ECPBox>
              {/* right side */}
              <ECPBox  className='container-bucket-accordion-right-field' >
                
 
                <ECPTypography
                variant='body2'
                  sx={{
                    padding: "10px",
                    fontWeight: "400",
                    fontSize: "0.75rem",
                    color: "#8C8C8C",
                  }}
                >
                  Note: Delimiters ('/') are allowed in the file name to place
                  the new file into a folder that will be created when the file
                  is uploaded (to any depth of folders).
                </ECPTypography>
                <ECPTextField
                  ishelpertext={false}
                  fullWidth={true}
                  variant="outlined"
                  label="File Name"
                  value={newFolder_name}
                  size="small"
                  onChange={(e: any) => setNewFolder_name(e.target.value)}
                  className="bucket_uploadFile_Name"
                  sx={{
                        m: 0,        // removes margin
                        margin: "0px !important",   // double safety
                    }}
                />

            <ECPBox className='container-bucket-accordion-right-field-btn-wrap'>
                  <ECPButton
                    onClick={handleUpload}
                    className="AccordionUploadbtn"
                    disabled={
                      uploadFiles.filter((f) => f.status === "complete")
                        .length === 0
                    }
                    sx={{
                      "& .MuiButtonBase-root": {
                        width: "28% !important",
                      },
                      
                      backgroundColor:
                        uploadFiles.filter((f) => f.status === "complete")
                          .length === 0
                          ? "grey"
                          : "#0081A7 !important",
                      color:
                        uploadFiles.filter((f) => f.status === "complete")
                          .length === 0
                          ? "#000000"
                          : "#ffffff !important ",
                      fontWeight: "500 !important",
                      fontSize: "0.9375rem !important",
                      padding: "0.5rem 1rem !important",
                    }}
                    label="UPLOAD"
                  />
                  <ECPButton
                    className="AccordionCancelbtn"
                    sx={{
                      
                      backgroundColor: "white !important",
                      color: "#003560",
                      fontWeight: "500 !important",
                      fontSize: "0.8rem !important",
                      //padding: "0.5rem 1rem !important",
                    }}
                    label="CANCEL"
                    variant="outlined"
                    onClick={handleUploadCancel}
                  />
                </ECPBox>
                
              </ECPBox>
            </ECPBox>
            </ECPAccordian>
            </ECPGrid>

            {/* Delete Confirmation Dialog */}
            <ECPDialog
                open={deleteConfirmationDialog}
                title='Delete Confirmation'
                className='ECP-dialog'
                sx={{
                    m: 0,
                    '& .MuiPaper-root': {
                        width: '31vw',
                    },
                    '& .MuiInputBase-root': {
                        width: '100% !important'
                    },
                    '& .MuiOutlinedInput-root': {
                        width: '100% !important'
                    },
                    '& .MuiTextField-root': {
                        width: '100% !important'
                    },

                }}

                body={
                    <>
                        <div style={{
                            padding: '1rem 1.5rem',
                            height: '41.02%', gap: '1rem', display: 'flex', flexDirection: 'column'

                        }}>
                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                                You are about to delete the <strong>"{selectedContainer?.name}"</strong>.
                                {/* <strong>"{selectedContainer?.name}"</strong> */}

                            </ECPTypography>
                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                            This action is permanent and cannot be undone.
                            </ECPTypography>
                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                                To confirm deletion, type <ECPTypography component="span" color="error">DELETE</ECPTypography>{" "}
                                (case-sensitive) in the text box below.
                            </ECPTypography>
                        </div>
                        <div className="delete-fields"
                            style={{
                                padding: '0 1.5rem 0.75rem 1.5rem',
                                height: '19.230%'
                            }}>
                            <ECPTextField ishelpertext={false} sx={{
                                width: '100% !important',
                                "& .MuiInputBase-input": {
                                    width: "100% !important",
                                },
                                "& .MuiTextField-root": {
                                    width: "100% !important",
                                    margin: "0 !important",
                                },
                                "& .MuiInputBase-root": {
                                    width: "100% !important",
                                },
                                "& .MuiOutlinedInput-root": {
                                    width: "100% !important",
                                }

                            }} variant='outlined' value={value} onChange={(e: any) => setValue(e.target.value)} placeholder='Type DELETE to confirm' />

                        </div>
                    </>
                }
                actions={
                    <>
                        <ECPButton
                            onClick={handleClosedialog}
                            className='cancel-button'
                             
                            sx={{
                                // height: '48px !important',
                                // width:"50px !important",
                                width:"auto",
                                //minWidth: '100px !important',
                                backgroundColor: 'white !important',
                                color: '#003560 !important',
                                fontWeight: '500 !important',
                                fontSize: '0.875rem !important',
                               // padding: '0.75rem 1.5rem !important',
                                borderColor: '#003560 !important'
                            }}
                            label='CANCEL'
                            variant='outlined'
                        />

                        <ECPButton
                            label='CONTINUE'
                           // className='continue-button'
                            disabled={value !== "DELETE"}
                            onClick={handleContinueDialog}
                            sx={{
                                //  height: '48px !important',
                                // width:"50px !important",
                               // minWidth: '100px !important',
                               width:"auto",
                                // backgroundColor: (value !== "DELETE") ? '#f5f5f5 !important' : '#0081A7 !important',
                                // color: (value !== "DELETE") ? '#999999 !important' : '#ffffff !important',
                                // fontWeight: '500 !important',
                                // fontSize: '0.875rem !important',
                                // //padding: '0.75rem 1.5rem !important',
                                // '&:disabled': {
                                //     backgroundColor: '#f5f5f5 !important',
                                //     color: '#999999 !important'
                                // }
                            }}
                        />

                    </>
                }
            />
            {/* Delete  Dialog */}
            <ECPDialog
                open={deleteDialog}
                className='Delete-dialog'
                title='Final Delete Confirmation '
                sx={{
                    m: 0,
                    '& .MuiPaper-root': {
                        width: '30.08vw',
                    },

                }}

                body={
                    <>
                        <div style={{
                            padding: '1.25rem 1.5rem', height: '34.8%',
                            gap: '1rem', display: 'flex', flexDirection: 'column'

                        }}>

                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                                Are you sure you want to permanently delete this item ?{" "}
                            </ECPTypography>
                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                                This action cannot be undone.
                            </ECPTypography>

                        </div>
                    </>
                }
                actions={
                    <>
                        <ECPButton onClick={handleClosedialog} className='cancel-button' sx={{
                            //height: '48.387% !important', width: '16.67%',
                            width:"auto",
                             backgroundColor: 'white !important', color: '#003560', fontWeight: '500 !important', fontSize: '0.8rem !important', padding: '0.5rem 1rem !important'

                        }} label='CANCEL' variant='outlined' />

                        <ECPButton label='DELETE'
                            onClick={handleDeleteDialog}
                            sx={{
                               // height: '48.387% !important', width: '14.86%', 
                               width:"auto",
                                background: '#D81C35', color: '#f5f5f5', fontWeight: '500 !important', fontSize: '0.8rem !important', padding: '0.5rem 1rem !important',


                            }} />

                    </>
                }
            />
            {/* Edit Dialog */}
            <ECPDialog
                open={editDialog}
                className='Edit-dialog'
                title={`Edit File : ${selectedRowName}`}

                sx={{
                    m: 0,
                    '& .MuiPaper-root': {
                        width: 'auto',
                    },
                    '& .MuiDialogContent-root': {
                        p: 0
                    }
                }}
                body={
                    <>
                        <div style={{
                            padding: '1.25rem 1.5rem',
                            // height: '34.8%',
                            gap: '1rem', display: 'flex', flexDirection: 'column'

                        }}>

                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                                New File Content*
                            </ECPTypography>
                            


                             {/* ECPFileUploader for Edit File */}
                            <ECPFileUploader
                                initialFiles={editFiles}
                                onFilesChange={(files: FileWithStatus[]) => {
                                    setEditFiles(files);
                                }}
                                multiple={false} // Single file for editing
                                className="edit-file-uploader"
                            />



                        </div>
                    </>
                }
                actions={
                    <>
                        <ECPButton onClick={handleClosedialog} className='cancel-button' sx={{
                           // height: '48.387% !important', width: '16.67%', 
                           width:"auto",
                            backgroundColor: 'white !important', color: '#003560', fontWeight: '500 !important', fontSize: '0.8rem !important', padding: '0.5rem 1rem !important'

                        }} label='CANCEL' variant='outlined' />

                        <ECPButton label='EDIT'
                            onClick={handleEditFolder}
                            disabled={editFiles.filter(f => f.status === 'complete').length === 0}
                            sx={{
                               // height: '48.387% !important', width: '14.86%', 
                               width:"auto",
                                background: editFiles.filter(f => f.status === 'complete').length === 0 ? 'grey' : '#0081A7 !important', 
                                color: editFiles.filter(f => f.status === 'complete').length === 0 ? '#000000' : '#f5f5f5', 
                                fontWeight: '500 !important', fontSize: '0.8rem !important', padding: '0.5rem 1rem !important',
                            }} />

                    </>
                }
            />
            {/* Create folder dialog */}
            <ECPDialog
                open={createDialog}
                title='Create Folder'
                className='ECP-dialog'
                sx={{
                    '& .MuiPaper-root': {
                        width: '31vw',
                    },
                    '& .MuiInputBase-root': {
                        width: '100%',
                    },
                }}


                body={
                    <>
                        <div style={{
                            padding: '1rem 1.5rem',
                            height: '41.02%', gap: '1rem', display: 'flex', flexDirection: 'column'

                        }}>
                            <ECPTextField label='Folder Name' ishelpertext={false} sx={{
                                '& .MuiInputBase-root': {
                                    Width: '100% !important'
                                },


                            }} variant='outlined' value={newFolderName} onChange={(e: any) => setNewFolderName(e.target.value)} />
                            <ECPTypography
                                sx={{
                                    // '& .MuiInputBase-root': {
                                    //     Width: '100%'
                                    // },
                                    width: '100%', height: '24.16%',
                                    fontWeight: '400 !important', fontSize: '0.75rem !important', lineHeight: '100% !important', letterSpacing: '0.4% !important', color: '#8C8C8C'
                                }}>
                                Note: Delimiters ('/') are allowed in the folder name to create deep folders.
                            </ECPTypography>
                        </div>
                    </>
                }
                actions={
                    <>
                        <ECPButton onClick={handleClosedialog} className='cancel-button' sx={{
                            height: '48.387% !important', width: '16.67%',
                             backgroundColor: 'white !important', color: '#003560',
                              fontWeight: '500 !important', fontSize: '0.8rem !important', padding: '0.5rem 1rem !important'

                        }} label='CANCEL' variant='outlined' />

                        <ECPButton label='CREATE' className='continue-button' disabled={newFolderName.trim() === ""}
                            onClick={handleCreateFolder}
                            sx={{
                                height: '48.387% !important', width: '20%',
                                 backgroundColor: (newFolderName.trim() === "") ? '#f5f5f5' : '#0081A7 !important',
                                  color: (newFolderName.trim() === "") ? 'grey' : '#f5f5f5', 
                                  fontWeight: '500 !important', 
                                  fontSize: '0.8rem !important', 
                                  padding: '0.5rem 1rem !important',


                            }} />
                    </>





                }
            />

            {/* Copy Dialog */}
            <ECPDialog
                open={copyDialog}
                className='Edit-dialog'
                title={`Copy File : ${selectedRowName}`}
                sx={{
                    m: 0,
                    '& .MuiPaper-root': {
                        width: '31vw',
                    },
                    '& .MuiDialogContent-root': {
                        p: 0
                    }
                }}
                body={
                    <>
                        <ECPBox style={{
                            padding: '1.25rem 1.5rem',
                            gap: '1rem', display: 'flex', flexDirection: 'column'

                        }}>
                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                                New File Content*
                            </ECPTypography>
                            <ECPSelect
                                label='Destination Container' variant='outlined' options={containers} value={destnationContainer}
                                onChange={(e: any) => {
                                    setDestinationContainer(e.target.value)
                                }} />

                            <ECPTextField label='Destination Object'
                                variant='outlined' value={destinationPath} onChange={(e: any) => setDestinationPath(e.target.value)} fullWidth />
                        </ECPBox>
                    </>
                }
                actions={
                    <>
                        <ECPButton onClick={handleClosedialog} className='cancel-button' sx={{
                           // height: '48.387% !important', width: '16.67%',
                            width:"auto",
                           //  backgroundColor: 'white !important', 
                            // color: '#003560', 
                             fontWeight: '500 !important',
                              fontSize: '0.8rem !important',
                               padding: '0.5rem 1rem !important'

                        }} label='CANCEL' variant='outlined' />

                        <ECPButton label='COPY'
                            onClick={handleCopyFile}
                            disabled={!destnationContainer || !destinationPath.trim()}
                            sx={{
                                //height: '48.387% !important', width: '14.86%',
                                width:"auto",
                                //  background: '#0081A7 !important', 
                                //  color: '#f5f5f5', 
                                //  fontWeight: '500 !important', 
                                //  fontSize: '0.8rem !important',
                                //   padding: '0.5rem 1rem !important',
                                //   '&:disabled': {
                                //     background: '#f5f5f5 !important',
                                //     color: '#999999 !important',
                                //     },
                            }} />

                    </>
                }
            />


            {/* Search Component with Chips */}
            <ECPGrid size={12}>
                <ECPTableSearch
                    // columns={columns.slice(1,)}
                    columns={columns.slice(1,).filter(col => col.id !== 'actionButton' && col.id !== 'select' && col.type !== 'action' && col.id !== 'icon')}
                    data={tableData}
                    label='Columns'
                    placeholder="Select"
                    allowEmpty
                    onFilter={getSearchDetail}
                />
            </ECPGrid>

            <ECPGrid size={12}>
                   <Box sx={{
                    width: '100%',
                    textAlign: 'end',
                    backgroundColor: '#fff',

                }}>
                    <ECPButton
                        sx={{ marginRight: '10px', color: "#003560", borderColor: '#003560' }}
                        variant="outlined"
                        startIcon={<ECPMuiIcon iconName='Autorenew' />}
                        size="small"
                        onClick={handleRefresh}
                        label='REFRESH'
                         useDefaultDimensions={false}
                    />


                    <ECPButton
                        sx={{ color: "#0081A7", borderColor: '#0081A7' }}
                        variant="outlined"
                        startIcon={<ECPMuiIcon iconName='AddCircleOutline' />}
                        size="small"
                        onClick={handleCreateFolderDialog}
                        label='CREATE FOLDER'
                         useDefaultDimensions={false}
                    />
                </Box>
                <ECPTable
                    columns={columns}
                    rows={tableData}
                    showCheckBox={false}
                    showRefreshButton={false}
                    showDeleteButton={false}
                    showRowDeleteButton={true}
                    // actionType="action"
                    // rowBtnLabel="Actions"
                    showActionButton={false}

                    doPaginationAndSorting={handleSortingAndPagination}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : containerObjects?.length}
                    pageSize={Utils?.constants?.pageSize}

                    rowDelete={handleContinueDialog}
                    getRowData={handleRowClick}
                    doClickCellLink={handleCellClick}
                    doRefresh={handleRefresh}
                  //  doDelete={handleBulkDelete}
                    onRowSelect={handleRowSelect}
                    doRowAction={doRowAction}
                />
            </ECPGrid>





            {/* Upload Files Dialog */}
            < Dialog
                open={uploadDialogOpen}
                onClose={handleUploadCancel}
                fullWidth
                PaperProps={{
                    sx: {
                        width: '600px',
                        maxWidth: '90vw',
                        minHeight: '400px',
                        maxHeight: '80vh'
                    }
                }
                }
            >
                <DialogTitle>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <ECPMuiIcon iconName='CloudUpload' />

                            <span>Upload Files</span>
                        </Box>
                        <IconButton onClick={handleUploadCancel} size="small">
                            <ECPMuiIcon iconName='Close' />
                        </IconButton>
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                            Upload to: {currentPathLocal ? `${containerName}/${currentPathLocal}` : containerName}
                        </Typography>
                    </Box>

                     {/* ECPFileUploader Component */}
                    <ECPFileUploader
                        initialFiles={uploadFiles}
                        onFilesChange={(files: FileWithStatus[]) => {
                            setUploadFiles(files);
                        }}
                        multiple={false}
                        className="upload-file-uploader"
                    />
                </DialogContent>

                <DialogActions>
                    <Button onClick={handleUploadCancel} color="secondary">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUploadFiles}
                        color="primary"
                        variant="contained"
                        startIcon={<ECPMuiIcon iconName='CloudUpload' />}
                        disabled={uploadFiles.filter(f => f.status === 'complete').length === 0}
                    >
                        Upload ({uploadFiles.filter(f => f.status === 'complete').length})
                    </Button>
                </DialogActions>
            </Dialog >
        </>
    );
});

export default ContainerDetails;