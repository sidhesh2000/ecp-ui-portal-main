import { useEffect, useState, useCallback, useRef } from "react";
import { ECPTable, ECPGrid, ECPSplitButtonV2, ECPBox, ECPBackdrop, ECPButton, ECPChip, ECPMuiIcon, ECPDialog, ECPTextField, ECPSelect, ECPTypography, ECPAccordian, TypeDeleteModal, ConfirmDeleteModalModal } from "ecp-design-system";
import { Utils, sortTableData } from "ecp-utils-lib";
// import { fetchSnapshotList } from "../../../slices/snapshot-slice";
import { useNavigate } from "react-router-dom";
// import CreateSnapshotModal from "../modal/create-snapshot/create-snapshot-modal";
import './snapshot-list.scss'

type Props = {
    instanceId: string;
};

type SnapshotItem = {
    id: string;
    name: string;
    description: string;
    size: string;
    created_at: string;
    status: string;
    type: string;
};

// Move snapshots outside component to prevent re-creation on every render
const mockSnapshots: SnapshotItem[] = [
    {
        id: "snap-001",
        name: "Daily Backup - Web Server",
        description: "Automated daily backup of the web server instance",
        size: "15 GB",
        created_at: "2024-03-20 10:30:00",
        status: "Available",
        type: "Manual"
    },
    {
        id: "snap-002",
        name: "Pre-Update Snapshot",
        description: "Snapshot taken before system update",
        size: "12 GB",
        created_at: "2024-03-18 14:15:00",
        status: "Available",
        type: "Automatic"
    },
    {
        id: "snap-003",
        name: "Emergency Backup",
        description: "Emergency backup before maintenance",
        size: "18 GB",
        created_at: "2024-03-15 09:00:00",
        status: "Creating",
        type: "Manual"
    }
];

const inplaceRestoreOptions = [
    {
        id: "instance-1",
        title: "NWTAMTESTLB002 (f286b86e-5e8b-4034-92d5-27b46283bf39)",
        items: [
            { id: "boot-disk", label: "Restore VM Boot Disk" },
            {
                id: "alpha-disk",
                label: "Restore VM Alpha Disk (2b796406-58e4-4efc-8d57-f95648824579)"
            }
        ]
    },
    {
        id: "instance-2",
        title: "NWTAMTESTLB003 (a123b86e-5e8b-4034-92d5-27b46283bf40)",
        items: [
            { id: "boot-disk", label: "Restore VM Boot Disk" }
        ]
    }
];

const selectiveRestoreOptions = [
    {
        id: "instance-1",
        title: "NWTAMTESTLB002 (f286b86e-5e8b-4034-92d5-27b46283bf39)"
    },
    {
        id: "instance-2",
        title: "NWTAMTESTLB003 (a123b86e-5e8b-4034-92d5-27b46283bf40)"
    }
];

const flavorOptions = [
    { label: "Validation-admin01", value: "validation-admin01" },
    { label: "Validation-admin02", value: "validation-admin02" }
];

const availabilityZoneOptions = [
    { label: "Zone-A", value: "zone-a" },
    { label: "Zone-B", value: "zone-b" }
];




