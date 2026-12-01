// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { useEffect, useState } from "react";
import {
  ECPBackdrop,
  ECPBox,
  ECPGrid,
  ECPTable,
  ECPTableSearch,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  Utils,
  sortTableData,
  applyClientSideFilters,
  applyPagination,
} from "ecp-utils-lib";
import {
  fetchPoolsList,
  // resetPoolsList,
} from "../../../slices/pools-list-slice";
import { useNavigate, useParams } from "react-router-dom";
type Props = {
  loadbalancersId: any;
};

type TableDataType = {
  name: string;
  protocol: string;
  algorithm: string;
  listeners: string;
  operating_status: string;
  provisioning_status: string;
  admin_state_up: string;
  id: string;
  description: string;
  project_id: string;
  created_at: string;
  updated_at: string;
  session_persistence: string;
  health_monitor_id: string;
};

const LoadbalancersPools = ({ loadbalancersId }: Props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  type RootState = ReturnType<typeof store.getState>;
  const poolsList = useSelector(
    (state: RootState) => state.networkLoadbalancersPoolsListReducer.items?.data
  );
  const status = useSelector(
    (state: RootState) => state.networkLoadbalancersPoolsListReducer.status
  );
  const { loadbalancerId, listenerId } = useParams<{
    loadbalancerId: string;
    listenerId: string;
  }>;
  const [tableData, setTableData] = useState<TableDataType[]>([]);
  const [allTableData, setAllTableData] = useState<TableDataType[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [filteredData, setFilteredData] = useState<TableDataType[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState([]);

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: Utils.translate("network.pools.name"),
      isLink: true,
      link: "#",
    },
    {
      id: "protocol",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.pools.protocol"),
      width: "200px",
    },
    {
      id: "algorithm",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.pools.algorithm"),
    },
    {
      id: "operating_status",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.pools.operatingStatus"),
    },
    {
      id: "provisioning_status",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.pools.provisioningStatus"),
    },
    {
      id: "admin_state_up",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.pools.adminStateUp"),
    },
  ];

  // useEffect(() => {
  //   return () => {
  //     dispatch(resetPoolsList());
  //   };
  // }, []);

  const requestParam = {
    refresh: true,
    loadbalancersId: loadbalancersId,
  };

  useEffect(() => {
    const obj = {
      loadbalancersId: loadbalancersId,
    };
    if(status === "idle"){
      dispatch(fetchPoolsList(obj));
    }    
  }, [status,dispatch,loadbalancersId]);

  useEffect(() => {
    if (status === "succeeded" && poolsList) {
      const poolsRows = poolsList?.map((item: any) => {
        return {
          name: item?.name,
          protocol: item?.protocol,
          algorithm: item?.algorithm,
          listeners: item?.listeners,
          operating_status: item?.operating_status,
          provisioning_status: item?.provisioning_status,
          admin_state_up: item?.admin_state_up === "Up" ? "Yes" : "No",
          id: item?.id,
          description: item?.description,
          project_id: item?.created_at,
          created_at: item?.updated_at,
          updated_at: item?.connection_limit,
          session_persistence: item?.insert_headers,
          health_monitor_id: item?.client_data_timeout,
        };
      });

      setAllTableData(poolsRows); // If no search is active, show all data
      // Pagination
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      const paginatedData = poolsRows.slice(start, end);
      setTableData(paginatedData);
    }
  }, [status, poolsList, dispatch]);

  //Pagination
  useEffect(() => {
    // Slice data for current page
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setTableData(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    // setPageNumber(pageNumber);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    setTableData(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  const doPoolsClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (rowInfo.id) {
      const navigateUrl =
        rowInfo?.listeners !== "-"
          ? `/network/load-balancers/${loadbalancersId}/${rowInfo.listeners}/Pools/${rowInfo.id}`
          : `/network/load-balancers/${loadbalancersId}/Pools/${rowInfo.id}`;
      navigate(navigateUrl);
    }
  };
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
      setTableData(paginated);
      return setAllTableData(sorted);
    }
  };
  // Client-side search/filter functionality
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
      value: item.value,
    }));
    // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  const doRefresh = () => {
    dispatch(fetchPoolsList(requestParam));
  };
  return (
    <>
      <ECPGrid size={12}>
        <ECPBox sx={{ p: 2 }}>
          <ECPTableSearch
            columns={columns.filter((col) => col.id !== "select")}
            data={tableData}
            label="Columns"
            placeholder="Select"
            allowEmpty
            onFilter={getSearchDetail}
            isAPISearch={true}
          />
          <ECPBackdrop open={status === "loading" ? true : false} />
          <ECPTable
            doClickCellLink={doPoolsClickCellLink}
            columns={columns}
            rows={tableData}
            showRefreshButton={true}
            doRefresh={doRefresh}
            // doClickCellLink={""}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={
              filteredData?.length > 0
                ? filteredData?.length
                : poolsList?.meta?.total
            }
            pageSize={Utils?.constants?.pageSize}
          />
        </ECPBox>
      </ECPGrid>
    </>
  );
};

export default LoadbalancersPools;
