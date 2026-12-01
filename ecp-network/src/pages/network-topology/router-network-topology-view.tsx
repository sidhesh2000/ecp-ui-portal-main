import { ECPBackdrop, ECPBox, ECPGrid, EcpNetworkTopologyView, ECPPageHeader } from 'ecp-design-system';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { store } from 'ecp-store/store';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchInterfacesByRouterId, resetRouterInterfacesList } from '../../slices/network-topology-slice';
import RouterTopologyModal from './dialog-modals/router-network-topology-dialog';

const RouterNetworkTopologyView = React.memo(() => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { routerId } = useParams<{ routerId: any }>()
    const [routerName, setRouterName] = useState<string>('router');

    const [routerNodeDetails, setRouterNodeDetails] = useState<any>();
    const [linkedNetworkNodeList, setLinkedNetworkNodeList] = useState<any[]>([]);

    const [selectedNetworkId, setSelectedNetworkId] = useState<string>("");
    const [showDialogModal, setShowDialogModal] = useState(false);
    const [selectedNodeType, setSelectedNodeType] = useState<string>('');

    const handleModalClose = () => {
        setShowDialogModal(false);
        setSelectedNodeType('');
        setSelectedNetworkId('');
    }

    const routerLinkedNetworkList = useSelector(
        (state: RootState) => state.networkTopologySliceReducer?.routerInterfaces?.data
    );
    const routerLinkedNetworkListStatus = useSelector(
        (state: RootState) => state?.networkTopologySliceReducer?.routerInterfacesApiStatus
    );

    type RootState = ReturnType<typeof store.getState>;

    const [breadcrumbList, setBreadcrumbList] = useState<any[]>([{ name: 'Network', path: 'network' }, { name: 'Network Topology', path: 'network-topology' }]);

    const onNetworkNodeClick = (nodeType: string, node: any) => {
        setSelectedNodeType(nodeType);
        setSelectedNetworkId(nodeType === 'network' ? node.data?.network_id: '');
        setShowDialogModal(true);
    }

    useEffect(() => { dispatch(resetRouterInterfacesList())}, []);

    useEffect(() => {
        if (routerLinkedNetworkListStatus === "idle") dispatch(fetchInterfacesByRouterId({ router_id: routerId, refresh: true }));
        else if (routerLinkedNetworkListStatus === "succeeded") {
            setRouterName(routerLinkedNetworkList.router.name);
            setRouterNodeDetails(routerLinkedNetworkList.router)
            setLinkedNetworkNodeList(routerLinkedNetworkList.interfaces || []);
            setBreadcrumbList([{ name: 'Network', path: 'network' }, { name: 'Network Topology', path: 'network-topology' }, { name: routerLinkedNetworkList.router.name, path: routerId }]);
        } else if (routerLinkedNetworkListStatus === 'failed') {
            // dispatch(resetRouterInterfacesList());
        }
    }, [routerId, routerLinkedNetworkListStatus]);

    return (
        <>
            <ECPGrid container size={12} rowSpacing='24px' columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>
                <ECPBackdrop open={routerLinkedNetworkListStatus === 'loading' ? true : false} />
                {routerNodeDetails && <>
                    <ECPPageHeader
                        breadcrumbList={breadcrumbList}
                        pageHeadingName={routerName}
                        onNavigate={(path: string) => navigate(path)}
                    />

                    <ECPGrid size={12} sx={{ height: 'auto', marginBottom: '32px' }}>
                        <ECPBox sx={{ width: '100%', height: "calc(100vh - 253px)", border: '1px solid #8C8C8C', borderRadius: '4px' }}>
                            <EcpNetworkTopologyView
                                routerNodeDetails={routerNodeDetails}
                                nodeDataList={linkedNetworkNodeList}
                                onNetworkNodeClick={onNetworkNodeClick}
                            ></EcpNetworkTopologyView>
                        </ECPBox>
                    </ECPGrid>
                </>
                }
            </ECPGrid>
            <RouterTopologyModal selectedNetworkId={selectedNetworkId} routerNodeDetails={routerNodeDetails} showDialogModal={showDialogModal} selectedNodeType={selectedNodeType} handleCancel={handleModalClose}></RouterTopologyModal>
        </>
    )
})

export default RouterNetworkTopologyView;