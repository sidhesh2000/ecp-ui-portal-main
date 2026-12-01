import { useState } from "react";
import { store } from 'ecp-store/store';
import { setTabItems } from "../../../slices/app-tab-controller-slice";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { Utils } from "ecp-utils-lib";

const ComputeCreate = () => {
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;
    const tabControllerState = useSelector((state: RootState) => state.computeAppTabControllerReducer);
    const tabState = useSelector((state: RootState) => state.tabInfoReducer);
    const [tabStateInfo, handleTabStateInfo] = useState(tabState.data);
    
    const handerCreateComputeInfo = (field: string, value: any) => {
        const tempNewComputeInfo: any = {...tabStateInfo};
        tempNewComputeInfo[field] = value;
        handleTabStateInfo({...tempNewComputeInfo});
        dispatch(setTabItems({url: tabControllerState.url, item: tempNewComputeInfo, isStateChange: true}))
    }

    return (
        <> 
            {Utils.translate('compute.instanceCreate.createCompute')}
            <div>
                <div>
                    <strong>{Utils.translate('compute.instanceCreate.firstName')}</strong>
                    <input value={(tabStateInfo as any)?.firstName} onChange={(event) => handerCreateComputeInfo('firstName', event.target.value)}/>
                </div>
                <div>
                    <strong>{Utils.translate('compute.instanceCreate.lastName')}</strong>
                    <input value={(tabStateInfo as any)?.lastName} onChange={(event) => handerCreateComputeInfo('lastName', event.target.value)}/>
                </div>
                <div>
                    <strong>{Utils.translate('common.age')}</strong>
                    <input value={(tabStateInfo as any)?.age} onChange={(event) => handerCreateComputeInfo('age', event.target.value)}/>
                </div>
                <button onClick={() => console.log(tabStateInfo)}>{Utils.translate('compute.instanceCreate.submit')}</button>
            </div>
        </>
    )
}

export default ComputeCreate;