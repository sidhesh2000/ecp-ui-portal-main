import { ECPBackdrop, ECPBox, ECPButton, ECPChip, ECPDialog, ECPDivider, ECPStack, ECPTypography } from "ecp-design-system";
import { useEffect, useState } from "react";
import { store } from 'ecp-store/store';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchNetworkDetails, fetchNetworkPortsList, fetchSubnetList, resetNetworkDetails, resetNetworkPortsList, resetSubnetList } from '../../../slices/network-topology-slice';
import { useNavigate } from "react-router-dom";


interface dialogModalProps {
  showDialogModal: boolean;
  selectedNodeType: string;
  selectedNetworkId?: string;
  routerNodeDetails?: any;
  handleCancel: () => void;
}

const RouterTopologyModal = (props: dialogModalProps) => {
  const {
    showDialogModal,
    selectedNodeType,
    selectedNetworkId,
    routerNodeDetails,
    handleCancel
  } = props;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [networkDetails, setNetworkDetails] = useState<any>();
  const [subnetList, setSubnetList] = useState<any>();
  const [networkPortList, setNetworkPortList] = useState<any>();

  const [isRouterModalOpen, setIsRouterModalOpen] = useState(false);
  const [isNetworkModalOpen, setIsNetworkModalOpen] = useState(false);

  type RootState = ReturnType<typeof store.getState>;

  const routerLinkedNetworkDetails = useSelector(
    (state: RootState) => state.networkTopologySliceReducer?.networkDetails?.data
  );
  const routerLinkedNetworkDetailsStatus = useSelector(
    (state: RootState) => state?.networkTopologySliceReducer?.networkDetailsApiStatus
  );

  const selectedNetworkSubnetList = useSelector(
    (state: RootState) => state.networkTopologySliceReducer?.subnetList?.data
  );
  const selectedNetworkSubnetListStatus = useSelector(
    (state: RootState) => state?.networkTopologySliceReducer?.subnetListApiStatus
  );

  const selectedNetworkPortList = useSelector(
    (state: RootState) => state.networkTopologySliceReducer?.networkPortsList?.data
  );
  const selectedNetworkPortListStatus = useSelector(
    (state: RootState) => state?.networkTopologySliceReducer?.networkPortsListApiStatus
  );

  const handleCancelModal = () => {
    handleCancel();
    setIsRouterModalOpen(false);
    setIsNetworkModalOpen(false);
    resetNetworkDetails();
    resetSubnetList();
    resetNetworkPortsList();
  };

  const viewRouteDetails = () => {
    navigate(`/network/router/details/${routerNodeDetails?.id}`, {
      state: { routerNodeDetails }
    });
  }

  const viewNetworkDetails = () => {
    navigate(`/network/networks/${selectedNetworkId}`, {
      state: { selectedNetworkId }
    });
  }

  const viewInterfaceDetails = (portId: any) => {
    navigate(`/network/networks/ports/details/${portId}`, {
      state: { portId }
    });
  }

  const showNetworkIPAddresses = () => {
    let ipListText = '';
    if (networkDetails.external_network == 'Yes') {
      ipListText = '| IP ADDRESS: ';
    } else {
      ipListText = 'IP ADDRESS: ';
    }
    subnetList.forEach((subnet: any) => {
      ipListText += subnet.network_address + ', ';
    });
    ipListText = ipListText.slice(0, -2); // Remove the trailing comma and space
    return ipListText
  };

  const dialogTitle = () => {
    return (
      <>
        {isRouterModalOpen && routerNodeDetails && (
          <ECPTypography style={{ height: '60px', alignContent: 'center', fontFamily: 'Poppins', fontWeight: 500, fontStyle: 'Medium', fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%', textTransform: 'capitalize', color: '#000000' }}>
            Router Details
          </ECPTypography>
        )}
        {isNetworkModalOpen && routerLinkedNetworkDetailsStatus === "succeeded" && (
          <>
            <ECPStack>
              <ECPStack direction="row" alignItems="center" justifyContent="flex-start" sx={{ height: '60px', alignContent: 'center' }} spacing={2}>
                <ECPTypography style={{ fontFamily: 'Poppins', fontWeight: 500, fontStyle: 'Medium', fontSize: '20px', lineHeight: '100%', letterSpacing: '0.15%', color: '#000000' }}>
                  {networkDetails.name}
                </ECPTypography>
                <ECPChip size="small" variant='outlined' sx={{ backgroundColor: networkDetails.status.toLowerCase() === 'active' ? '#069B53' : '#D81C35', color: 'white' }} label={networkDetails.status}></ECPChip>
              </ECPStack>
              <ECPStack direction="row" alignItems="center" justifyContent="space-between" sx={{ height: '30px' }}>
                <ECPStack direction="row" alignItems="center" justifyContent="flex-start">
                  {networkDetails.external_network == 'Yes' &&
                    <ECPTypography style={{ fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '13px', lineHeight: '18px', letterSpacing: '0.16px', textTransform: 'capitalize', color: '#000000' }}>
                      External Network
                    </ECPTypography>
                  }
                  {selectedNetworkSubnetListStatus === "succeeded" && subnetList && subnetList.length > 0 &&
                    <ECPTypography style={{ fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '13px', lineHeight: '18px', letterSpacing: '0.16px', textTransform: 'uppercase', color: '#000000' }}>
                      {showNetworkIPAddresses()}
                    </ECPTypography>
                  }
                </ECPStack>
                <ECPTypography onClick={viewNetworkDetails} style={{ fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '10px', lineHeight: '18px', letterSpacing: '1px', textTransform: 'uppercase', textDecoration: 'underline', textDecorationStyle: 'solid', color: '#0B6FE2', cursor: 'pointer' }}>
                  View Network Details
                </ECPTypography>
              </ECPStack>
            </ECPStack>
            <ECPDivider variant="fullWidth" />
          </>
        )}
      </>
    )
  };

  const dialogBody = () => {
    return (
      <>
        <ECPBackdrop open={routerLinkedNetworkDetailsStatus === 'loading' || selectedNetworkSubnetListStatus === 'loading' || selectedNetworkPortListStatus === 'loading' ? true : false} />

        {isRouterModalOpen && routerNodeDetails && (
          <ECPStack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
            <ECPStack>
              <ECPTypography style={{ fontFamily: 'Poppins', fontWeight: 500, fontStyle: 'Medium', fontSize: '14px', lineHeight: '100%', letterSpacing: '0.1%', color: '#0081A7' }}>
                {routerNodeDetails.name}
              </ECPTypography>
              <ECPTypography style={{ fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '10px', lineHeight: '18px', letterSpacing: '1px', textTransform: 'uppercase', color: '#000000' }}>
                {routerNodeDetails.id}
              </ECPTypography>
              <ECPTypography onClick={viewRouteDetails} style={{ fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '10px', lineHeight: '18px', letterSpacing: '1px', textTransform: 'uppercase', textDecoration: 'underline', textDecorationStyle: 'solid', color: '#0B6FE2', cursor: 'pointer' }}>
                View Router Details
              </ECPTypography>
            </ECPStack>
            <ECPChip size="small" variant='outlined' sx={{ backgroundColor: routerNodeDetails.status.toLowerCase() === 'active' ? '#069B53' : '#D81C35', color: 'white' }} label={routerNodeDetails.status}></ECPChip>
          </ECPStack>
        )}
        {isNetworkModalOpen && selectedNetworkPortListStatus === "succeeded" && networkPortList && networkPortList.length > 0 && (
          <ECPBox>
            <ECPStack>
              <ECPTypography style={{ height: '24px', fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '16px', lineHeight: '100%', letterSpacing: '0.15%', color: '#000000' }}>
                Interfaces
              </ECPTypography>
              {networkPortList.map((networkPort: any, index: number) => (
                <>
                  <ECPStack key={index} direction="column" alignItems="flex-start" justifyContent="space-between" sx={{ width: '100%', height: '64px', alignContent: 'center', padding: '8px 0px' }}>
                    <ECPStack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: '100%' }}>
                      <ECPTypography style={{ fontFamily: 'Poppins', fontWeight: 500, fontStyle: 'Medium', fontSize: '14px', lineHeight: '100%', letterSpacing: '0.1%', color: '#0081A7' }}>
                        {networkPort.name ? networkPort.name : networkPort.id}
                      </ECPTypography>
                      <ECPTypography onClick={() => viewInterfaceDetails(networkPort.id)} style={{ fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '10px', lineHeight: '18px', letterSpacing: '1px', textTransform: 'uppercase', textDecoration: 'underline', textDecorationStyle: 'solid', color: '#0B6FE2', cursor: 'pointer' }}>
                        View Interface Details
                      </ECPTypography>
                    </ECPStack>
                    <ECPTypography style={{ fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '10px', lineHeight: '18px', letterSpacing: '1px', color: '#000000' }}>
                      FIXED IPS: {networkPort.fixed_ips}
                    </ECPTypography>
                    <ECPTypography style={{ fontFamily: 'Poppins', fontWeight: 400, fontStyle: 'Regular', fontSize: '10px', lineHeight: '18px', letterSpacing: '1px', textTransform: 'uppercase', color: '#000000' }}>
                      STATUS: {networkPort.status}
                    </ECPTypography>
                  </ECPStack>
                  <ECPDivider variant="fullWidth" />
                </>
              ))}
            </ECPStack>
          </ECPBox>
        )}
      </>
    )
  };

  useEffect(() => { dispatch(resetNetworkDetails()), dispatch(resetSubnetList()), dispatch(resetNetworkPortsList()) }, []);

  useEffect(() => {
    if (showDialogModal) {
      if (selectedNodeType === 'network' && selectedNetworkId && selectedNetworkId?.length > 0) {
        if (routerLinkedNetworkDetailsStatus === "idle") dispatch(fetchNetworkDetails({ network_id: selectedNetworkId, refresh: true }));
        else if (routerLinkedNetworkDetailsStatus === "succeeded") { setNetworkDetails(routerLinkedNetworkDetails); }
        else if (routerLinkedNetworkDetailsStatus === 'failed') { setNetworkDetails(undefined); }

        if (selectedNetworkSubnetListStatus === "idle") dispatch(fetchSubnetList({ network_id: selectedNetworkId, refresh: true }));
        else if (selectedNetworkSubnetListStatus === "succeeded") setSubnetList(selectedNetworkSubnetList);
        else if (selectedNetworkSubnetListStatus === 'failed') { setSubnetList(undefined); }

        if (selectedNetworkPortListStatus === "idle") dispatch(fetchNetworkPortsList({ network_id: selectedNetworkId, refresh: true }));
        else if (selectedNetworkPortListStatus === "succeeded") setNetworkPortList(selectedNetworkPortList);
        else if (selectedNetworkPortListStatus === 'failed') { setNetworkPortList(undefined); }

        setIsNetworkModalOpen(routerLinkedNetworkDetailsStatus === "succeeded" && selectedNetworkSubnetListStatus === "succeeded" && selectedNetworkPortListStatus === "succeeded");
      } else if (selectedNodeType === 'router') {
        setIsRouterModalOpen(true);
      }
    } else {
      setIsNetworkModalOpen(false);
      setIsRouterModalOpen(false);
    }
  }, [showDialogModal, selectedNetworkId, selectedNodeType, routerLinkedNetworkDetailsStatus, selectedNetworkSubnetListStatus, selectedNetworkPortListStatus]);

  return (
    <ECPDialog
      open={isRouterModalOpen || isNetworkModalOpen}
      onClose={handleCancelModal}
      title={dialogTitle()}
      sx={{
        "& .MuiPaper-root": {
          width: isNetworkModalOpen ? "720px" : "444px",
          maxWidth: "90vw",
          borderRadius: "0px",
          pb: "6px",
        },
      }}
      body={dialogBody()}
      actions={
        <ECPBox
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            pt: 1,
            pr: 1,
          }}
        >
          <ECPButton
            label="Cancel"
            size="small"
            //color="primary"
            variant="outlined"
            onClick={handleCancelModal}
            sx={{
              width:"auto",
              // px: 2.5,
              // borderColor: "#00356080 !important",
              // color: "#003560",
            }}
          />
        </ECPBox>
      }
    />
  );
};
export default RouterTopologyModal;
