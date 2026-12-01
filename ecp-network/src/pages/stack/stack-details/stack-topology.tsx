import { ECPBox, EcpTopologyView } from "ecp-design-system";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchStackResourceList } from "../../../slices/stack-resource-list-slice";
import type { TopologyDetails } from "ecp-design-system/dist/components/react-flow/ecp-topology-view";

type Props = {
    stackId: string;
};

const StackTopology = ({ stackId }: Props) => {
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;
    const stackTopologyData = useSelector(
        (state: RootState) => state.stackResourceListReducer?.items?.data
    );
    const stackTopologyStatus = useSelector(
        (state: RootState) => state?.stackResourceListReducer?.status
    );

    const stackTopologyDetails = useSelector(
        (state: RootState) => state.stackDetailsReducer?.items?.data?.core
    );
    const stackTopologyDetailsStatus = useSelector(
        (state: RootState) => state?.stackDetailsReducer?.status
    );

    const [topologyNodeList, setTopologyNodeList] = useState<any[]>([]);
    const [stackTopologyDataDetails, setStackTopologyDataDetails] = useState<TopologyDetails>();

    useEffect(() => {
        if (stackTopologyDetailsStatus === "idle") dispatch(fetchStackResourceList({ stackId }));
        else if (stackTopologyDetailsStatus === "succeeded") {
            setStackTopologyDataDetails({
                name: stackTopologyDetails?.name || "Unknown Stack",
                status: stackTopologyDetails?.status || "UNKNOWN",
                icon: "stack",
                statusReason: stackTopologyDetails?.status_reason || "No status reason available.",
            })
        }
    }, []);

    useEffect(() => {
        if (stackTopologyStatus === "idle") dispatch(fetchStackResourceList({ stackId }));
        else if (stackTopologyStatus === "succeeded") {
            const topologyNodeList: any[] = stackTopologyData?.map((list: any) => {
                return {
                    name: list.stack_resource,
                    nodeType: list.stack_resource_type,
                    nodeStatus: list.status,
                    targetNodes: list.required_by,
                    statusReason: list.status_reason,
                };
            });
            setTopologyNodeList(topologyNodeList);
        }
    }, [stackId, stackTopologyStatus, stackTopologyData, dispatch]);

    return (
        <>
            {stackTopologyDataDetails &&
            <ECPBox sx={{ padding:'24px 0px'}}>
                <ECPBox sx={{height: "calc(100vh - 253px)", border: '1px solid #8C8C8C', borderRadius: '4px' }}>
                    <EcpTopologyView nodeDataList={topologyNodeList} topologyDetails={stackTopologyDataDetails} />
                </ECPBox>
            </ECPBox>
            }
        </>

    );
};

export default StackTopology;