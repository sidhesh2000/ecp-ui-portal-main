
import { useEffect, useState } from 'react';
import { ECPTable ,ECPGrid, ECPBackdrop} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { fetchActionLogList } from '../../../slices/action-log-slice';
import { Utils ,sortTableData } from "ecp-utils-lib";
import './action-log.scss';

type Props = {
  instanceId: string
}
const ActionLog = ({ instanceId }: Props) => {
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;
  const storeData = useSelector((state: RootState) => state);
  const authData = storeData?.loginReducer?.items;
  const actionLog = useSelector((state: RootState) => state.computeActionLogReducer.items?.data);
  const status = useSelector((state: RootState) => state?.computeActionLogReducer.status);

  //permission-checklist
      const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
      const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='nova');
      const permissionList= computePermissionList ? computePermissionList : userPermissionData;
  
      const isActionLogList=permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-instance-actions:list");

  const [allTableData, setAllTableData] = useState<any>([]);
  const [actionLogData, setActionLogData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);  

  const columns: any[] = [
    {
      id: 'request_id',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('compute.actionLog.requestedId'),

    },
    {
      id: 'action',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('compute.actionLog.action'),
    },
    {
      id: 'start_time',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('compute.actionLog.startTime'),
    },
    {
      id: 'user_id',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('compute.actionLog.user'),

    },
    {
      id: 'message',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('compute.actionLog.message'),
    }
  ];
  

  useEffect(() => {
    if (status === 'idle' && isActionLogList) dispatch(fetchActionLogList({ instanceId }));
    else if (status === 'succeeded') {
      const actionLogList = actionLog?.map((list: any, idx: any) => {
        return {
          id: idx,
          request_id: list?.request_id,
          action: list?.action,
          start_time: list?.start_time,
          message: list?.message,
          user_id: authData?.user_id === list?.user_id ? authData?.username : list?.user_id,
        }
      });
       setAllTableData(actionLogList);
    // Set initial page data
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setActionLogData(actionLogList.slice(start, end));
    }
  }, [instanceId, status, actionLog]); // Depend on instanceId, status, and actionLog

    // Handle page number change
    useEffect(() => {
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setActionLogData(allTableData.slice(start, end));
    }, [pageNumber, rowsPerPage, allTableData]);


  const handleSortingAndPagination = (
      orderBy: string,
      order: string,
      pageNumber: number,
      rowsPerPage: string
    ) => {
      setRowsPerPage(Number(rowsPerPage));
      setPageNumber(Number(pageNumber));
      if (orderBy ) {
        const sorted = sortTableData(allTableData, order, orderBy);
        const start = (pageNumber - 1) * Number(rowsPerPage);
        const end = start + Number(rowsPerPage);
        const paginated = sorted.slice(start, end);
        setActionLogData(paginated);
        return setAllTableData(sorted);
      }
    };


  return (
    <>
      <div className="page-theme-alphine" style={{paddingLeft:"16px"}} >
        <ECPBackdrop open={status === 'loading'}
              />
        <ECPGrid size={12}>
          {isActionLogList && 
          <ECPTable
            columns={columns}
            rows={actionLogData}
            showCheckBox={false}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={actionLog?.length}
            pageSize={Utils?.constants?.pageSize}
          />
          }
        </ECPGrid>
      </div>
    </>
  )

}

export default ActionLog;