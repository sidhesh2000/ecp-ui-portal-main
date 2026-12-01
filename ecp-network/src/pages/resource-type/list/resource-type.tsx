

import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from 'react';
import { store } from 'ecp-store/store';
import { ECPBreadcrumb, ECPTable,  ECPTableSearch, ECPGrid ,ECPBackdrop,ECPDivider, ECPAlert} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchResourceTypeList } from "../../../slices/resource-type-list";
import { Utils ,sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import { resetResourceTypeDetail } from "../../../slices/resource-type-details";
import type { AlertType } from "../../floating-ips/type/floating-ip-types";

export default function ResourceTypes() {
  
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const resourceTypeListData = useSelector((state: RootState) => 
      state.orchestrationResourceTypeListReducer.items?.data);

      const resourceTypeListStatus = useSelector(
    (state: RootState) => state?.orchestrationResourceTypeListReducer.status
  );
  const resourceTypeListError = useSelector((state: RootState) => state.orchestrationResourceTypeListReducer.error);
  
  const [tableRows, setTableRows] =useState<any[]>([]);
  //Sorting and Pagination
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState([]);
  const [alert, setAlert] = useState<{ message: string; type: any }>({
      message: "",
      type: null,
    }); 


  type RootState = ReturnType<typeof store.getState>;

        const heatPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.heatPermissionList);
        const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='heat');
        const permissionList= heatPermissionList ? heatPermissionList : userPermissionData;
    
        const IsList=permissionList?.allowed_rules?.includes("stacks:list_resource_types");
        const isDetailLink=permissionList?.allowed_rules.includes("stacks:list_resource_types"); 

 const columns: any[] = [
        {
            id: 'type',
            type: 'text',
            disablePadding: true,
            label: Utils.translate('orchestration.resourceTypeListData.resourceType'),
            isLink: isDetailLink,
            link: '/orchestration/resource-type/details',
        },
        
    ];

    const showAlert = useCallback(
    (message: string | any, type: AlertType) => {
      // Ensure message is always a string
      const safeMessage = typeof message === 'string' ? message :
        message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      setAlert({ message: safeMessage, type });
    },
    [dispatch] // Add dispatch to dependency array
  );



   useEffect(()=>{
    dispatch(resetResourceTypeDetail());
   },[]) 
    
const requestParam = {
        page: 1,
        refresh:true
    }

        //Fetch resource list
        useEffect(() =>{
            if(resourceTypeListStatus ==="idle" && IsList){
                dispatch(fetchResourceTypeList(requestParam));
            } else if (resourceTypeListStatus === "succeeded" &&  resourceTypeListData && IsList){
                const formattedRows = resourceTypeListData?.map((item: any) => ({
                    id:item?.type,
                    type: item?.type ,
                }));
                
                //setTableRows(formattedRows);
                 const start = (pageNumber - 1) * rowsPerPage;
                const end = start + rowsPerPage;
                setAllTableData(formattedRows)
                setTableRows(formattedRows?.slice(start, end));
            }else if (resourceTypeListStatus === "failed") {
      const errMsg = typeof resourceTypeListError === 'string'
        ? resourceTypeListError
        : resourceTypeListError?.details || resourceTypeListError?.message || resourceTypeListError?.error ||
        (typeof resourceTypeListError?.data === 'string' ? resourceTypeListError.data : 'Something went wrong');
      showAlert(errMsg, "error");
    }
        },[resourceTypeListStatus,resourceTypeListData,dispatch])

        //Pagination
          useEffect(() => {
          // Slice data for current page
          const start = (pageNumber - 1) * rowsPerPage;
          const end = start + rowsPerPage;
          setTableRows(allTableData?.slice(start, end));
        }, [pageNumber, rowsPerPage]); 


    const doClickCellLink = (rowInfo: any, columnInfo: any) => {
        if (!columnInfo.isLink || !columnInfo.link) return;
        let finalPath = columnInfo.link;
        console.log("rowInfor",rowInfo)

        // Default fallback
        navigate(`${finalPath}/${rowInfo?.id}`);
        };
          

      // if (resourceTypeListStatus === 'failed') return <div>Error: {resourceTypeListError}</div>;
      
      //Refresh
        const doRefresh = () => {
                // showAlert("", null);
                dispatch(fetchResourceTypeList(requestParam));
            }
        

           //===pagination page Change===//
      const handleSortingAndPagination = (
            orderBy: string,
            order: string,
            pageNumber: number,
            rowsPerPage: string
          ) => {
            setRowsPerPage(Number(rowsPerPage));
            setPageNumber(Number(pageNumber));
            if (orderBy || activeFilters.length > 0) {
              const sorted = sortTableData(allTableData, order, orderBy);
              const start = (pageNumber - 1) * Number(rowsPerPage);
              const end = start + Number(rowsPerPage);
              const paginated = sorted.slice(start, end);
              setTableRows(paginated);
              return setAllTableData(sorted);
            }
  };

  const getSearchDetail = (data: any) => {
      if (!data || data.length === 0) {
        // Clear all filters
        setActiveFilters([]);
        setPageNumber(1);
        return;
      }
      // Convert search data to filter format
      const newFilters = data.map((item: any) => ({
        id: Date.now() + Math.random(), // Unique ID
        column: item.column,
        value: item.value
      }));
      // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
      setActiveFilters(newFilters);
      setPageNumber(1);
  }

    useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    // setPageNumber(pageNumber);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    setTableRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

      

  return (
   
    <>
      {/* Header */}
         <ECPGrid size={12}>
       <div style={{ backgroundColor: "white" }}>
        <ECPBreadcrumb
          pathname='/orchestration/Resource Types'
          onNavigate={(path: any) => navigate(path)} />
      </div>
      <ECPDivider variant="fullWidth" />
      </ECPGrid>
      {alert.message && (
        <ECPGrid size={5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            
          />
        </ECPGrid>
      )}

        {/* Filters & Table */}

        <ECPGrid size={12}>
         { IsList && <div>
        <ECPTableSearch
          columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
          data={tableRows}
          label='Columns'
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
        </div>
}
      </ECPGrid>

       <ECPGrid size={12}>
          <ECPBackdrop open={resourceTypeListStatus === 'loading'} />
          { IsList &&
          <ECPTable
            columns={columns}
            rows={tableRows}
            showRefreshButton={true}
            showActionButton={false}
            showDeleteButton={false}
            showCheckBox={false}
            doRefresh={()=>{
              showAlert("", null);
              doRefresh();
            }}
            doClickCellLink={doClickCellLink}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={filteredData?.length > 0 ? filteredData?.length :resourceTypeListData?.length}
            pageSize={Utils?.constants?.pageSize}
          />
}
        </ECPGrid>
        </>
  );
}
