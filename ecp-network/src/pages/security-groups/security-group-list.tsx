

//import {Box} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from 'react';
//import './volume-snapshots.scss';
import { store } from 'ecp-store/store';
import { ECPBreadcrumb, ECPTable, ECPTableSearch, ECPGrid, ECPBackdrop, ECPDivider, ECPAlert } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchSecurityGroupsList, 
  // resetSecurityGroupList 
} from "../../slices/security-groups-list";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";

export default function SecurityGroups() {

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const securityGroupListData = useSelector((state: RootState) =>
    state.networkSecurityGroupReducer.items?.data);

  const securityGroupStatus = useSelector(
    (state: RootState) => state?.networkSecurityGroupReducer.status
  );
  const securityGroupError = useSelector((state: RootState) => state.networkSecurityGroupReducer.error);

  const [tableRows, setTableRows] = useState<any[]>([]);
  //Sorting and Pagination
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState([]);


  type RootState = ReturnType<typeof store.getState>;

  	  //permission-checklist
	  const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
	  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
	  const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;
	  	
	  const isSecurityGroupList = permissionList?.allowed_rules?.includes("get_security_group");

  const columns: any[] = [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('network.securityGroupsListData.securityGroupName'),
      isLink: false,
    },
    {
      id: 'security_group_id',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('network.securityGroupsListData.securityGroupId'),
    },
    {
      id: 'description',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('network.securityGroupsListData.securityGroupDesc'),
    },
    {
      label: 'Action',
      id: 'action',
      type: 'action',
      disablePadding: false,
      actions: []
    }
  ];

  const requestParam = {
    page: 1,
    per_page: 25,
    refresh: true
  }

  //Fetch volumeSnap list
  useEffect(() => {
    if (securityGroupStatus === "idle" && isSecurityGroupList) {
      dispatch(fetchSecurityGroupsList(requestParam));
    } else if (securityGroupStatus === "succeeded" && securityGroupListData) {
      const formattedRows = securityGroupListData?.map((item: any) => ({
        id: item?.security_group_id,
        security_group_id: item?.security_group_id,
        name: item?.name,
        description: item?.description,
      }));

      //setTableRows(formattedRows);
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(formattedRows)
      setTableRows(formattedRows?.slice(start, end));
    }else if (securityGroupStatus === "failed") {
      const errMsg = typeof securityGroupError === 'string'
        ? securityGroupError
        : securityGroupError?.details || securityGroupError?.message || securityGroupError?.error ||
        (typeof securityGroupError?.data === 'string' ? securityGroupError.data : 'Something went wrong');
      showAlert(errMsg, "error");
      // dispatch(resetSecurityGroupList());
    }
  }, [securityGroupStatus, securityGroupListData, dispatch])


  //Pagination
  useEffect(() => {
    // Slice data for current page
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setTableRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  //Column click
  const getComputeItem = (rowInfo: any) => {
    console.log("ComputeItemDetails", rowInfo)
    // navigate(`/snapshots/details/${rowInfo?.id}`)
    // navigate(`${columnInfo.link}/${rowInfo?.id}`)
  }

  const doRowAction = (rowInfo: any, _actionId: any) => {
    navigate(`/network/security-groups/${rowInfo.id}/rules/${encodeURIComponent(rowInfo.name)}`);
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (!columnInfo.isLink || !columnInfo.link) return;
    let finalPath = columnInfo.link;

    // Default fallback
    navigate(`${finalPath}/${rowInfo?.id}`);
  };

type AlertType = 'success' | 'error' | 'info' | 'warning' | null;
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: null,
  });

      const showAlert = useCallback(
    (message: string | any, type: AlertType) => {
      // Ensure message is always a string
      const safeMessage = typeof message === 'string' ? message :
        message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      setAlert({ message: safeMessage, type });

      // Reset instance action state after showing alert
      // dispatch(resetInstanceAction());
    },
    [dispatch] // Add dispatch to dependency array
  );

  

  //reset
  // useEffect(() => {
  //   return (
  //     () => {
  //       dispatch(resetSecurityGroupList());
  //     }
  //   )
  // }, []);


  //Refresh
  const doRefresh = () => {
    // showAlert("", null);
    dispatch(fetchSecurityGroupsList(requestParam));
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

  

  // if (securityGroupStatus === 'failed') return <div>Error: {securityGroupError}</div>;

  return (

    <>
      {/* Header */}
      <ECPGrid size={12}>
        <div style={{ backgroundColor: "white" }}>
          <ECPBreadcrumb
            pathname='/network/security Groups'
            onNavigate={(path: any) => navigate(path)} />
        </div>
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {alert?.message && (
        <ECPGrid size={5} >
          <ECPAlert severity={alert.type || "info"} message={alert.message} />
        </ECPGrid>
      )}
      {/* Filters & Table */}

      <ECPGrid size={12}>

        <ECPTableSearch
          columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
          data={tableRows}
          label='Columns'
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPBackdrop open={securityGroupStatus === 'loading'} />
        <ECPTable
          columns={columns}
          rows={tableRows}
          showRefreshButton={true}
          showActionButton={true}
          showDeleteButton={false}
          deleteButtonLabel=""
          showCheckBox={false}
          doRefresh={()=>{
            showAlert("", null);
            doRefresh();
          }}
          doRowAction={doRowAction}
          getRowData={getComputeItem}
          doClickCellLink={doClickCellLink}
          actionType="view"
          rowBtnLabel="VIEW RULES"
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={filteredData?.length > 0 ? filteredData?.length : securityGroupListData?.length}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>
    </>
  );
}
