

import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from 'react';
import { store } from 'ecp-store/store';
import { ECPBreadcrumb, ECPTable, ECPTableSearch, ECPGrid, ECPBackdrop, ECPDivider, ECPAlert } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchTemplateVersionList } from "../../../slices/template-version-list-slice";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import type { AlertType } from "../../floating-ips/type/floating-ip-types";

export default function TemplateVersion() {

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const templateVersionListData = useSelector((state: RootState) =>
    state.networkOrchTemplateVersionReducer.items?.data);

  const templateVersionListStatus = useSelector(
    (state: RootState) => state?.networkOrchTemplateVersionReducer.status
  );
  const templateVersionListError = useSelector((state: RootState) => state.networkOrchTemplateVersionReducer.error);

  const [tableRows, setTableRows] = useState<any[]>([]);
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
	
		const isTemplateList=permissionList?.allowed_rules?.includes("stacks:template");

  const columns: any[] = [
    {
      id: 'version',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('orchestration.templateVersionListData.version'),
      isLink: true,
      link: '/orchestration/template-version/details',
    },
    {
      id: 'type',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('orchestration.templateVersionListData.type'),
      isLink: false,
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


  const requestParam = {
    page: 1,
    refresh: true
  }

  //Fetch Temp version list
  useEffect(() => {
    if (templateVersionListStatus === "idle" && isTemplateList) {
      dispatch(fetchTemplateVersionList(requestParam));
    } else if (templateVersionListStatus === "succeeded" && templateVersionListData) {
      const formattedRows = templateVersionListData?.map((item: any) => ({
        id: item?.version,
        version: item?.version,
        type: item?.type,
      }));

      //setTableRows(formattedRows);
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(formattedRows)
      setTableRows(formattedRows?.slice(start, end));
    }else if (templateVersionListStatus === "failed") {
      const errMsg = typeof templateVersionListError === 'string'
        ? templateVersionListError
        : templateVersionListError?.details || templateVersionListError?.message || templateVersionListError?.error ||
        (typeof templateVersionListError?.data === 'string' ? templateVersionListError.data : 'Something went wrong');
      showAlert(errMsg, "error");
  }
  }, [templateVersionListStatus, templateVersionListData, dispatch])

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

    // Default fallback
    navigate(`${finalPath}/${rowInfo?.id}`);
  };


  // if (templateVersionListStatus === 'failed') return <div>Error: {templateVersionListError}</div>;

  //Refresh
  const doRefresh = () => {
    // showAlert("", null); 
    dispatch(fetchTemplateVersionList(requestParam));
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
            pathname='/orchestration/Template Version'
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
        <div>
          <ECPTableSearch
            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
            data={tableRows}
            label='Columns'
            allowEmpty={false}
            onFilter={getSearchDetail}
          />
        </div>
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPBackdrop open={templateVersionListStatus === 'loading'} />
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
          totalItem={filteredData?.length > 0 ? filteredData?.length : templateVersionListData?.length}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>
    </>
  );
}
