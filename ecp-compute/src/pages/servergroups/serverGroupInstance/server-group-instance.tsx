
import { useEffect, useState } from 'react';
import { ECPTable, ECPGrid, ECPBackdrop } from "ecp-design-system";
import {
  Box,
} from "@mui/material";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { Utils } from "ecp-utils-lib";
// import {
//   resetServerGroupList
// } from "../../../slices/server-group-list-slice";
import { fetchServerGroupDetails,
  //  resetServerGroupDetails 
  } from '../../../slices/server-group-instance-slice'
import "./server-group-instance.scss"
import { useNavigate } from 'react-router-dom';
type Props = {
  groupId?: any;
}
const ServerGroupInstance = ({ groupId }: Props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  type RootState = ReturnType<typeof store.getState>;
  const interfaces = useSelector((state: RootState) => state.serverGroupDetailReducer?.items);
  const status = useSelector((state: RootState) => state?.serverGroupDetailReducer?.status);
  const [allTableData, setAllTableData] = useState([]);
  const [InterfacesData, SetInterfacesData] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);

  const columns: any[] = [
    {
      id: 'instance_name',
      type: 'text',
      disablePadding: true,
      label: "Instance Name",
      isLink: true,
      link: '/compute/instance/overview'
    },
    {
      id: 'instance_id',
      type: 'text',
      disablePadding: false,
      label: "Instance ID",
    },
  ];

  
  
  // useEffect(() => {
  //   console.log("tv b");
    
  //   return (
  //     () => {
  //       dispatch(resetServerGroupDetails());
  //       // dispatch(resetServerGroupList());
  //     }
  //   )
  // }, []);
  // useEffect(() => {
  //   console.log("tv a");
    
  //   if (!groupId) return; // do nothing if groupId undefined
  //   if (groupId && status === 'idle'){
  //     console.log("inside idel");
      
  //     dispatch(fetchServerGroupDetails(groupId));
  //   } 
  //   else if (status === 'succeeded') {
  //     const interfacesList = interfaces?.map((list: any) => {
  //       return {
  //         id: list?.instance_id,
  //         instance_id: list?.instance_id,
  //         instance_name: list?.instance_name,
  //       }
  //     });
  //     const start = (pageNumber - 1) * rowsPerPage;
  //     const end = start + rowsPerPage;
  //     setAllTableData(interfacesList)
  //     SetInterfacesData(interfacesList?.slice(start, end));
  //   }
  // }, [groupId, status]);
  useEffect(() => {
  if (!groupId) return;
  if(status === 'idle' && (!interfaces || interfaces.length === 0) ){
    dispatch(fetchServerGroupDetails(groupId));
  }
}, [groupId, status, interfaces?.length, dispatch]);


  useEffect(()=>{
    if (status === 'succeeded') {
      const interfacesList = interfaces?.map((list: any) => {
        return {
          id: list?.instance_id,
          instance_id: list?.instance_id,
          instance_name: list?.instance_name,
        }
      });
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(interfacesList)
      SetInterfacesData(interfacesList?.slice(start, end));
    }
  },[status, interfaces])

  console.log("InterfacesData>> ", InterfacesData, interfaces);
  
  useEffect(() => {
    // Slice data for current page
    if (!Array.isArray(allTableData) || allTableData.length === 0) return;
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    SetInterfacesData(allTableData?.slice(start, end));
  }, [allTableData, pageNumber, rowsPerPage]);

  const handleSortingAndPagination = (orderBy: string, order: string, pageNumber: number, rowsPerPage: string) => {
    console.log(orderBy, order)
    setRowsPerPage(rowsPerPage)
    setPageNumber(pageNumber)
  }
  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (columnInfo.id === "instance_name") {
      navigate(`${columnInfo.link}/${rowInfo.instance_id}`);
    }
  };

  const getComputeItem = (rowInfo: any) => {
    navigate(`/compute/instance/overview/${rowInfo?.instance_id}`)
  }

  return (
    <>
      <div className="ag-theme-alphine table-height" >
         <ECPGrid size={12}>
        <Box sx={{ p: 2 }}>
          <ECPBackdrop open={ status === 'loading'} />
          <ECPTable
            columns={columns}
            rows={InterfacesData}
            showCheckBox={false}
            showEditButton={true}
            showActionButton={false}
            showRowDeleteButton={false}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            actionType="edit"
            rowBtnLabel="EDIT"
            totalItem={InterfacesData?.length}
            pageSize={Utils?.constants?.pageSize}
            doClickCellLink={doClickCellLink}
            getComputeItem={getComputeItem}
          />
        </Box>
        </ECPGrid>
      </div>
    </>
  )
}

export default ServerGroupInstance;