const WorkloadSnapshots = ({ instanceId }: Props) => {
    const navigate = useNavigate();
    const tableRef = useRef(null);

    const status: 'idle' | 'loading' | 'succeeded' | 'failed' = 'succeeded';

    const [allTableData, setAllTableData] = useState<any>([]);
    const [snapshotsData, setSnapshotsData] = useState<any[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);

    // Loading state
    const [loadingOperation, setLoadingOperation] = useState<string>('');

    // Create snapshot dialog state
    const [createSnapshotModal, setCreateSnapshotModal] = useState<boolean>(false);
    const [snapshotData, setSnapshotData] = useState({
        snapshot_name: "",
        description: "",
        storage_type: "standard"
    });


    // Create Inplace Restore dialog state
    const [inplaceRestoreModal, setInplaceRestoreModal] = useState<boolean>(false);
    const [inplaceData, setInplaceData] = useState({
        name: "",
        description: "",
        storage_type: "standard"
    });

    // Create Selective Restore dialog state
    const [selectiveRestoreModal, setSelectiveRestoreModal] = useState<boolean>(false);
    const [selectiveData, setSelectiveData] = useState({
        name: "",
        description: "",
        storage_type: "standard"
    });

    // OneClick Restore dialog state
    const [restoreModal, setRestoreModal] = useState<boolean>(false);
    const [restoreData, setRestoreData] = useState({
        restore_name: "",
        description: ""
    });
    const [selectedSnapshot, setSelectedSnapshot] = useState<any>(null);

    // Single delete state
    const [singleDeleteModal, setSingleDeleteModal] = useState<boolean>(false);
    const [finalSingleDeleteModal, setFinalSingleDeleteModal] = useState<boolean>(false);
    const [selectedSnapshotForDelete, setSelectedSnapshotForDelete] = useState<any>(null);
    const [deleteInputValue, setDeleteInputValue] = useState<string>("");
    console.log(deleteInputValue)

    // Mount snapshot dialog state
    const [mountSnapshotModal, setMountSnapshotModal] = useState<boolean>(false);
    const [selectedSnapshotForMount, setSelectedSnapshotForMount] = useState<any>(null);
    const [selectedInstances, setSelectedInstances] = useState<string[]>([]);

    // Storage type options
    const storageTypeOptions = [
        { label: "Standard", value: "standard" },
        { label: "Fast SSD", value: "fast_ssd" },
        { label: "Archive", value: "archive" }
    ];

    const [selectedRestoreItems, setSelectedRestoreItems] =
        useState<Record<string, string[]>>({});

    const getActionSelectType = useCallback((list: any) => {
        const actions = [
            {
                id: "inplaceRestore",
                label: "Inplace Restore",
                isDisabled: false,
                onClick: () => {
                    setInplaceRestoreModal(true);
                    console.log('Inplace Restore instance from snapshot:', list?.id);
                },
            },
            {
                id: "selectiveRestore",
                label: "Selective Restore",
                isDisabled: false,
                onClick: () => {
                    setSelectiveRestoreModal(true);
                    console.log('Selective Restore instance from snapshot:', list?.id);
                },
            },
            {
                id: "mountSnapshot",
                label: "Mount Snapshot",
                isDisabled: false,
                onClick: () => {
                    setSelectedSnapshotForMount(list);
                    setMountSnapshotModal(true);
                    setSelectedInstances([]);
                },
            },
            {
                id: "deleteSnapshot",
                label: "Delete Snapshot",
                isDisabled: false,
                icon: <ECPMuiIcon iconName="delete" sx={{ color: '#D81C35' }} />,
                onClick: () => {
                    setSelectedSnapshotForDelete(list);
                    setSingleDeleteModal(true);
                    setDeleteInputValue("");
                },
            },

        ];

        return actions;
    }, []); // Empty dependencies to prevent any re-creation

    const columns: any[] = [
        {
            id: "created_at",
            type: "text",
            disablePadding: true,
            label: "Created At",
        },
        {
            id: "name",
            type: "text",
            disablePadding: true,
            label: "Name",
            isLink: true,
            link: "#",
        },
        {
            id: "restore",
            type: "text",
            disablePadding: false,
            label: "Restores",
        },
        {
            id: "description",
            type: "text",
            disablePadding: false,
            label: "Description",
        },
        {
            id: "type",
            type: "text",
            disablePadding: false,
            label: "Type",
        },
        {
            id: "size",
            type: "text",
            disablePadding: false,
            label: "Size",
            width: "100px",
        },
        {
            id: "status",
            type: "text",
            disablePadding: false,
            label: "Status",
        },
        {
            id: "actionButton",
            type: "actionButton",
            disablePadding: false,
            label: "Action",
        },
    ];

    useEffect(() => {
        // Replace with actual API call when slice is created
        // if (status === "idle") {
        //   setLoadingOperation('Loading...');
        //   dispatch(fetchSnapshotList({ instanceId }));
        // } else if (status === "succeeded") {
        //   setLoadingOperation(''); // Clear loading
        // } else if (status === "failed") {
        //   setLoadingOperation(''); // Clear loading on error
        // }

        // For now, just set loading to false since we're using mock data
        setLoadingOperation('');
    }, [instanceId]);

    useEffect(() => {
        // if (status === "succeeded" && snapshots) {
        // Replace with actual snapshot data processing
        const snapshotsList = mockSnapshots?.map((list: any) => {
            return {
                id: list?.id,
                created_at: list?.created_at || '-',
                name: list?.name || '-',
                restore: (
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        <ECPChip
                            label="Total: 10"
                            variant="outlined"
                            size="small"
                            sx={{
                                borderColor: '#0B6FE2',
                                color: '#0B6FE2'
                            }}
                        />
                        <ECPChip
                            label="Success: 3"
                            variant="outlined"
                            size="small"
                            sx={{
                                borderColor: '#069B53',
                                color: '#069B53'
                            }}
                        />
                        <ECPChip
                            label="Error: 5"
                            variant="outlined"
                            size="small"
                            sx={{
                                borderColor: '#D81C35',
                                color: '#D81C35'
                            }}
                        />
                    </div>
                ),
                description: list?.description || '-',
                type: list?.type || '-',
                size: list?.size || '0 GB',
                status: list?.status || 'Available',
                actionButton: (
                    <ECPSplitButtonV2
                        label="ONECLICK RESTORE"
                        actions={getActionSelectType(list)}
                        onMainBtnClick={() => {
                            setSelectedSnapshot(list);
                            setRestoreModal(true);
                            setRestoreData({
                                restore_name: "",
                                description: ""
                            });
                        }}
                    />
                ),
            };
        });
        setAllTableData(snapshotsList || []);
        // }
    }, [status, getActionSelectType]); // Remove snapshots from dependency array

    useEffect(() => {
        // Slice data for current page
        const start = (pageNumber - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        setSnapshotsData(allTableData?.slice(start, end));
    }, [pageNumber, rowsPerPage, allTableData]);



    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy) {
            const sorted = sortTableData(allTableData, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setSnapshotsData(paginated);
            return setAllTableData(sorted);
        }
    };

    // Delete confirmation handlers
    const handleSingleDeleteConfirmation = () => {
        setSingleDeleteModal(false);
        setFinalSingleDeleteModal(true);
    };

    const handleFinalSingleDelete = () => {
        // Handle single delete logic here
        // TODO: Add actual API call to delete snapshot
        // Example: await deleteSnapshot(selectedSnapshotForDelete.id);

        setFinalSingleDeleteModal(false);
        setSelectedSnapshotForDelete(null);
        setDeleteInputValue("");
    };

    const closeSingleDeleteDialogs = () => {
        setSingleDeleteModal(false);
        setFinalSingleDeleteModal(false);
        setSelectedSnapshotForDelete(null);
        setDeleteInputValue("");
    };

    // Handle checkbox selection change


    const doClickCellLink = () => {
        navigate(`/backups/workloads/snapshot/details`);
    };

    /*************** Accordian */

    const handleSelectAll = (checked: boolean) => {
        if (!checked) {
            setSelectedRestoreItems({});
            return;
        }

        const all: Record<string, string[]> = {};
        inplaceRestoreOptions.forEach((instance) => {
            all[instance.id] = instance.items.map((item) => item.id);
        });
        setSelectedRestoreItems(all);
    };

    const isInstanceChecked = (instanceId: string) => {
        const instance = inplaceRestoreOptions.find((i) => i.id === instanceId);
        return (
            instance &&
            selectedRestoreItems[instanceId]?.length === instance.items.length
        );
    };

    const isAllSelected =
        inplaceRestoreOptions.length > 0 &&
        inplaceRestoreOptions.every(
            (inst) =>
                selectedRestoreItems[inst.id]?.length === inst.items.length
        );

    const isRestoreEnabled =
        Object.values(selectedRestoreItems).flat().length > 0;

    const handleInstanceChange = (instanceId: string, checked: boolean) => {
        const instance = inplaceRestoreOptions.find(
            (i) => i.id === instanceId
        );
        if (!instance) return;

        setSelectedRestoreItems((prev) => ({
            ...prev,
            [instanceId]: checked ? instance.items.map((i) => i.id) : []
        }));
    };

    const handleItemChange = (
        instanceId: string,
        itemId: string,
        checked: boolean
    ) => {
        setSelectedRestoreItems((prev) => {
            const current = prev[instanceId] || [];
            return {
                ...prev,
                [instanceId]: checked
                    ? [...new Set([...current, itemId])]
                    : current.filter((id) => id !== itemId)
            };
        });
    };

    /**** Selective     */

    const [selectedSelectiveInstances, setSelectedSelectiveInstances] =
        useState<string[]>([]);

    const [expandedAccordions, setExpandedAccordions] =
        useState<Record<string, boolean>>({});

    const [selectiveFormData, setSelectiveFormData] = useState<
        Record<
            string,
            {
                instanceName?: string;
                flavor?: string;
                availabilityZone?: string;
            }
        >
    >({});

    const isSelectiveRestoreEnabled = selectedSelectiveInstances.every(
        (id) =>
            selectiveFormData[id]?.instanceName &&
            selectiveFormData[id]?.flavor &&
            selectiveFormData[id]?.availabilityZone
    );


    const handleSelectiveFormChange = (
        instanceId: string,
        field: keyof typeof selectiveFormData[string],
        value: string
    ) => {
        setSelectiveFormData((prev) => ({
            ...prev,
            [instanceId]: {
                ...prev[instanceId],
                [field]: value
            }
        }));
    };

    const handleAccordionToggle = (instanceId: string) => {
        setExpandedAccordions((prev) => ({
            ...prev,
            [instanceId]: !prev[instanceId]
        }));
    };
    const handleSelectiveSelectAll = (checked: boolean) => {
        if (!checked) {
            setSelectedSelectiveInstances([]);
            setExpandedAccordions({});
            setSelectiveFormData({});
            return;
        }

        setSelectedSelectiveInstances(
            selectiveRestoreOptions.map((i) => i.id)
        );

        const expanded: Record<string, boolean> = {};
        selectiveRestoreOptions.forEach((i) => {
            expanded[i.id] = true;
        });
        setExpandedAccordions(expanded);
    };

    const handleSelectiveInstanceToggle = (
        instanceId: string,
        checked: boolean
    ) => {
        setSelectedSelectiveInstances((prev) =>
            checked ? [...prev, instanceId] : prev.filter((id) => id !== instanceId)
        );

        setExpandedAccordions((prev) => ({
            ...prev,
            [instanceId]: checked
        }));

        if (!checked) {
            setSelectiveFormData((prev) => {
                const copy = { ...prev };
                delete copy[instanceId];
                return copy;
            });
        }
    };

    return (
        <div className="snapshot-management-page">
            <ECPBackdrop
                statusText={loadingOperation || 'Loading...'}
                open={loadingOperation !== ''}
            />

            <ECPGrid size={12}>
                <ECPBox className='snapshot-container'>
                    {/* Action buttons */}
                    <ECPGrid container size={12} sx={{ justifyContent: 'flex-end', gap: 1 }}>
                        <ECPButton
                            label="Create Snapshot"
                            variant="outlined"
                            size="small"
                            onClick={() => {
                                setCreateSnapshotModal(true);
                                setSnapshotData({
                                    snapshot_name: "",
                                    description: "",
                                    storage_type: "standard"
                                });
                            }}
                            className="create-snapshot-button"
                        >
                            Create Snapshot
                        </ECPButton>
                    </ECPGrid>

                    {/* Snapshots table */}
                    <div className="table-wrapper">
                        <ECPTable
                            ref={tableRef}
                            columns={columns}
                            rows={snapshotsData}
                            showCheckBox={false}
                            showDeleteButton={false}
                            showEditButton={false}
                            showActionButton={false}
                            showRowDeleteButton={false}
                            showRefreshButton={false}
                            doClickCellLink={doClickCellLink}
                            doPaginationAndSorting={handleSortingAndPagination}
                            pageNumber={pageNumber}
                            perPage={rowsPerPage}
                            totalItem={allTableData?.length}
                            pageSize={Utils?.constants?.pageSize}
                        />
                    </div>
                </ECPBox>
            </ECPGrid>

            {/* Create Snapshot Dialog */}
            <ECPDialog
                title="CREATE SNAPSHOT"
                open={createSnapshotModal}
                onClose={() => {
                    setCreateSnapshotModal(false);
                    setSnapshotData({
                        snapshot_name: "",
                        description: "",
                        storage_type: "standard"
                    });
                }}
                className="createsnapshot-dialog-container"
                body={
                    <ECPBox className="dialog-body">

                        <ECPTextField
                            className="textfield-snapshotlist"
                            label="Snapshot Name"
                            value={snapshotData.snapshot_name}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                setSnapshotData({ ...snapshotData, snapshot_name: e.target.value })
                            }
                            required
                            fullWidth
                            ishelpertext={false}
                            size="small"
                            placeholder="Snapshot Name"
                            variant="outlined"
                        />

                        <ECPTextField
                        className="textfield-snapshotlist"
                            label="Snapshot Description"
                            value={snapshotData.description}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                setSnapshotData({ ...snapshotData, description: e.target.value })
                            }
                            fullWidth
                            size="small"
                            placeholder="Snapshot Description"
                            variant="outlined"
                            multiline
                            ishelpertext={false}
                            rows={1}
                        />

                        <ECPSelect
                            label="Snapshot Type"
                            value={snapshotData.storage_type}
                            onChange={(e: any) =>
                                setSnapshotData({ ...snapshotData, storage_type: e.target.value })
                            }
                            options={storageTypeOptions}
                            fullWidth
                            size="small"
                        />
                    </ECPBox>
                }
                actions={
                    <ECPBox className="dialog-actions">
                        <ECPButton
                            onClick={() => {
                                setCreateSnapshotModal(false);
                                setSnapshotData({
                                    snapshot_name: "",
                                    description: "",
                                    storage_type: "standard"
                                });
                            }}
                            className="dialog-cancel-button"
                            label="Cancel"
                            variant="outlined"
                        >
                            Cancel
                        </ECPButton>
                        <ECPButton
                            onClick={() => {
                                // Handle create snapshot logic here
                                // TODO: Add actual API call to create snapshot
                                // Example: await createSnapshot(instanceId, snapshotData);

                                setCreateSnapshotModal(false);
                                setSnapshotData({
                                    snapshot_name: "",
                                    description: "",
                                    storage_type: "standard"
                                });
                            }}
                            className="dialog-primary-button"
                            size="medium"
                            label="CREATE"
                            color="primary"
                            disabled={!snapshotData.snapshot_name.trim()}
                        >
                            Create Snapshot
                        </ECPButton>
                    </ECPBox>
                }
            />

            {/* Create Inplace Dialog */}
            <ECPDialog
                title="Inplace Restore"
                open={inplaceRestoreModal}
                onClose={() => {
                    setInplaceRestoreModal(false);
                    setInplaceData({
                        name: "",
                        description: "",
                        storage_type: "standard"
                    });
                }}
                className="inplace-dialog-container"
                body={
                    <ECPBox className="dialog-body">
                        <ECPTextField
                        className="textfield-snapshotlist textfield-snapshotlist1"
                            label="Inplace Restore Name"
                            value={inplaceData.name}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                setInplaceData({ ...inplaceData, name: e.target.value })
                            }
                            required
                            fullWidth
                            size="small"
                            placeholder="Add Name here"
                            variant="outlined"
                            ishelpertext={false}
                        />

                        <ECPTextField
                        className="textfield-snapshotlist"
                            label="Inplace Restore Description"
                            value={inplaceData.description}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                setInplaceData({ ...inplaceData, description: e.target.value })
                            }
                            fullWidth
                            size="small"
                            placeholder="Add Description here"
                            variant="outlined"
                            multiline
                            ishelpertext={false}
                            rows={1}
                        />

                        <ECPTypography
                            variant="h6"
                        >Select Instance
                        </ECPTypography>

                        {/* Select All */}
                        <label
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 12
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={isAllSelected}
                                onChange={(e) => handleSelectAll(e.target.checked)}
                            />
                            <ECPTypography>Select All</ECPTypography>
                        </label>

                        {/* Instance list */}
                        <ECPBox className="inplace-body-accordions">
                            {inplaceRestoreOptions.map((instance) => (
                                <ECPBox
                                    key={instance.id}
                                    sx={{
                                        display: "flex",
                                        gap: "8px",
                                        alignItems: "flex-start",
                                        marginBottom: "8px"
                                    }}
                                >
                                    {/* Checkbox OUTSIDE accordion */}
                                    <input
                                        type="checkbox"
                                        style={{ marginTop: "12px" }}
                                        checked={isInstanceChecked(instance.id)}
                                        onChange={(e) =>
                                            handleInstanceChange(instance.id, e.target.checked)
                                        }
                                    />

                                    {/* Accordion without checkbox */}
                                    <ECPBox sx={{ flex: 1 }}>
                                        <ECPAccordian title={instance.title} >
                                            <ECPBox >
                                                {instance.items.map((item) => (
                                                    <label
                                                        key={item.id}
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 8,
                                                            marginBottom: 6
                                                        }}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={
                                                                selectedRestoreItems[instance.id]?.includes(item.id) ||
                                                                false
                                                            }
                                                            onChange={(e) =>
                                                                handleItemChange(
                                                                    instance.id,
                                                                    item.id,
                                                                    e.target.checked
                                                                )
                                                            }
                                                        />
                                                        <ECPTypography>{item.label}</ECPTypography>
                                                    </label>
                                                ))}
                                            </ECPBox>
                                        </ECPAccordian>
                                    </ECPBox>
                                </ECPBox>
                            ))}
                        </ECPBox>
                    </ECPBox>
                }
                actions={
                    <ECPBox className="dialog-actions">
                        <ECPButton
                            onClick={() => {
                                setInplaceRestoreModal(false);
                                setInplaceData({
                                    name: "",
                                    description: "",
                                    storage_type: "standard"
                                });
                            }}
                            className="dialog-cancel-button"
                            label="Cancel"
                            variant="outlined"
                        >
                            Cancel
                        </ECPButton>

                        <ECPButton
                            onClick={() => {
                                setInplaceRestoreModal(false);
                                setInplaceData({
                                    name: "",
                                    description: "",
                                    storage_type: "standard"
                                });
                            }}
                            className="dialog-primary-button"
                            size="medium"
                            label="RESTORE"
                            disabled={!isRestoreEnabled}
                            color="primary"
                        />
                    </ECPBox>
                }
            />


            {/* Create Selective Restore Dialog */}
            <ECPDialog
                title="Selective Restore"
                open={selectiveRestoreModal}
                onClose={() => {
                    setSelectiveRestoreModal(false);
                    setSelectiveData({
                        name: "",
                        description: "",
                        storage_type: "standard"
                    });
                }}
                className="selective-dialog-container"
                body={
                    <ECPBox className="dialog-body">

                        <ECPTextField
                        className="textfield-snapshotlist textfield-snapshotlist1"
                            label="Snapshot Name"
                            value={selectiveData.name}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                setSelectiveData({ ...selectiveData, name: e.target.value })
                            }
                            required
                            fullWidth
                            ishelpertext={false}
                            size="small"
                            placeholder="Snapshot Name"
                            variant="outlined"
                        />

                        <ECPTextField
                        className="textfield-snapshotlist"
                            label="Snapshot Description"
                            value={selectiveData.description}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                setSelectiveData({ ...selectiveData, description: e.target.value })
                            }
                            fullWidth
                            size="small"
                            placeholder="Snapshot Description"
                            variant="outlined"
                            ishelpertext={false}
                            multiline
                            rows={1}
                        />

                        <ECPSelect
                            label="Snapshot Type"
                            value={selectiveData.storage_type}
                            onChange={(e: any) =>
                                setSelectiveData({ ...selectiveData, storage_type: e.target.value })
                            }
                            options={storageTypeOptions}
                            fullWidth
                            size="small"
                        />

                        <ECPTypography
                            className="snapshotslectheading"
                        >Select Instance
                        </ECPTypography>


                        {/* Select All */}
                        <label
                            style={{ display: "flex", gap: 8, marginBottom: 12 }}
                        >
                            <input
                                type="checkbox"
                                checked={
                                    selectedSelectiveInstances.length ===
                                    selectiveRestoreOptions.length
                                }
                                onChange={(e) => handleSelectiveSelectAll(e.target.checked)}
                            />
                            <ECPTypography>Select All</ECPTypography>
                        </label>

                        <ECPBox className="selective-body-accordions">
                            {selectiveRestoreOptions.map((instance) => {
                                const isChecked = selectedSelectiveInstances.includes(instance.id);

                                return (
                                    <ECPBox
                                        key={instance.id}
                                        sx={{
                                            display: "flex",
                                            gap: "8px",
                                            alignItems: "flex-start",
                                            marginBottom: "8px",
                                        }}
                                    >
                                        {/* ✅ Checkbox outside accordion */}
                                        <input
                                            type="checkbox"
                                            style={{ marginTop: 12 }}
                                            checked={isChecked}
                                            onChange={(e) =>
                                                handleSelectiveInstanceToggle(instance.id, e.target.checked)
                                            }
                                        />

                                        <ECPBox sx={{ flex: 1 }}>
                                            <ECPAccordian
                                                title={instance.title}
                                                expanded={expandedAccordions[instance.id]}
                                                handleExpand={() => handleAccordionToggle(instance.id)}
                                            >
                                                <ECPBox>
                                                    {/* Row 1: Instance Name (Full Width) */}
                                                    <ECPTextField
                                                    className="textfield-snapshotlist"
                                                        label="New Instance Name"
                                                        size="small"
                                                        variant="outlined"
                                                        fullWidth
                                                        disabled={!isChecked}
                                                        value={selectiveFormData[instance.id]?.instanceName || ""}
                                                        onChange={(e) =>
                                                            handleSelectiveFormChange(
                                                                instance.id,
                                                                "instanceName",
                                                                e.target.value
                                                            )
                                                        }
                                                        ishelpertext={false}
                                                        sx={{ marginBottom: "12px" }}
                                                    />

                                                    {/* Row 2: Two-column layout */}
                                                    <ECPGrid container spacing={1}>
                                                        <ECPGrid size={6}>
                                                            <ECPSelect
                                                                label="Flavor"
                                                                size="small"
                                                                fullWidth
                                                                disabled={!isChecked}
                                                                options={flavorOptions}
                                                                value={selectiveFormData[instance.id]?.flavor || ""}
                                                                onChange={(e: any) =>
                                                                    handleSelectiveFormChange(
                                                                        instance.id,
                                                                        "flavor",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        </ECPGrid>

                                                        <ECPGrid size={6}>
                                                            <ECPSelect
                                                                label="Availability Zone"
                                                                size="small"
                                                                fullWidth
                                                                disabled={!isChecked}
                                                                options={availabilityZoneOptions}
                                                                value={
                                                                    selectiveFormData[instance.id]?.availabilityZone || ""
                                                                }
                                                                onChange={(e: any) =>
                                                                    handleSelectiveFormChange(
                                                                        instance.id,
                                                                        "availabilityZone",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        </ECPGrid>
                                                    </ECPGrid>

                                                </ECPBox>
                                            </ECPAccordian>
                                        </ECPBox>
                                    </ECPBox>
                                );
                            })}
                        </ECPBox>

                    </ECPBox>
                }
                actions={
                    <ECPBox className="dialog-actions">
                        <ECPButton
                            onClick={() => {
                                setSelectiveRestoreModal(false);
                                setSelectiveData({
                                    name: "",
                                    description: "",
                                    storage_type: "standard"
                                });
                            }}
                            className="dialog-cancel-button"
                            label="Cancel"
                            variant="outlined"
                        >
                            Cancel
                        </ECPButton>
                        <ECPButton
                            onClick={() => {
                                // Handle create snapshot logic here
                                // TODO: Add actual API call to create snapshot
                                // Example: await createSnapshot(instanceId, snapshotData);

                                setSelectiveRestoreModal(false);
                                setSelectiveData({
                                    name: "",
                                    description: "",
                                    storage_type: "standard"
                                });
                            }}
                            className="dialog-primary-button"
                            size="medium"
                            label="RESTORE"
                            disabled={!isSelectiveRestoreEnabled}
                            color="primary"
                        />
                    </ECPBox>
                }
            />

            {/* OneClick Restore Dialog */}
            <ECPDialog
                title="ONECLICK RESTORE"
                open={restoreModal}
                onClose={() => {
                    setRestoreModal(false);
                    setSelectedSnapshot(null);
                    setRestoreData({
                        restore_name: "",
                        description: ""
                    });
                }}
                className="oneclick-dialog-container"
                body={
                    <ECPBox className="dialog-body" >
                        <ECPTextField
                        className="textfield-snapshotlist"
                            ishelpertext={false}
                            label="OneClick Restore Name"
                            value={restoreData.restore_name}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                setRestoreData({ ...restoreData, restore_name: e.target.value })
                            }
                            required
                            fullWidth
                            size="small"
                            placeholder="Add Name here"
                            variant="outlined"
                        />

                        <ECPTextField
                        className="textfield-snapshotlist"
                            ishelpertext={false}
                            label="OneClick Restore Description"
                            value={restoreData.description}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                setRestoreData({ ...restoreData, description: e.target.value })
                            }
                            fullWidth
                            size="small"
                            placeholder="Add Description here"
                            variant="outlined"
                            multiline
                            rows={1}
                            sx={{
                                mb:"0px"
                            }}
                        />
                    </ECPBox>
                }
                actions={
                    <ECPBox className="dialog-actions">
                        <ECPButton
                            onClick={() => {
                                setRestoreModal(false);
                                setSelectedSnapshot(null);
                                setRestoreData({
                                    restore_name: "",
                                    description: ""
                                });
                            }}
                            className="dialog-cancel-button"
                            label="Cancel"
                            variant="outlined"                            
                        >
                            Cancel
                        </ECPButton>
                        <ECPButton
                            onClick={() => {
                                // Handle OneClick restore logic here
                                // TODO: Add actual API call for restore
                                // Example: await restoreSnapshot(selectedSnapshot.id, restoreData);
                                console.log('Restore data:', { snapshot: selectedSnapshot, restoreData });

                                setRestoreModal(false);
                                setSelectedSnapshot(null);
                                setRestoreData({
                                    restore_name: "",
                                    description: ""
                                });
                            }}
                            className="dialog-primary-button"
                            size="medium"
                            label="RESTORE"
                            color="primary"
                            disabled={!restoreData.restore_name.trim()}
                        >
                            Restore
                        </ECPButton>
                    </ECPBox>
                }
            />

            {/* Mount Snapshot Dialog */}
            <ECPDialog
                title="MOUNT SNAPSHOT"
                open={mountSnapshotModal}
                onClose={() => {
                    setMountSnapshotModal(false);
                    setSelectedSnapshotForMount(null);
                    setSelectedInstances([]);
                }}
                className="mount-dialog-container"
                body={
                    <ECPBox className="dialog-body" >

                        {/* Help Text */}
                        <ECPTypography className="mount-dialog-help-text">
                            Help: Select TrilioVault recovery manager instance for mounting Snapshot.
                        </ECPTypography>

                        {/* Instances Label */}
                        <ECPTypography className="mount-dialog-instances-label">
                            Instances*
                        </ECPTypography>

                        {/* Instance Checkbox Options */}
                        <ECPBox className="mount-dialog-checkboxes"  >
                            <label className="instance-checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={selectedInstances.includes('instance-1')}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedInstances([...selectedInstances, 'instance-1']);
                                        } else {
                                            setSelectedInstances(selectedInstances.filter(id => id !== 'instance-1'));
                                        }
                                    }}
                                />
                                <ECPTypography className="instance-name-text">
                                    Instance Name 1 (abed6e6d-5bc1-4873-8c84-f2fc2aed5bad)
                                </ECPTypography>
                            </label>

                            <label className="instance-checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={selectedInstances.includes('instance-2')}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedInstances([...selectedInstances, 'instance-2']);
                                        } else {
                                            setSelectedInstances(selectedInstances.filter(id => id !== 'instance-2'));
                                        }
                                    }}
                                />
                                <ECPTypography className="instance-name-text">
                                    Instance Name 2 (beef7f8e-6cd2-5984-9d95-g3gd3bfe6cbe)
                                </ECPTypography>
                            </label>

                            <label className="instance-checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={selectedInstances.includes('instance-3')}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedInstances([...selectedInstances, 'instance-3']);
                                        } else {
                                            setSelectedInstances(selectedInstances.filter(id => id !== 'instance-3'));
                                        }
                                    }}
                                />
                                <ECPTypography className="instance-name-text">
                                    Instance Name 3 (cafe8g9f-7de3-6a95-ae06-h4he4cfg7dcf)
                                </ECPTypography>
                            </label>

                            <label className="instance-checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={selectedInstances.includes('instance-4')}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedInstances([...selectedInstances, 'instance-4']);
                                        } else {
                                            setSelectedInstances(selectedInstances.filter(id => id !== 'instance-4'));
                                        }
                                    }}
                                />
                                <ECPTypography className="instance-name-text">
                                    Instance Name 4 (dead9h0g-8ef4-7ba6-bf17-i5if5dgh8edg)
                                </ECPTypography>
                            </label>

                            <label className="instance-checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={selectedInstances.includes('instance-5')}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedInstances([...selectedInstances, 'instance-5']);
                                        } else {
                                            setSelectedInstances(selectedInstances.filter(id => id !== 'instance-5'));
                                        }
                                    }}
                                />
                                <ECPTypography className="instance-name-text">
                                    Instance Name 5 (feed0i1h-9fg5-8cb7-cg28-j6jg6ehi9feh)
                                </ECPTypography>
                            </label>                           
                        </ECPBox>
                    </ECPBox>
                }
                actions={
                    <ECPBox className="dialog-actions">
                        <ECPButton
                            onClick={() => {
                                setMountSnapshotModal(false);
                                setSelectedSnapshotForMount(null);
                                setSelectedInstances([]);
                            }}
                            className="dialog-cancel-button"
                            label="Cancel"
                            variant="outlined"
                        >
                            Cancel
                        </ECPButton>
                        <ECPButton
                            onClick={() => {
                                // Handle mount snapshot logic here
                                // TODO: Add actual API call for mounting
                                // Example: await mountSnapshot(selectedSnapshotForMount.id, selectedInstances);
                                console.log('Mount data:', { snapshot: selectedSnapshotForMount, instances: selectedInstances });

                                setMountSnapshotModal(false);
                                setSelectedSnapshotForMount(null);
                                setSelectedInstances([]);
                            }}
                            className="dialog-primary-button"
                            size="medium"
                            label="MOUNT"
                            color="primary"
                            disabled={selectedInstances.length === 0}
                        >
                            Mount
                        </ECPButton>
                    </ECPBox>
                }
            />

            {/* Delete Modal Level 1 */}
            <TypeDeleteModal
                isOpen={ singleDeleteModal  }
                deleteItem={
                selectedSnapshotForDelete?.name ||
                "this snapshot"
                }
                handleModalClose={closeSingleDeleteDialogs}
                handleModalOpen={handleSingleDeleteConfirmation}
            />

            {/* Delete Modal Level 2 */}
            <ConfirmDeleteModalModal
                isOpen={finalSingleDeleteModal}
                handleDelete={handleFinalSingleDelete}
                handleModalClose={closeSingleDeleteDialogs}
            />
        </div>
    );
};

export default WorkloadSnapshots;