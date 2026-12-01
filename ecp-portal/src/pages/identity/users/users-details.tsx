// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  DetailTabPanel,
  ECPBackdrop,
  ECPTableSearch,
  ECPTable,
  ECPBox,
  ECPDynamicTabs,
  ECPDynamicTab,
  ECPTypography
} from "ecp-design-system";

import { fetchUserDetails } from "../../../slices/user-details-slice";
import { Utils } from "ecp-utils-lib";

type groups = {
  id: string;
  name: string;
  description: string;
  group_id: string;
};

type UserDetailsResponse = {
  name: string;
  id: string;
  domain_name: string;
  domain_id: string;
  description: string;
  email: string;
  enabled: string,
  password_expires_at: string,
  lock_password: string;
  primary_project;
  groups: groups[];
};

export default function NotificationsDetails() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  type RootState = ReturnType<typeof store.getState>;

  const userDetails = useSelector(
    (state: RootState) => state.userDetailsReducer.items?.data
  );
  const userStatus = useSelector(
    (state: RootState) => state?.userDetailsReducer.status
  );
  const mainTabState = useSelector(
    (state: RootState) => state?.userDetailsReducer?.mainTab
  );

  const keystonePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.keystonePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'keystone');
  const permissionList = keystonePermissionList ? keystonePermissionList : userPermissionData;

  const isListGroupsforUser = permissionList?.allowed_rules?.includes("identity:list_groups_for_user");

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: "Description",
    },
    {
      id: "group_id",
      type: "text",
      disablePadding: true,
      label: "Group ID",
    },

  ];

  const [userDetail, setUserDetail] = useState<UserDetailsResponse>();
  const currentItem = location.state?.name || userDetails?.name;

  const [groupRows, setGroupRows] = useState([]);

  // Tabs
  const [mainTab, setMainTab] = useState(mainTabState);
  const [subTab, setSubTab] = useState(0);


  // Table State
  const [allTableData, setAllTableData] = useState([]);
  const [tableRows, setTableRows] = useState([])
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);


  useEffect(() => {
    if (id) {
      dispatch(fetchUserDetails({ user_id: id as string }));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (userStatus === "succeeded") {
      setUserDetail(userDetails);

      // Groups table
      if (userDetails?.groups?.length) {
        const groupList = userDetails?.groups.map((group: any) => ({
          id: group.group_id,
          name: group.name || "-",
          description: group.description || "-",
          group_id: group.group_id || "-"
        }));
        setGroupRows(groupList);
      }
    }
  }, [userStatus, userDetails]);

  const mainTabs = isListGroupsforUser ?  [
    "OVERVIEW",
    "GROUPS"
  ] : ["OVERVIEW",]

  const subTabConfig = [
    {
      label: "DETAILS",
      render: () => (
        <DetailTabPanel
          rows={[
            ["Name", userDetail?.name],
            ["ID", userDetail?.id],
            ["Domain Name", userDetail?.domain_name],
            ["Domain ID", userDetail?.domain_id],
            ["Description", userDetail?.description],
            ["Email", userDetail?.email],
            ["Enabled", userDetail?.enabled],
            ["Password Expires At", userDetail?.password_expires_at],
            ["Lock Password", userDetail?.lock_password],
            ["Primary Project", userDetail?.primary_project]
          ]}
          columns={8}
        />
      )
    }
  ];


  
  const doClickCellLink = (row, column) => {
    if (!column.isLink) return;
    navigate(`${column.link}/${row.uuid}`);
  };

  

  // ------------ Tab Panel Component ------------
  const TabPanel = ({ value, index, children }) => (
    <div hidden={value !== index} style={{ height: "100%" }}>
      {value === index && (
        <ECPBox sx={{ height: "100%", overflowY: "auto" }}>
          {children}
        </ECPBox>
      )}
    </div>
  );


  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  const handleMainChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setMainTab(newValue);
    setSubTab(0);
    dispatch(setSliceMainTab(newValue));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  return (
    <>
      <ECPBox sx={{
        marginLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        marginRight: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
      }}>
        <ECPGrid container columns={12}
          rowSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
          columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>

          <ECPGrid size={12}>
            <ECPGrid container size={12} columns={12} >
              <ECPGrid container size={10} columns={10}
                sx={{ justifyContent: "flex-start" }}>

                <ECPBreadcrumb
                  pathname={`/Identity & Access/users/${currentItem}`}
                  onNavigate={(path: any) => {
                        if (path === "/Identity & Access/users") {
                          navigate("/identity/users");
                          return;
                        }
                      
                        navigate(path);
                      }} />
              </ECPGrid>

              {/* divider */}
              <ECPGrid size={12} >
                <ECPDivider variant="fullWidth" />
              </ECPGrid>
            </ECPGrid>
          </ECPGrid>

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
                <ECPDynamicTabs
                  value={mainTab}
                  onChange={handleMainChange}
                  orientation="vertical" sx={{ height: "100%" }}
                >
                  {mainTabs.map((label, index) => (
                    <ECPDynamicTab key={index} label={label} {...primaryTabProps(index)} sx={{
                      justifyContent: "flex-start",
                      alignItems: "stretch",
                      marginBottom: "4px",
                      borderRadius: "4px 0 0 4px",
                      textTransform: "none",
                      textAlign: "left",
                    }} />
                  ))}
                </ECPDynamicTabs>
              </ECPGrid>
              <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: '100%' }}>
                <TabPanel value={mainTab} index={0}>

                  {/* {overviewDetails.length > 0 && ( */}
                  <ECPGrid container columns={10} sx={{
                    alignItems: "stretch", height: "100%", font: "poppins"
                  }}>

                    <ECPGrid size={2} sx={{
                      borderRight: 1, height: "100%",
                      borderColor: "divider", paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                    }}>
                      <ECPDynamicTabs value={subTab} onChange={handleSubChange} orientation="vertical"
                        sx={{
                          height: "100%",
                          alignItems: "space-around",
                        }}
                      >
                        {subTabConfig.map((tab: any, index) => (
                          <ECPDynamicTab key={index} label={tab.label}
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
                      </ECPDynamicTabs>

                    </ECPGrid>


                    <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                      {subTabConfig.map((tab: any, index) => (
                        <TabPanel value={subTab} index={index} key={index} >
                          {tab.render()}
                        </TabPanel>
                      ))}
                    </ECPGrid>

                  </ECPGrid>
                  {/* )} */}

                </TabPanel>
				{ isListGroupsforUser && 
                <TabPanel value={mainTab} index={1}>
                  <ECPBox sx={{ padding: 2 }}>                    
                    <ECPTable
                        columns={columns}
                        rows={groupRows || []}
                        doClickCellLink={doClickCellLink}
                        doPaginationAndSortingByAPI={() => { }}
                        pageNumber={pageNumber}
                        perPage={rowsPerPage}
                        totalItem={groupRows?.length}
                        pageSize={Utils?.constants?.pageSize}
                      />
                  </ECPBox>
                </TabPanel>
				}

              </ECPGrid>
            </ECPGrid>
          </ECPGrid>


        </ECPGrid>
      </ECPBox>
    </>
  );
}


