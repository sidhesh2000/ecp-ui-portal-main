import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import ServerGroupInstance from "../serverGroupInstance/server-group-instance";
import { Box, Tabs, Tab } from "@mui/material";
import { ECPBreadcrumb, ECPGrid, ECPDivider } from "ecp-design-system";
import "./server-group-details.scss"

const ServerGroupDetails = () => {
  const { id } = useParams<{ id: string }>()
  const groupId = id ?? "";
  const navigate = useNavigate();
  
  // Get server group list from store
  type RootState = ReturnType<typeof store.getState>;
  const serverGroupsList = useSelector((state: RootState) => state.computeServerGroupListReducer.items);
  
  // Get server group name from store
  const [currentItemName, setCurrentItemName] = useState<string | undefined>();
  
  // Find server group name in store by ID
  useEffect(() => {
    if (groupId && serverGroupsList) {
      const foundItem = serverGroupsList.find((item: any) => item.id === groupId);
      if (foundItem) {
        setCurrentItemName(foundItem.name);
      }
    }
  }, [groupId, serverGroupsList]);
  
  const [mainTab, setMainTab] = useState(0);

  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index && <Box className="index-padding">{children}</Box>}
      </div>
    );
  }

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
  };

  const mainTabs = [
    "SERVER GROUP MEMBERS"
  ];

  return (
    <>

      {/* //Breadcrumb- to be moved to app.tsx*/}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12} >
          <ECPGrid container size={10} columns={10}
            sx={{ justifyContent: "flex-start" }}>

            <ECPBreadcrumb
              pathname={`/compute/server-group/${currentItemName || groupId}`}
              onNavigate={(path: any) => navigate(path)} />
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
              <ServerGroupInstance groupId={groupId} />
            </TabPanel>
          </ECPGrid>

        </ECPGrid>

      </ECPGrid>

    </>
  );
};

export default ServerGroupDetails;
