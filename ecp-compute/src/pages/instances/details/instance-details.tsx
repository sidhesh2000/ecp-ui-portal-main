import './instance-details.scss';
import { useParams } from "react-router-dom";
import { store } from 'ecp-store/store';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { incrementByAmount } from '../../../slices/counter-slice';
import { useEffect, useState } from 'react';
import { Utils } from "ecp-utils-lib";

const ComputeDetails = () => {
    const dispatch = useDispatch();
    const [rowDetails, handleRowDetails] = useState({});
    type RootState = ReturnType<typeof store.getState>;
    const value = useSelector((state: RootState) => state.computeReducer?.value);
    const rows = [
        { id: 1, lastName: 'Snow', firstName: 'Jon', age: 35 },
        { id: 2, lastName: 'Lannister', firstName: 'Cersei', age: 42 },
        { id: 3, lastName: 'Lannister', firstName: 'Jaime', age: 45 },
        { id: 4, lastName: 'Stark', firstName: 'Arya', age: 16 },
        { id: 5, lastName: 'Targaryen', firstName: 'Daenerys', age: null },
        { id: 6, lastName: 'Melisandre', firstName: null, age: 150 },
        { id: 7, lastName: 'Clifford', firstName: 'Ferrara', age: 44 },
        { id: 8, lastName: 'Frances', firstName: 'Rossini', age: 36 },
        { id: 9, lastName: 'Roxie', firstName: 'Harvey', age: 65 },
    ];

    const { id } = useParams();

    useEffect(() => {
        handleRowDetails(rows.find((row: any) => row.id === parseInt(id as string)) as any);
    }, []);

    return (
        <>
            <div>
                <div>
                    <b>{Utils.translate('compute.instanceDetails.name')}: </b> {`${(rowDetails as any)?.firstName} ${(rowDetails as any)?.lastName}`}
                </div>
                <div>
                    <b>{Utils.translate('common.age')}: </b> {`${(rowDetails as any)?.age}`}
                </div>
            </div>
            <div>Value {value}</div>
            <button onClick={() => dispatch(incrementByAmount(5))}>
                {Utils.translate('compute.instanceDetails.incrementBy5')}
            </button>
        </>

    )
}

export default ComputeDetails;