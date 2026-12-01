// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from 'ecp-store/store';
import { ECPTable, ECPTableSearch, ECPBackdrop, ECPBreadcrumb, ECPGrid, ECPDivider, ECPAlert } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchLoadBalancersList } from '../../../slices/load-balancers-list-slice';
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import { resetDetailsTab } from '../../../slices/load-balancers-list-slice';
import { resetPoolsList } from '../../../slices/pools-list-slice';
import { resetListenersList } from '../../../slices/listeners-list-slice';

const LoadBalancersList = React.memo(() => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [rows, updateRows] = useState([]);

  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data

  type RootState = ReturnType<typeof store.getState>;
  const loadBalancersList = useSelector((state: RootState) => state.loadBalancersListReducer.items);
  const status = useSelector((state: RootState) => state.loadBalancersListReducer.status);
  const error = useSelector((state: RootState) => state.loadBalancersListReducer.error);


  const columns: any[] = [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: 'Name',
      isLink: true,
      link: '/network/load-balancers'
    },
    {
      id: 'ip_address',
      type: 'text',
      disablePadding: false,
      label: 'IP Address',
    },
    {
      id: 'availability_zone',
      type: 'text',
      disablePadding: false,
      label: 'Available Zone',
      isLink: false,
    },
    {
      id: 'operating_status',
      type: 'text',
      disablePadding: false,
      label: 'Operating Status',
      isLink: false,
    },
    {
      id: 'provisioning_status',
      type: 'text',
      disablePadding: false,
      label: 'Provisioning Status',
      isLink: false,
    },
    {
      id: 'admin_state_up',
      type: 'text',
      disablePadding: false,
      label: 'Admin State Up',
      isLink: false,
    }

  ];

  useEffect(()=>{
    dispatch(resetDetailsTab());
    dispatch(resetPoolsList())
    dispatch(resetListenersList())
  },[]);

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

  

  const requestParam = {
    refresh: true
  }


  useEffect(() => {

    if (status === "idle") {
      dispatch(fetchLoadBalancersList(requestParam));
    } else if (status === "succeeded") {
      const formattedRows = loadBalancersList?.data?.map((item: any) => ({
        id: item?.id,
        name: item?.name,
        ip_address: item?.ip_address,
        availability_zone: item?.availability_zone,
        operating_status: item?.operating_status,
        provisioning_status: item?.provisioning_status,
        admin_state_up: item?.admin_state_up ? "Yes" : "No",
        created_at: item?.created_at,
        updated_at: item?.updated_at,
        description: item?.description == "" ? "None" : item?.description,
        network_id: item?.network_id,
        subnet_id: item?.subnet_id,
        port_id: item?.port_id,
        flavor_id: item?.flavor_id,
        provider: item?.provider,
        floating_ip: item?.floating_ip,
        project_id: item?.project_id
      }));

      const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
      const end = Number(start) + Number(rowsPerPage)

      setAllTableData(formattedRows)
      updateRows(formattedRows?.slice(start, end));
    }else if (status === "failed") {
      const errMsg = typeof error === 'string'
        ? error
        : error?.details || error?.message || error?.error ||
        (typeof error?.data === 'string' ? error.data : 'Something went wrong');       
      showAlert(errMsg, "error");
      // dispatch(resetLoadBalancersList());
    }
  }, [dispatch, status, loadBalancersList])

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
    const end = start + rowsPerPage;
    updateRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`/network/load-balancers/details/${rowInfo.id}`, { state: { rowInfo } });

  }
  //Sorting and Pagination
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
      updateRows(paginated);
      return setAllTableData(sorted);
    }
  };

  //Client search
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
    updateRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  /*useEffect(() => {
    return (
      () => {
        dispatch(resetLoadBalancersList());
      }
    )
  }, []); */

  // if (status === 'failed') return <div>Error: {error}</div>;

  const doRefresh = () => {
    // showAlert("", null);
    dispatch(fetchLoadBalancersList(requestParam));
  }

  return (
    <>
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname='/network/load-balancers'
          onNavigate={(path: any) => navigate(path)} />
        <ECPDivider variant="fullWidth" />
        {/* </div> */}
      </ECPGrid>
      {alert?.message && (
              <ECPGrid size={5} >
                <ECPAlert severity={alert.type || "info"} message={alert.message} />
              </ECPGrid>
            )}
      <ECPGrid size={12}>
        <ECPTableSearch
          columns={columns.filter(col =>
            col.id !== 'action' &&
            col.id !== 'select' &&
            col.type !== 'action'
          )}
          data={rows}
          label='Columns'
          allowEmpty={false}
          onFilter={(data) => getSearchDetail(data)}
          isAPISearch={true}
        />
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPBackdrop open={status === 'loading' ? true : false} />
        <ECPTable
          columns={columns}
          rows={rows}
          showRefreshButton={true}
          doRefresh={()=>{
            showAlert("", null);
            doRefresh();
          }}
          doClickCellLink={doClickCellLink}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={loadBalancersList?.meta?.total}
          pageSize={Utils?.constants?.pageSize}

        />
      </ECPGrid>

    </>
  )
})

export default LoadBalancersList;

