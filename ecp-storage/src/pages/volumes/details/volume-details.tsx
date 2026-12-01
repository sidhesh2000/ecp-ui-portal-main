import { useCallback, useEffect, useMemo, useState } from "react";
import "./volume-details.scss";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchVolumeDetails, setSliceMainTab, setSliceSubTab, fetchVolumeEncryptionDetails } from "../../../slices/volume-details-slice";
import { Box, Tabs, Tab } from "@mui/material";
import { Link } from 'react-router-dom';
import { ECPGrid, ECPDivider, ECPBreadcrumb, DetailTabPanel, ECPBackdrop, ECPTableCommonSearch, ECPTable, ECPSplitButtonV2, TypeDeleteModal, ConfirmDeleteModalModal, ECPAlert, ECPTooltip, ECPTypography } from "ecp-design-system";
import { Utils, sortTableData } from "ecp-utils-lib";
import Typography from "@mui/material/Typography";
import type { ModalType } from "../snapshots/Type/types";
import VolumeSnapshotEditModal from "../snapshots/Modal/volume-snapshot-edit";
import type { AlertType } from "../../common/Types/commonTypes";
import { fetchVolumeSnapshotList, singleDeleteVolumeSnapshot } from "../../../slices/volume-snapshot-slice";
import EditMetaDataModal from "../snapshots/Modal/update-metadata/update-metaData-modal";
import snapshotEncIcon from '../../../assets/Snapshot with ENC.svg'
import snapshotIcon from '../../../assets/Snapshot.svg'

type Attachments = {
  server_attached: string;
  server_id: string;
  device: string;
};

type Specs = {
  size: string;
  type: string;
  bootable: string;
  encrypted: string;
  created: string;
};

type Snapshot = {
  id: string;
  name: string;
  created: string;
  size: number;
  status: string;
  group_snapshot_name: string;
  group_snapshot_id: string;
  description: string;
};

type Volume_source = {
  [key: string]: string;
};

type Metadata = {
  [key: string]: string;
}

type Group = {
  name: string;
  id: string;
}

type VolumeDetailsResponse = {
  id: string;
  name: string;
  description: string;
  project_id: string;
  status: string;
  group: Group;
  specs: Specs;
  attachments: Attachments[];
  volume_source: Volume_source,
  metadata: Metadata;
  snapshots: Snapshot[];
};

// Defined OUTSIDE the component so it isn't re-created (and re-mounted) on every render
function TabPanel(props: {
  children?: React.ReactNode;
  index: number;
  value: number;
}) {
  const { children, value, index, ...other } = props;
  return (
    <div
      style={{ height: '100%' }}
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index &&
        <Box sx={{ height: '100%', overflowY: 'auto' }}>
          {children}
        </Box>}
    </div>
  );
}

function primaryTabProps(index: number) {
  return {
    id: `tab-${index}`,
    "aria-controls": `tabpanel-${index}`,
  };
}

const VolumeDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  type RootState = ReturnType<typeof store.getState>;

  const volumeDetails = useSelector((state: RootState) => {
    return state.volumeDetailsReducer.items?.data || []
  });

  const volumeStatus = useSelector(
    (state: RootState) => state?.volumeDetailsReducer.status
  );

  const mainTabState = useSelector(
    (state: RootState) => state?.volumeDetailsReducer?.mainTab
  );
  const subTabState = useSelector(
    (state: RootState) => state?.volumeDetailsReducer?.subTab
  );

  const volumeSnapShotEditStatus = useSelector(
    (state: RootState) =>
      state.volumeSnapshotReducer.items?.status?.volSnapShotEditStatus
  );
  const volSnapShotSingleDeleteStatus = useSelector(
    (state: RootState) =>
      state.volumeSnapshotReducer.items?.status?.volSnapShotSingleDeleteStatus
  );

  const volSSUpdateMetadataStatus = useSelector((state: RootState) => state.volumeSnapshotReducer.status.volSnapShotUpdateMetadata);

  const volumeEncryptionDetails = useSelector((state: RootState) => state.volumeDetailsReducer?.encryptionDetails?.data || []);

  const volumeEncryptionStatus = useSelector((state: RootState) => state.volumeDetailsReducer?.encryptionStatus);

  //permission-checklist
  const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'cinder');
  const permissionList = volumePermissionList ? volumePermissionList : userPermissionData;

  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionComputeData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionCompList = computePermissionList ? computePermissionList : userPermissionComputeData;

  const isLaunchInstance = permissionCompList?.allowed_rules_grouped?.os_compute_api?.includes("servers:create");

  const isVolumeSnapshotTab = permissionList?.allowed_rules_grouped?.volume?.includes("get_all_snapshots");
  const isVolumMetadataTab = permissionList?.allowed_rules_grouped?.volume?.includes("get_snapshot_metadata");
  //snapshot tab permission
  const isVolumeSnapshotList = permissionList?.allowed_rules_grouped?.volume?.includes("get_all_snapshots");
  const isVolumeSnapshotDetails = permissionList?.allowed_rules_grouped?.volume?.includes("get_snapshot");
  const isVolumeCreate = permissionList?.allowed_rules_grouped?.volume?.includes("create");
  const isVolSnapshotUpdateMetaData = permissionList?.allowed_rules_grouped?.volume?.includes("update_snapshot_metadata");
  const isVolSnapshotEdit = permissionList?.allowed_rules_grouped?.volume?.includes("update_snapshot");
  const isVolSnapshoDelete = permissionList?.allowed_rules_grouped?.volume?.includes("delete_snapshot");

  const isSplitBtnEnable = isVolumeCreate || isLaunchInstance || isVolSnapshotUpdateMetaData || isVolSnapshotEdit || isVolSnapshoDelete;
  const isTableMoreActionBtnEnable = isLaunchInstance || isVolSnapshotUpdateMetaData || isVolSnapshotEdit || isVolSnapshoDelete;

  const [volumeDetail, setVolumeDetail] = useState<VolumeDetailsResponse>();
  const [mainTab, setMainTab] = useState(location?.state?.mainTab || mainTabState);
  const [subTab, setSubTab] = useState(location?.state?.subTab || subTabState);
  const [loadingOperation, setLoadingOperation] = useState<string>(''); // Track specific operations
  // All processed snapshot rows (unfiltered, unsorted, unpaginated)
  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [searchText, setSearchText] = useState<string>("");
  // Sort state (applied client-side on the filtered rows)
  const [sortOrderBy, setSortOrderBy] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<string>("asc");
  const currentItem = volumeDetail?.name || "";

  //data handling logic
  const [selectedRowIdData, setSelectedRowIdData] = useState<Snapshot | null>(null);

  // for alert generation
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });

  const loadingStatus = volumeStatus === 'loading' || volumeSnapShotEditStatus === 'loading' || volSnapShotSingleDeleteStatus === "loading" || volSSUpdateMetadataStatus === "loading";
  // Show success/error Status notification alert
  const showAlert = useCallback(
    (message: string, type: AlertType) => {
      setAlert({ message, type });
    },
    []
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (!loadingStatus && alert.message) {
      if (alert.type === "success") {
        timer = setTimeout(() => {
          setAlert({ message: "", type: null });
        }, 5000);
      } else if (alert.type === "error") {
        timer = setTimeout(() => {
          setAlert({ message: "", type: null });
        }, 60000);
      }
    }
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [loadingStatus, alert.message]);

  // Snapshot table columns
  const snapshotColumns: any[] = [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: 'Name',
      isLink: isVolumeSnapshotDetails,
      link: '/storage/alpha-block-storage/snapshots/snapshot-details'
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
      label: 'Group Snapshot',
    },
    ...(isSplitBtnEnable ? [{
      id: 'actionButton',
      label: 'Action',
      type: 'actionButton',
      isLink: false,
      disablePadding: true,
      textalign: 'center'
    }] : []),
  ];

  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");

  const handleDialogeModalOpen = (type: ModalType) => {
    if (!type) return;
    setDialogType(type);
    setOpenModal(true);
    if (type === "singleDelete" || type === "bulkDelete") {
      setDeleteType("delete_type")
    }
  };
  const handleDialogeModalClose = () => {
    setOpenModal(false);
  };

  // The selected row is set when an action is clicked (not during render),
  // so Edit / Delete / Metadata always act on the row that was actually clicked.
  const getActionSelectType = (rowData: Snapshot) => {
    return [
      ...(isLaunchInstance && volumeDetails?.specs?.bootable?.toLowerCase() === "yes" && rowData?.status?.toLowerCase() === "available" ?
        [{
          id: "action1",
          label: Utils.translate('storage.volumeSnapshotActionMenu.action1'),
          isDisabled: false,
          onClick: () => navigate("/compute/instance/launch", {
            state: {
              isVolumeSnapshot: true,
              volSnapShotDetails: {
                ...rowData
              },
            }
          }),
        }] : []),
      ...(isVolSnapshotEdit ? [{
        id: "action2",
        label: Utils.translate('storage.volumeSnapshotActionMenu.action2'),
        isDisabled: false,
        onClick: () => {
          setSelectedRowIdData(rowData);
          handleDialogeModalOpen("edit_snapshot");
        },
      }] : []),
      ...(isVolSnapshoDelete && rowData?.group_snapshot_id === "-" ? [{
        id: "action3",
        label: Utils.translate('storage.volumeSnapshotActionMenu.action3'),
        isDisabled: false,
        itemListColor: "#d32f2f",
        onClick: () => {
          setSelectedRowIdData(rowData);
          handleDialogeModalOpen("singleDelete");
        },
      }] : []),
      ...(isVolSnapshotUpdateMetaData ? [{
        id: "action4",
        label: Utils.translate('storage.volumeSnapshotActionMenu.action4'),
        isDisabled: false,
        onClick: () => {
          setSelectedRowIdData(rowData);
          handleDialogeModalOpen("update_MetaData");
        },
      }] : []),
    ]
  };

  const handleVolumeDtlsRefresh = async (id: string) => {
    if (!id) return;
    try {
      dispatch(fetchVolumeDetails({ volumeId: id }));
      dispatch(fetchVolumeEncryptionDetails({ volumeId: id }));
      dispatch(fetchVolumeSnapshotList({ refresh: true }));

    } catch (err: any) {
      const errorMsg = typeof (err?.error?.details) === "string" ? err?.error?.details : err?.status?.message;
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${errorMsg}`
          : "Unable to fetch volume details",
        "error"
      );
    }
  }

  useEffect(() => {
    if (id && id === volumeDetails?.id) {
      setLoadingOperation('');
      return;
    }
    if (volumeStatus !== 'idle') {
      return;
    }
    setLoadingOperation('Loading...');
    dispatch(fetchVolumeDetails({ volumeId: id as string }));
    dispatch(fetchVolumeEncryptionDetails({ volumeId: id as string }));
  }, [id, volumeStatus, volumeDetails?.id, dispatch]);

  // Build ALL snapshot rows (no pagination / filtering / sorting here)
  useEffect(() => {
    if (volumeStatus === "succeeded") {
      setVolumeDetail(volumeDetails);
      setLoadingOperation('');

      if (volumeDetails?.snapshots?.length) {
        const isEncrypted = volumeDetails?.specs?.encrypted?.toLowerCase() === "yes";
        const encryptionTooltip = isEncrypted ? "Snapshot with Encryption" : "Snapshot without Encryption";
        const selectedImage = isEncrypted ? snapshotEncIcon : snapshotIcon;

        const processedSnapshots = volumeDetails.snapshots.map((snapshot: any) => {
          return {
            id: snapshot.id,
            // plain-text copy of the name, used for searching and sorting (the `name` below is JSX)
            rawName: snapshot.name || '',
            name: (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <ECPTooltip
                  title={encryptionTooltip}
                  placement="top"
                  arrow={true}
                >
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img
                      src={selectedImage}
                      alt={encryptionTooltip}
                      style={{
                        width: '24px',
                        height: '24px'
                      }}
                    />
                  </span>
                </ECPTooltip>
                <ECPTypography
                  variant="body2"
                  sx={{
                    cursor: isVolumeSnapshotDetails ? "pointer" : "default",
                    userSelect: "text",
                    WebkitUserSelect: "text",
                    MozUserSelect: "text",
                    msUserSelect: "text"
                  }}
                >
                  {snapshot.name || '-'}
                </ECPTypography>
              </div>
            ),
            description: snapshot.description || '-',
            size: snapshot.size || '-',
            status: snapshot.status || '-',
            created: snapshot.created || '-',
            group_snapshot_name: snapshot.group_snapshot_name || '-',
            group_snapshot_id: snapshot.group_snapshot_id || '-',
            actionButton:
              (
                <ECPSplitButtonV2
                  label="CREATE VOLUME"
                  actions={getActionSelectType(snapshot)}
                  onMainBtnClick={() => {
                    //create volume click
                    navigate("/storage/alpha-block-storage/volumes", {
                      state: {
                        openAccordion: "create",
                        snapshotDetails: {
                          snapshotName: snapshot.name,
                          volumeSourceOption: "snapshot",
                          snapshotId: snapshot.id
                        }
                      }
                    })
                  }}
                  disabled={!isSplitBtnEnable}
                  mainBtnDisabled={!isVolumeCreate}
                  moreActionDisabled={!isTableMoreActionBtnEnable}
                />
              ),
          }
        });
        setAllTableData(processedSnapshots);
      } else {
        setAllTableData([]);
      }
    }
  }, [volumeStatus, volumeDetails]);

  // 1) Filter ALL rows by the search text (searches plain text, not JSX)
  const filteredRows = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return allTableData;

    return allTableData.filter((row: any) =>
      [
        row.rawName,
        row.description,
        row.size,
        row.status,
        row.group_snapshot_name,
      ].some((val) => String(val ?? "").toLowerCase().includes(query))
    );
  }, [allTableData, searchText]);

  // 2) Sort the FILTERED rows (name is JSX, so sort on the plain-text copy)
  const sortedRows = useMemo(() => {
    if (!sortOrderBy) return filteredRows;
    const sortKey = sortOrderBy === "name" ? "rawName" : sortOrderBy;
    // copy first so the original array is never mutated
    return sortTableData([...filteredRows], sortOrder, sortKey);
  }, [filteredRows, sortOrderBy, sortOrder]);

  // 3) Paginate the FILTERED + SORTED rows
  const snapshotRows = useMemo(() => {
    const start = (pageNumber - 1) * Number(rowsPerPage);
    const end = start + Number(rowsPerPage);
    return sortedRows.slice(start, end);
  }, [sortedRows, pageNumber, rowsPerPage]);

  // Go back to page 1 whenever the search text changes
  useEffect(() => {
    setPageNumber(1);
  }, [searchText]);

  //single delete
  const handleSingleDelete = async () => {
    if (!selectedRowIdData) return;
    try {
      if (selectedRowIdData) {
        const res = await dispatch(singleDeleteVolumeSnapshot(selectedRowIdData?.id)).unwrap();
        id && handleVolumeDtlsRefresh(id);
        showAlert(`${selectedRowIdData.name} ${res?.status?.message}`, "success");
      }

    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details}`
          : "Unable to delete",
        "error"
      );
    } finally {
      handleDialogeModalClose();
      setSelectedRowIdData(null);
    }
  };

  // Called by ECPTable on sort change AND on page / rows-per-page change
  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    setSortOrderBy(orderBy || "");
    setSortOrder(order || "asc");
  };

  const handleMainChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setMainTab(newValue);
    setSubTab(0);
    dispatch(setSliceMainTab(newValue));
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };

  const doSnapshotClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (!columnInfo.isLink || !columnInfo.link) return;
    let finalPath = columnInfo?.link;
    navigate(`${finalPath}/${rowInfo?.id}`);
  }

  const subTabConfig = [
    // --- DETAILS ---
    {
      label: 'DETAILS',
      render: () => (
        <DetailTabPanel
          rows={[
            ['Name', volumeDetail?.name || volumeDetail?.id],
            ['ID', volumeDetail?.id],
            ['Description', volumeDetail?.description || '-'],
            ['Project ID', volumeDetail?.project_id],
            ['Status', volumeDetail?.status],
            [
              'Group',
              volumeDetail?.group
                ? Object.entries(volumeDetail.group).map(([key, value]) => (
                  <div key={key} style={{ display: 'flex', gap: '0.5rem' }}>
                    <strong style={{ textTransform: 'capitalize' }}>
                      {key.replace('_', ' ')}:
                    </strong>
                    <span style={{ marginRight: '10px' }}>{String(value)}</span>
                  </div>
                ))
                : '-'
            ]
          ]}
          columns={8}
        />
      )
    },

    // --- SPECS TAB ---
    {
      label: 'SPECS',
      render: () =>
        volumeDetails?.specs ? (
          <DetailTabPanel
            rows={[
              ['Size', volumeDetails.specs.size],
              ['Type', volumeDetails.specs.type],
              ['Bootable', volumeDetails.specs.bootable],
              ['Encrypted', volumeDetails.specs.encrypted],
              ['Created', volumeDetails.specs.created]
            ]}
            columns={8}
          />
        ) : (
          <Typography className="noDataAvailableTypography">{'No Specs Details found'}</Typography>
        )
    },

    // --- Attachment TAB ---
    {
      label: 'ATTACHMENTS',
      render: () =>
        volumeDetail?.attachments?.length ? (
          <DetailTabPanel
            rows={volumeDetail.attachments.flatMap((attachment, idx) => [
              [
                'Server Attached',
                <Link
                  key={`server-${idx}`}
                  to={`/compute/instance/overview/${attachment.server_id}`}
                  style={{
                    color: '#1976d2',
                    textDecoration: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {attachment.server_attached?.split(' ')[0] || '-'}
                </Link>
              ],
              ['Server ID', attachment.server_id],
              ['Device', attachment.device],
              ...(idx < volumeDetail.attachments.length - 1
                ? [['', <hr style={{ width: '100%' }} />]]
                : [])
            ]) as [string, React.ReactNode][]}
            columns={8}
          />
        ) : (
          <Typography className="noDataAvailableTypography">Volume is not attached to any server.</Typography>
        )
    },

    // --- Volume Source TAB ---
    {
      label: 'VOLUME SOURCE',
      render: () =>
        volumeDetails?.volume_source ? (
          <DetailTabPanel
            rows={[
              ['Type', volumeDetails.volume_source.type],
              ['Name', volumeDetails.volume_source.name],
              ['Id', volumeDetails.volume_source.id]
            ]}
            columns={8}
          />
        ) : (
          <Typography className="noDataAvailableTypography">{'No Volume Source found'}</Typography>
        )
    },

    // --- METADATA ---
    (isVolumMetadataTab && {
      label: 'METADATA',
      render: () =>
        volumeDetail?.metadata ? (
          <DetailTabPanel
            rows={Object.entries(volumeDetail.metadata).map(([key, val]) => {
              return [
                key.replace("_", " "),
                val || "-"
              ];
            })}
            columns={8}
          />
        ) : (
          <Typography className="noDataAvailableTypography">{'No Metadata available'}</Typography>
        )
    }),

    // ---Encryption DETAILS ---
    ...((volumeDetails?.specs?.encrypted?.toLowerCase() === "yes")
      || (location?.state?.encryption?.toLowerCase() === "yes")
      ?
      [
        {
          label: 'ENCRYPTION DETAILS',
          render: () => (
            <DetailTabPanel
              rows={[
                ['Name', volumeEncryptionDetails?.volume_name || volumeDetail?.id || "-"],
                ['ID', volumeEncryptionDetails?.volume_id || "-"],
                ['Volume Type Name', volumeEncryptionDetails?.volume_type_name || '-'],
                ['Control Location', volumeEncryptionDetails?.control_location || "-"],
                ['Key Size ', volumeEncryptionDetails?.key_size || "-"],
              ]}
              columns={8}
            />
          )
        }
      ]
      : []),
  ].filter(Boolean); // removes falsy entries

  const mainTabs = [
    {
      label: 'OVERVIEW',
      render: () => {
        return (volumeDetails && (
          <ECPGrid container columns={10} sx={{
            alignItems: "stretch", height: "100%", font: "poppins"
          }}>

            <ECPGrid size={2} sx={{
              borderRight: 1, height: "100%",
              borderColor: "divider", paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
            }}>
              <Tabs value={subTab} onChange={handleSubChange} orientation="vertical"
                sx={{
                  height: "100%",
                  alignItems: "space-around",
                }}
              >
                {subTabConfig.map((tab: any, index) => (
                  <Tab key={index} label={tab.label}
                    sx={{
                      alignItems: "stretch",
                      justifyContent: "flex-start",
                      marginBottom: "4px",
                      borderRadius: "4px 0 0 4px",
                      textTransform: "none",
                      textAlign: "left"
                    }}
                  />
                ))}
              </Tabs>
            </ECPGrid>

            <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
              {subTabConfig.map((tab: any, index) => (
                <TabPanel value={subTab} index={index} key={index} >
                  {tab.render()}
                </TabPanel>
              ))}
            </ECPGrid>

          </ECPGrid>
        ))
      }
    },
    (isVolumeSnapshotTab && {
      label: 'SNAPSHOTS',
      render: () => (
        <div className="snapshotStyle">

          {/* Alert */}
          {!loadingStatus && alert.message && (
            <ECPGrid size={alert.message.length > 90 ? 8 : 5} mt='8px'>
              <ECPAlert
                severity={alert.type || "info"}
                message={alert.message}
                showCloseButton={false}
              />
            </ECPGrid>
          )}
          {isVolumeSnapshotList &&
            <ECPTableCommonSearch
              searchText={searchText}
              setSearchText={setSearchText} />
          }
          <Box>
            {isVolumeSnapshotList &&
              <ECPTable
                columns={snapshotColumns}
                rows={snapshotRows}                 // paginated, FILTERED + SORTED rows
                showRefreshButton={false}
                showDeleteButton={false}
                showMoreActionButton={false}
                showActionButton={true}
                actionType="action"
                doClickCellLink={isVolumeSnapshotDetails ? doSnapshotClickCellLink : undefined}
                doPaginationAndSorting={handleSortingAndPagination}
                pageNumber={pageNumber}
                perPage={rowsPerPage}
                totalItem={filteredRows.length}     // total AFTER filtering
                pageSize={Utils?.constants?.pageSize}
              />
            }
          </Box>
        </div>
      )
    })
  ].filter(Boolean);

  return (
    <>
      <ECPBackdrop
        statusText={'Loading...'}
        open={volumeStatus === 'loading' || volumeEncryptionStatus === 'loading' || loadingOperation !== '' ? true : false}
      />

      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}
          sx={{ justifyContent: "flex-start" }}>

          <ECPBreadcrumb
            pathname={`/storage/alpha-block-storage/volumes/${currentItem}`}
            onNavigate={(path: any) => navigate(path)} />
        </ECPGrid>

        {/* divider */}
        <ECPGrid size={12} >
          <ECPDivider variant="fullWidth" />
        </ECPGrid>
      </ECPGrid>

      {/* Detail Section - reusable code start here */}
      <ECPGrid size={12} sx={{
        alignItems: "stretch", backgroundColor: "#f5f5f5",
        marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
        paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
        marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
        height: "calc(100vh - 205px)",
        overflow: "hidden",
        fontFamily: "poppins"
      }}>
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          <ECPGrid size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
            }}>
            <Tabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical" sx={{ height: "100%" }}
            >
              {mainTabs.map((tab: any, index) => (
                <Tab key={index} label={tab.label} {...primaryTabProps(index)} sx={{
                  justifyContent: "flex-start",
                  alignItems: "stretch",
                  marginBottom: "4px",
                  borderRadius: "4px 0 0 4px",
                  textTransform: "none",
                  textAlign: "left",
                }} />
              ))}
            </Tabs>
          </ECPGrid>

          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
            {/* different main Tab panel */}
            {mainTabs.map((tab: any, index) => {
              return (
                <TabPanel key={tab.label} value={mainTab} index={index}>
                  {tab.render()}
                </TabPanel>
              )
            })}

            {/* Modals for snapshot list*/}
            {/* Edit Modal */}
            <VolumeSnapshotEditModal
              isOpen={dialogType === "edit_snapshot" && openModal}
              handleModalClose={handleDialogeModalClose}
              showAlert={showAlert}
              doRefresh={() => id && handleVolumeDtlsRefresh(id)}
              editRowData={selectedRowIdData ? { id: selectedRowIdData.id, name: selectedRowIdData?.name, description: selectedRowIdData?.description } : { id: "", name: "", description: "" }}
            />

            {/* delete lev 1*/}
            <TypeDeleteModal
              isOpen={
                (dialogType === "singleDelete") &&
                deleteType === "delete_type" &&
                openModal
              }
              deleteItem={selectedRowIdData?.name}
              handleModalClose={handleDialogeModalClose}
              handleModalOpen={setDeleteType}
            />
            {/* delete lev 2 */}
            <ConfirmDeleteModalModal
              isOpen={
                (dialogType === "singleDelete") &&
                deleteType === "delete_confirm" &&
                openModal
              }
              handleDelete={handleSingleDelete}
              handleModalClose={handleDialogeModalClose}
            />

            {/* Update meta data modal */}
            <EditMetaDataModal
              isOpen={dialogType === "update_MetaData" && openModal}
              handleModalClose={handleDialogeModalClose}
              showAlert={showAlert}
              snapshotId={selectedRowIdData?.id}
            />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
}

export default VolumeDetails;