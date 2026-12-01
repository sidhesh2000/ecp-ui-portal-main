import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './container-list.scss';
import { store } from 'ecp-store/store';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchContainersList, resetContainersList,} from '../../../slices/container-list-slice';
import { ECPBreadcrumb, ECPButton, ECPDivider, type SelectOption, ECPSelect, 
    ECPTextField, ECPPagination, ECPTypography,ECPTableCommonSearch,
    ECPContainer, ECPDialog, ECPGrid, ECPStack, ECPAlert, ECPBackdrop, ECPAccordian,
    ECPMuiIcon, } from 'ecp-design-system';
import { createcontainer, resetStatus as resetCreateStatus } from '../../../slices/volume-create-container-slice'
import { Deletecontainer, resetStatus as resetDeleteStatus } from '../../../slices/volume-delete-container-slice'


const options: SelectOption[] = [
    {
        label: "Default Placement",
        value: 'default-placement'
    }
]

interface ContainerItems {
    id?: string;
    name?: string;
    object_count?: string;
    size_human?: string;
    date_created?: string;
    storage_policy?: string;

    public_access_link?: string;
    public_access?: boolean;
}

const ContainerOptions = [
    { key: "delete", value: "Delete", icon: "Delete", color: "#D81C35" },
]

const ContainerList = React.memo(() => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [containers, setContainers] = useState<ContainerItems[]>([]);
    const [page, setPage] = useState(1);
    const [openConfirmation, setOpenConfirmation] = useState(false)
    const [DeleteNotification, setDeleteNotification] = useState(false)
    const [openDelete, setOpenDelete] = useState(false)
    const [value, setValue] = useState("")
    const [selectedContainer, setSelectedContainer] = useState<any>(null)

    const [newContainer, setNewContainer] = useState({
        container_name: '',
        storage_policy: 'default-placement',
    })

    type RootState = ReturnType<typeof store.getState>;
    const containersList = useSelector((state: RootState) => state.storagecontainerListReducer?.items);
    const status = useSelector((state: RootState) => state.storagecontainerListReducer?.status);
    const error = useSelector((state: RootState) => state.storagecontainerListReducer?.error);
    const createstatus = useSelector((state: RootState) => state.storageObjectStoreCreateReducer?.status);
    const createstatusmessage = useSelector((state: RootState) => state?.storageObjectStoreCreateReducer?.items?.status?.message);
    const createerrormessage = useSelector((state: RootState) => state?.storageObjectStoreCreateReducer?.error?.error?.details);
    const deleteStatus = useSelector((state: RootState) => state.storageObjectStoreDeleteFolderReducer?.status);
    const deletestatusmessage = useSelector((state: RootState) => state?.storageObjectStoreDeleteFolderReducer?.items?.status?.message);
    const deleteerrormessage = useSelector((state: RootState) => state?.storageObjectStoreDeleteFolderReducer?.error?.error?.details);


    // Optimized single alert system
    const [alert, setAlert] = useState<boolean>(false);
    const [alertMessage, setAlertMessage] = useState<string>("");
    const [alertSeverity, setAlertSeverity] = useState<"success" | "error" | "warning" | "info">("info");

    const totalContainers = containersList?.meta?.summary?.container_count
    const totalobjectcount = containersList?.meta?.summary?.total_objects
    const totalsize = containersList?.meta?.summary?.total_size_human

    const [searchText, setSearchText] = useState<string>("");

    // Helper function to check if bucket name already exists (case-sensitive exact match)
    const isBucketNameExists = (bucketName: string) => {
        return containers.some(container => 
            container.name === bucketName
        );
    };


    // Helper function to get helper text for bucket name field
    const getBucketNameHelperText = () => {
        if (!newContainer.container_name) {
            return "Bucket name must not contain '/'.";
        }
        if (isBucketNameExists(newContainer.container_name)) {
            return "Bucket name already exists. Please choose a different name.";
        }
        if (newContainer.container_name.includes('/')) {
            return "Bucket name must not contain '/'.";
        }
        return "Bucket name must not contain '/'.";
    };

    // Helper function to determine if helper text should show error
    const isHelperTextError = () => {
        return !!(newContainer.container_name && (
            isBucketNameExists(newContainer.container_name) ||
            newContainer.container_name.includes('/')
        ));
    };

    useEffect(() => {
        // Reset alerts on component mount only
        setAlert(false);
        return () => {
            dispatch(resetContainersList());
        }
    }, [])

    useEffect(() => {
        if ((createstatus === "succeeded") || (deleteStatus === "succeeded")) {
            dispatch(fetchContainersList({}));
        }
    }, [createstatus, deleteStatus]);

    useEffect(() => {
        if (status === 'idle') {
            dispatch(fetchContainersList({}));
        } else if (status === 'succeeded') {
           

            const tempContainers = containersList?.data?.map((container: any) => {
                return {
                    id: container?.name,
                    name: container?.name,
                    object_count: container?.object_count,
                    size_human: container?.size_human,
                    date_created: container?.date_created,
                    storage_policy: container?.storage_policy,
                    public_access_link: container?.public_access_link
                }
            });
            // setContainers(tempContainers || []);

            // Sort containers by creation date 
            const sortedContainers = tempContainers?.sort((a: any, b: any) => {
                if (!a.date_created && !b.date_created) return 0;
                if (!a.date_created) return 1; // No date goes to end
                if (!b.date_created) return -1; // No date goes to end

                return new Date(b.date_created).getTime() - new Date(a.date_created).getTime();
            });

            setContainers(sortedContainers || []);
            
            // Clear any existing error alerts on successful load
            if (alert && alertSeverity === "error") {
                setAlert(false);
            }
        } else if (status === 'failed') {
            // Handle error using existing alert system
            const errMsg = typeof error === 'string'
                ? error
                : error?.details || error?.message || error?.error ||
                (typeof error?.data === 'string' ? error.data : 'Something went wrong');
            
            setAlertSeverity("error");
            setAlert(true);
            setAlertMessage(errMsg);
            
            // Auto-dismiss error alert after 60 seconds
            // setTimeout(() => {
            //     setAlert(false);
            // }, 30000);
            
            // Clear containers on error
            setContainers([]);
        }
    }, [status, containersList, deleteStatus, createstatus]);

    // Optimized API status watching for alerts
    useEffect(() => {
        if (createstatus === "succeeded") {
            // setAlertSeverity("success");
            // setAlert(true);
            setAlertMessage(createstatusmessage || "Container created successfully!");
            setTimeout(() => {
                // setAlert(false);
                dispatch(resetCreateStatus());
            }, 5000);
        } else if (createstatus === "failed") {
            // setAlertSeverity("error");
            // setAlert(true);
            setAlertMessage(createerrormessage || "Failed to create container");
            setTimeout(() => {
                // setAlert(false);
                dispatch(resetCreateStatus());
            }, 5000);
        }
    }, [createstatus, createstatusmessage, createerrormessage]);

    useEffect(() => {
        if (deleteStatus === "succeeded") {
            setAlertSeverity("success");
            setAlert(true);
            setAlertMessage(deletestatusmessage || "Container deleted successfully!");
            setTimeout(() => {
                setAlert(false);
                dispatch(resetDeleteStatus());
            }, 5000);
        } else if (deleteStatus === "failed") {
            setAlertSeverity("error");
            setAlert(true);
            setAlertMessage(deleteerrormessage || "Failed to delete container");
            setTimeout(() => {
                setAlert(false);
                dispatch(resetDeleteStatus());
            }, 60000);
        }
    }, [deleteStatus, deletestatusmessage, deleteerrormessage]);


   // console.log(containersList, 'createstatus', createstatus)



    const handleContainerClick = (containerName: string) => {
        navigate(`/storage/Alpha-object-store/Buckets/${containerName}`);
    };

    const handleRefresh = () => {
        dispatch(fetchContainersList({}));
    };

    console.log(containers, 'containers')

    const filteredRows = containers.filter((row: any) => {
        if (!searchText) return true;
        const lowerSearch = searchText.toLowerCase();
        return (
            row?.name?.toLowerCase().includes(lowerSearch)
        );
    }
    );

    useEffect(() => {
        setPage(1);
    }, [searchText])

    const perPage = 16;
    const StartIndex = (page - 1) * perPage;
    const endIndex = StartIndex + perPage;

    const PaginatedRows = filteredRows.slice(StartIndex, endIndex)

    const [expanded, setExpanded] = React.useState(false);

    const handleAccordionChange = () => setExpanded(!expanded);


    const handleCreate = () => {
        const newObjectData = {
            container_name: newContainer.container_name,
            storage_policy: newContainer.storage_policy,
            public_access: false
        }
        dispatch(createcontainer(newObjectData))

        //setContainers((prev: any) => [newRow, ...prev]);
        setNewContainer({ container_name: "", storage_policy: "default-placement" });
        setExpanded(false)
        console.log(newContainer, 'newcontainer')
    }

    const handleOptionSelect = (optionkey: string, row: any) => {
        console.log(optionkey, 'selectedName and key is row', row)
        setSelectedContainer(row); // Always set the selected container
        
        if(row.object_count > 0){
            setDeleteNotification(true)  // Show notification when bucket HAS files
        } else{
            setOpenConfirmation(true)    // Show delete confirmation when bucket is EMPTY
        }
    }
    const handleContinue = () => {
        setOpenConfirmation(false);
        setOpenDelete(true)
        setValue("")
    }

    const handleDelete = () => {
        dispatch(Deletecontainer(selectedContainer.name))
        setOpenConfirmation(false);
        setOpenDelete(false)
        setValue("")
    }
    const closedialog = () => {
        setDeleteNotification(false)
        setOpenConfirmation(false);
        setOpenDelete(false)
        setValue("")
    }
  //scroll to top 
  useEffect(() => {
    if (!status) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [status]);

    return (
        <>
            <ECPGrid size={12}>
                <ECPBreadcrumb
                    pathname='/storage/alpha-object-store/Buckets'
                    extraLabel='Buckets'
                    onNavigate={(path: any) => navigate(path)}
                />
                <ECPDivider variant='fullWidth' />
            </ECPGrid>

            {alert && (
                <ECPGrid size={4}>
                    <ECPAlert
                        severity={alertSeverity}
                        message={alertMessage}
                        variant='standard'
                        onClose={() => setAlert(false)}
                    />
                </ECPGrid>
            )}

            <ECPGrid size={12}>
                <ECPStack
                    direction="row"
                    spacing={1}
                    className='parent'
                    sx={{
                        width: '100%',
                        padding: '0.5rem 0',
                    }}
                >
                    <ECPStack
                        className="child total-container-div"
                        direction="column"
                        spacing={0}
                        sx={{
                            flex: 1,
                            minHeight: '110px',
                            height: '10.7%',
                            justifyContent: 'center',
                            alignItems: 'center',
                            lineHeight: '100%',
                            letterSpacing: '0.25%',
                            color: '#F5F5F5',
                            backgroundColor: '#43AA8B',
                        }}
                    >
                        <ECPTypography
                            className="value-div"
                            sx={{
                                minHeight: '72px',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: '600 !important',
                                fontSize: '3rem !important',
                                lineHeight: '100% !important',
                                letterSpacing: '0.25% !important'
                            }}
                        >
                            {totalContainers ?? 0}
                        </ECPTypography>
                        <ECPTypography
                            className="text-div"
                            sx={{
                                minHeight: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: '400 !important',
                                fontSize: '1rem !important',
                                lineHeight: '100% !important',
                                letterSpacing: '0.15% !important'
                            }}
                        >
                            Total Bucket
                        </ECPTypography>
                    </ECPStack>

                    <ECPStack
                        className="child objects-div"
                        direction="column"
                        spacing={0}
                        sx={{
                            flex: 1,
                            minHeight: '110px',
                            height: '10.7%',
                            justifyContent: 'center',
                            alignItems: 'center',
                            lineHeight: '100%',
                            letterSpacing: '0.25%',
                            color: '#F5F5F5',
                            backgroundColor: '#3A86FF',
                        }}
                    >
                        <ECPTypography
                            className="value-div"
                            sx={{
                                minHeight: '72px',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: '600 !important',
                                fontSize: '3rem !important',
                                lineHeight: '100% !important',
                                letterSpacing: '0.25% !important'
                            }}
                        >
                            {totalobjectcount ?? 0}
                        </ECPTypography>
                        <ECPTypography
                            className="text-div"
                            sx={{
                                minHeight: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: '400 !important',
                                fontSize: '1rem !important',
                                lineHeight: '100% !important',
                                letterSpacing: '0.15% !important'
                            }}
                        >
                            Number Of Objects
                        </ECPTypography>
                    </ECPStack>

                    <ECPStack
                        className="child bytes-div"
                        direction="column"
                        spacing={0}
                        sx={{
                            flex: 1,
                            minHeight: '110px',
                            height: '10.7%',
                            justifyContent: 'center',
                            alignItems: 'center',
                            lineHeight: '100%',
                            letterSpacing: '0.25%',
                            color: '#F5F5F5',
                            backgroundColor: '#8338EC',
                        }}
                    >
                        <ECPTypography
                            className="value-div"
                            sx={{
                                minHeight: '72px',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: '600 !important',
                                fontSize: '3rem !important',
                                lineHeight: '100% !important',
                                letterSpacing: '0.25% !important'
                            }}
                        >
                            {totalsize ?? 0}
                        </ECPTypography>
                        <ECPTypography
                            className="text-div"
                            sx={{
                                minHeight: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: '400 !important',
                                fontSize: '1rem !important',
                                lineHeight: '100% !important',
                                letterSpacing: '0.15% !important'
                            }}
                        >
                            Total Number Of Bytes
                        </ECPTypography>
                    </ECPStack>
                </ECPStack>
            </ECPGrid>

            <ECPGrid size={12}>                
                <ECPAccordian 
                    expanded={expanded} 
                    handleExpand={handleAccordionChange} 
                    title='Create Bucket'
                    leftIcon='CreateNewFolder'>                    
                    <ECPGrid container  spacing={2} sx={{paddingTop: 2, paddingBottom: 0 }}>                        
                    <ECPGrid size={5}>
                           <ECPTextField
                            className="BucketNamefield"
                            variant="outlined"
                            required
                            label="Bucket Name"
                            error={isHelperTextError()}
                            helperText={
                                <ECPTypography 
                                    className="butcket-filed-helper-text"
                                    sx={{
                                        color: isHelperTextError() ? '#d32f2f' : '#0B6FE2'
                                    }}
                                >
                                    {getBucketNameHelperText()}
                                </ECPTypography>
                            }
                            value={newContainer.container_name}
                            onChange={(e: any) =>
                                setNewContainer({
                                    ...newContainer,
                                    container_name: e.target.value,
                                })
                            }
                            size='small'
                            fullWidth
                        />                     
                    </ECPGrid>
                    <ECPGrid size={5}>
                        <ECPSelect
                            className="BucketSelectfield"
                            options={options}
                            sx={{
                                width: "34% !important",
                            }}
                            label='Storage Policy'
                            required
                            value={newContainer.storage_policy}
                            onSelect={(value: string) =>
                                setNewContainer({ ...newContainer, storage_policy: value })
                            }
                        />
                    </ECPGrid>
                    <ECPGrid size={2} style={{ display:'flex', justifyContent:'flex-end', gap: '16px' }}>
                        <ECPButton 
                            label="CREATE" 
                            variant="contained" 
                            className="createBtn"
                            disabled={
                                    !newContainer.storage_policy || 
                                    !newContainer.container_name ||
                                    isHelperTextError()
                            }                            
                            onClick={() => handleCreate()}
                        />
                        <ECPButton 
                            label="CANCEL" 
                            variant="outlined" 
                            className="cancelBtn"
                            onClick={() => {
                                setNewContainer({
                                    container_name: "",
                                    storage_policy: "default-placement",
                                }),
                                    setExpanded(!expanded);
                            }}
                        />
                            </ECPGrid>
                            
                    </ECPGrid>
                    
                </ECPAccordian>

            </ECPGrid>

            {/* Search and Pagination Section */}
            <ECPGrid size={12}>
                <ECPStack
                    direction="row"
                    spacing={2}
                    sx={{
                        width: '100%',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.5rem'
                    }}
                >
                    <ECPStack sx={{ flex: 1 }}>
                        <ECPTableCommonSearch
                            searchText={searchText}
                            setSearchText={setSearchText}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'white',
                                    borderRadius: '4px',
                                    minHeight: '40px',
                                    padding:'5px 12px'
                                },
                                '& .MuiInputBase-input': {
                                    padding: '5px 12px',
                                    fontSize: '0.875rem'
                                },
                                '& .MuiInputLabel-root': {
                                    fontSize: '0.875rem',
                                    lineHeight:'10px'
                                }
                            }}
                            />
                    </ECPStack>

                    <ECPStack
                        direction="row"
                        spacing={2}
                        className='normalPagination'
                        sx={{
                            position: 'relative',
                            alignItems: 'center'
                        }}
                    >
                        <ECPPagination
                            totalCount={filteredRows?.length || 0}
                            perPage={perPage}
                            currentPage={page}
                            onPageChange={(p: any) => setPage(p)}
                            showFirstButton
                            showLastButton
                            className='Container-pagination'
                            sx={{
                                position: 'unset',
                                height: 'unset',
                                background: 'unset',
                                p: '0 1rem'
                            }}
                        />
                        <ECPButton
                            label='REFRESH'
                            sx={{ color: "#003560", borderColor:"#00356080" }}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName='Autorenew' />}
                            size="small"
                            onClick={handleRefresh}
                             useDefaultDimensions={false}
                        />
                    </ECPStack>
                </ECPStack>
            </ECPGrid>

            <ECPDialog
                open={DeleteNotification}
                title='Action Required'
                className='ECP-dialog'

                body={
                    <>
                        <div style={{
                            padding: '1rem 1.5rem',
                            height: '41.02%', gap: '1rem', display: 'flex', flexDirection: 'column'

                        }}>
                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                                This bucket contains files, so it can't be deleted yet.


                            </ECPTypography>
                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                               Please remove the files first, then try deleting the bucket again.

                            </ECPTypography>
                            
                        </div>
                        
                    </>
                }
                actions={
                    <>
                        <ECPButton onClick={closedialog} className='cancel-button' sx={{
                            height: '48.387% !important', width: '10.67%', backgroundColor: 'white !important', color: '#003560', fontWeight: '500 !important', fontSize: '0.937rem !important', padding: '0.5rem 1rem !important'

                        }} label='OK' variant='outlined' /> 
                         <ECPButton label='OPEN BUCKET' 
                            onClick={() => {
                                closedialog();
                                if (selectedContainer?.name) {
                                    handleContainerClick(selectedContainer.name);
                                }
                            }}
                            sx={{
                                 width: '35% !important', backgroundColor: '#0081A7 !important', color: '#f5f5f5', fontWeight: '500 !important', fontSize: '0.937rem !important', padding: '0.5rem 1rem !important',


                            }} /> 
                    </>
                }
            />

            <ECPDialog
                open={openConfirmation}
                title='Delete Confirmation'
                className='ECP-dialog'

                body={
                    <>
                        <div style={{
                            padding: '1rem 1.5rem',
                            height: '41.02%', gap: '1rem', display: 'flex', flexDirection: 'column'

                        }}>
                            <ECPTypography sx={{
                                fontSize: '1rem', fontWeight: '400', letterSpacing: '0.15', lineHeight: '100%', color: '#000000'
                            }}>
                               You are about to delete the <b>"{selectedContainer?.name}"</b>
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
                        <div style={{
                            padding: '0 1.5rem 0.75rem 1.5rem',
                            height: '19.230%',

                        }}>
                            <ECPTextField variant='outlined' className='DeletetextField' value={value} onChange={(e) => setValue(e.target.value)} placeholder='Type DELETE to confirm' sx={{width:"100%"}} />

                        </div>
                    </>
                }
                actions={
                    <>
                        <ECPButton onClick={closedialog} className='cancel-button' sx={{
                            height: '48.387% !important', width: '16.67%', backgroundColor: 'white !important', color: '#003560', fontWeight: '500 !important', fontSize: '0.937rem !important', padding: '0.5rem 1rem !important'

                        }} label='CANCEL' variant='outlined' />

                        <ECPButton label='CONTINUE' className='continue-button' disabled={value !== "DELETE"}
                            onClick={handleContinue}
                            sx={{
                                height: '48.387% !important', width: '20%', backgroundColor: (value !== "DELETE") ? '#f5f5f5' : '#0081A7 !important', color: '#f5f5f5', fontWeight: '500 !important', fontSize: '0.937rem !important', padding: '0.5rem 1rem !important',


                            }} />
                    </>





                }
            />
            <ECPDialog
                open={openDelete}
                className='Delete-dialog'
                title='Final Delete Confirmation '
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
                        <ECPButton onClick={closedialog} className='cancel-button' sx={{
                            height: '48.387% !important', width: '16.67%', backgroundColor: 'white !important', color: '#003560', fontWeight: '500 !important', fontSize: '0.937rem !important', padding: '0.5rem 1rem !important'

                        }} label='CANCEL' variant='outlined' />

                        <ECPButton label='DELETE'
                            onClick={handleDelete}
                            sx={{
                                height: '48.387% !important', width: '14.86%', background: '#D81C35', color: '#f5f5f5', fontWeight: '500 !important', fontSize: '0.937rem !important', padding: '0.5rem 1rem !important',


                            }} />

                    </>
                }
            />

            {status === 'loading' ? (
                <ECPGrid size={12} >
                    <ECPBackdrop open={status === 'loading'  ? true : false} />
                    {/* <h2>Loading containers...</h2> */}
                </ECPGrid>
            ) : containers.length === 0 ? (
                <ECPGrid size={12} >
                    <h2>No containers found</h2>
                </ECPGrid>
            ) : (
                <>
                    {/* Container Grid Section */}
                    <ECPGrid size={12} >
                        <ECPStack
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(22.75vw, 1fr))',
                                gap: '1.12vw',
                                justifyContent: "start",
                            }}
                        >
                            {/* <ECPGrid size={12} > */}
                            {PaginatedRows.map((container: any) => (
                                // <ECPGrid size={3} >
                                <ECPContainer
                                    key={container.name}
                                    onClick={() => {
                                        handleContainerClick(container.name);
                                    }}
                                    title={container?.name}
                                    objectCount={container.object_count}
                                    used_size={container?.size_human}
                                    storage_policy={container?.storage_policy}
                                    create_date={container?.date_created}
                                    menuItems={ContainerOptions}
                                    onOptionSelect={(key: any) => handleOptionSelect(key, container)}
                                />
                                // </ECPGrid>
                            ))}
                            {/* </ECPGrid> */}
                        </ECPStack>
                    </ECPGrid>
                </>
            )}
        </>
    );
});

export default ContainerList;