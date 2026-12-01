import React, { useEffect, useState } from "react";
import "./volume-group-details.scss";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchVolumeGroupDetails, setSliceMainTab, setSliceSubTab } from "../../../slices/volume-group-details-slice";
import {
  ECPBreadcrumb,
  ECPTable,
  ECPTableCommonSearch,
  ECPGrid,
  ECPDivider,
  DetailTabPanel,
  ECPBox,
  ECPTypography,
  ECPBackdrop
} from "ecp-design-system";
import { Tabs, Tab, Typography } from "@mui/material";
import { Utils } from "ecp-utils-lib";

type Volume = {
  id: string;
  name: string;
};

type VolumeGroupDetailsResponse = {
  id: string;
  name: string;
  description: string;
  status: string;
  availability_zone: string;
  group_type: string;
  created: string;
  replication_status: string;
  volume_type: string;
  volumes: Volume[];
};

const VolumeGroupDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  type RootState = ReturnType<typeof store.getState>;
  const groupDetails = useSelector(
    (state: RootState) => state.volumeGroupDetailsReducer.items?.data
  );
  const groupStatus = useSelector(
    (state: RootState) => state?.volumeGroupDetailsReducer.status
  );
  const mainTabState = useSelector(
    (state: RootState) => state?.volumeGroupDetailsReducer?.mainTab
  );
   const subTabState = useSelector(
    (state: RootState) => state?.volumeGroupDetailsReducer?.subTab
   );
  const [groupDetail, setGroupDetail] = useState<VolumeGroupDetailsResponse>();
  const currentItem = location.state?.name || groupDetails?.name;
  const [mainTab, setMainTab] = useState(mainTabState);
  const [subTab, setSubTab] = useState(subTabState);
  const [volumeRows, setVolumeRows] = useState([]);

  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [searchText, setSearchText] = useState<string>("");
  //const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Volume table columns
  const volumeColumns: any[] = [
    {
      id: "id",
      type: "text",
      disablePadding: true,
      label: "Volume ID",
    },
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
    },
    {
      id: "size",
      type: "text",
      disablePadding: false,
      label: "Size",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "volume_type",
      type: "text",
      disablePadding: false,
      label: "Volume Type",
    },
    {
      id: "created",
      type: "text",
      disablePadding: false,
      label: "Created",
    },
    {
      label: "Actions",
      id: "action",
      type: "action",
      disablePadding: false,
      actions: [
        {
          id: "detach_volume",
          label: "Detach from Group",
        },
        {
          id: "delete",
          label: "Delete Volume",
        },
      ],
    },
  ];


 

  useEffect(() => {
  if (id) {
    dispatch(fetchVolumeGroupDetails({ groupId: id }));
  }
}, [id, dispatch]);

  useEffect(() => {
    if (groupStatus === "succeeded") {
      setGroupDetail(groupDetails);

      // Process volumes for table
      if (groupDetails?.volumes?.length) {
        const processedVolumes = groupDetails.volumes.map((volume: any) => ({
          id: volume.id,
          name: volume.name || "-",
          size: "-", // Not available in mock data
          status: "-", // Not available in mock data
          volume_type: "-", // Not available in mock data
          created: "-", // Not available in mock data
        }));
        setVolumeRows(processedVolumes);
      }
    }
  }, [groupStatus, groupDetails]);

  // Tab panel component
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
          <ECPBox sx={{ height: '100%', overflowY: 'auto' }}>
            {children}
          </ECPBox>}
      </div>
    );
  }

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0); // Reset sub tab when main tab changes
    dispatch(setSliceMainTab(newValue));
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };
  

  const getVolumeItem = (rowInfo: any) => {
    console.log("Volume selected:", rowInfo);
  };

  const doVolumeRefresh = () => {
    dispatch(fetchVolumeGroupDetails({ groupId: id as string }));
  };

  const doVolumeDelete = (selectedRow: any) => {
    console.log("Delete volume:", selectedRow);
  };

  const doVolumeRowAction = (rowInfo: any, action: any) => {
    console.log("Volume action:", rowInfo, action);
  };

  const doVolumeClickCellLink = (rowInfo: any, column: any) => {
    console.log("Volume cell clicked:", rowInfo, column);
  };

  const doVolumeSortingByAPI = (sortOrder: string, sortBy: string) => {
    console.log("Volume sorting:", sortOrder, sortBy);
  };

  const handlePageChange = (
    pageNum: number,
    perPage: number,
    sortOrder: string,
    sortBy: string
  ) => {
    console.log("Volume page change:", pageNum, perPage, sortOrder, sortBy);
    setPageNumber(pageNum);
    setRowsPerPage(perPage);
  };

  // Filter volumes based on search text
  const filteredRows = volumeRows.filter((row: any) => {
    if (!searchText) return true;
    return Object.values(row).some((value: any) =>
      String(value).toLowerCase().includes(searchText.toLowerCase())
    );
  });

  // panel configuration
  const mainTabs = ["OVERVIEW"];
  const subTabConfig = [
    // --- DETAILS ---
    {
      label: Utils.translate('storage.volume_groups.details'),
      render: () => (
        <DetailTabPanel
          rows={[
            [Utils.translate('storage.volume_groups.name'), groupDetail?.name || "-"],
            [Utils.translate('storage.volume_groups.id'), groupDetail?.id || "-"],
            [Utils.translate('storage.volume_groups.description'), groupDetail?.description || "-"],
            [Utils.translate('storage.volume_groups.status'), groupDetail?.status || "-"],
            [Utils.translate('storage.volume_groups.groupType'), groupDetail?.group_type || "-"],
            [Utils.translate('storage.volume_groups.az'), groupDetail?.availability_zone || "-"],
            [Utils.translate('storage.volume_groups.replicationStatus'), groupDetail?.replication_status || "-"],
            [Utils.translate('storage.volume_groups.created'), groupDetail?.created || "-"]
          ]}
          columns={8}
        />
      )
    },
    {
      label: Utils.translate('storage.volume_groups.volumeTypes'),
      render: () => (
        // <ECPTypography>{groupDetail?.volume_type}</ECPTypography>
        <DetailTabPanel
          rows={[
            ['', groupDetail?.volume_type || "-"]
          ]}
          columns={8}
        />
      )
    },
    {
      label: Utils.translate('storage.volume_groups.volumes'),
      render: () =>
       ( groupDetail && groupDetail?.volumes.length > 0 ) ? (
          <DetailTabPanel
            rows={volumeRows?.map((vol:any) => ["", vol?.name])}
            columns={8}
          />
        ) : (
          <Typography sx={{ padding: "1%", textAlign: "center" }}>
            {"No assigned volumes"}
          </Typography>
        ),

    }
  ].filter(Boolean); // removes undefined if fault doesn't exist

  return (
    <>
    <ECPBackdrop open={groupStatus === 'loading'} />
      {/* //Breadcrumb- to be moved to app.tsx*/}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid
            container
            size={10}
            columns={10}
            sx={{ justifyContent: "flex-start" }}
          >
            <ECPBreadcrumb
              pathname={`/storage/alpha-block-storage/volume-groups/${currentItem}`}
              onNavigate={(path: any) => navigate(path)}
            />
          </ECPGrid>

          <ECPGrid
            container
            size={2}
            columns={2}
            sx={{
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          ></ECPGrid>

          {/* divider */}
          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Detail Section - reusable code start here */}
      <ECPGrid
        size={12}
        sx={{
          alignItems: "stretch",
          backgroundColor: "#f5f5f5",
          marginLeft: {
            laptop: "-16px",
            desktop: "-24px",
            monitorL: "-24px",
            monitorXL: "-32px",
          },
          paddingLeft: {
            laptop: "16px",
            desktop: "24px",
            monitorL: "24px",
            monitorXL: "32px",
          },
          width: {
            laptop: "calc(100% + 16px)",
            desktop: "calc(100% + 24px)",
            monitorL: "calc(100% + 24px)",
            monitorXL: "calc(100% + 32px)",
          },
          marginTop: {
            laptop: "-16px",
            desktop: "-16px",
            monitorL: "-24px",
            monitorXL: "-24px",
          },
          height: "calc(100vh - 205px)",
          overflow: "hidden",
          fontFamily: "poppins",
        }}
      >
        <ECPGrid
          container
          columns={12}
          sx={{ alignItems: "stretch", height: "100%" }}
        >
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
              {mainTabs.map((label, index) => (
                <Tab key={index} label={label} {...primaryTabProps(index)} sx={{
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
            <TabPanel value={mainTab} index={0}>
              <ECPGrid container columns={10} sx={{
                alignItems: "stretch", height: "100%", font: "poppins"
              }}>
                <ECPGrid size={2} sx={{
                  borderRight: 1, height: "100%",
                  borderColor: "divider",
                  paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                }}>
                  <Tabs value={subTab}
                    onChange={handleSubChange} orientation="vertical"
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
                  {
                    subTabConfig?.map((tab: any, index) => (
                      <TabPanel value={subTab} index={index} key={index} >
                        {tab.render()}
                      </TabPanel>
                    ))
                  }
                </ECPGrid>
              </ECPGrid>
            </TabPanel>

            <TabPanel value={mainTab} index={1}>
              <div style={{ position: "relative", left: "1rem" }}>
                <ECPTableCommonSearch
                  searchText={searchText}
                  setSearchText={setSearchText}
                />
              </div>
              <ECPBox sx={{ padding: 2 }}>
                {groupDetail?.volumes?.length ? (
                  <ECPTable
                    columns={volumeColumns}
                    rows={filteredRows}
                    showRefreshButton={false}
                    showDeleteButton={false}
                    showMoreActionButton={false}
                    showActionButton={true}
                    actionType="action"
                    rowBtnLabel="ACTION"
                    getRowData={getVolumeItem}
                    doRefresh={doVolumeRefresh}
                    doDelete={doVolumeDelete}
                    doRowAction={doVolumeRowAction}
                    doClickCellLink={doVolumeClickCellLink}
                    showCheckBox={false}
                    doSortingByAPI={doVolumeSortingByAPI}
                    doPaginationAndSortingByAPI={handlePageChange}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredRows?.length}
                    pageSize={Utils?.constants?.pageSize}
                  />
                ) : (
                  <ECPTypography>No volumes found in this group.</ECPTypography>
                )}
              </ECPBox>
            </TabPanel>

          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default VolumeGroupDetails;
