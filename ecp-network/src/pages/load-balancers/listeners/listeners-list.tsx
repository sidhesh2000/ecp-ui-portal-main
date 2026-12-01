import { useEffect, useState } from "react";
import {
  ECPTable,
  ECPGrid,
  ECPTableSearch,
  ECPBackdrop,
  ECPBox,
} from "ecp-design-system";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  Utils,
  sortTableData,
  applyClientSideFilters,
  applyPagination,
} from "ecp-utils-lib";
import {
  fetchListenersList,
  // resetListenersList,
} from "../../../slices/listeners-list-slice";

type Props = {
  loadbalancersId: any;
};
const LoadbalancersListeners = ({ loadbalancersId }: Props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;
  const listenersList = useSelector(
    (state: RootState) =>
      state.networkLoadbalancersListenersListReducer.items?.data
  );
  const status = useSelector(
    (state: RootState) => state.networkLoadbalancersListenersListReducer.status
  );

  const [tableData, setTableData] = useState<any[]>([]);
  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [activeFilters, setActiveFilters] = useState([]);

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: Utils.translate("network.listeners.name"),
      isLink: true,
      link: `/network/load-balancers/listeners`,
    },
    {
      id: "protocol",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.listeners.protocol"),
      width: "200px",
    },
    {
      id: "protocol_port",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.listeners.port"),
    },
    {
      id: "operating_status",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.listeners.operatingStatus"),
    },
    {
      id: "provisioning_status",
      type: "text",
      disablePadding: false,
      label: "Provisioning Status",
    },

    {
      id: "admin_state_up",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.listeners.adminStateUp"),
    },
  ];

  // useEffect(() => {
  //   return () => {
  //     dispatch(resetListenersList());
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
      dispatch(fetchListenersList(obj));
    }
  }, [status, dispatch, loadbalancersId]);

  useEffect(() => {
    if (status === "succeeded" && listenersList) {
      const listenersRows = listenersList?.map((item: any) => {
        return {
          name: item?.name,
          protocol: item?.protocol,
          protocol_port: item?.protocol_port,
          default_pool: item?.default_pool,
          operating_status: item?.operating_status,
          provisioning_status: item?.provisioning_status,
          admin_state_up: item?.admin_state_up === "Up" ? "Yes" : "No",
          id: item?.id,
          project_id: item?.project_id,
          description: item?.description,
          created_at: item?.created_at,
          updated_at: item?.updated_at,
          connection_limit: item?.connection_limit,
          insert_headers: item?.insert_headers,
          client_data_timeout: item?.client_data_timeout,
          member_connect_timeout: item?.member_connect_timeout,
          member_data_timeout: item?.member_data_timeout,
          tcp_inspect_timeout: item?.tcp_inspect_timeout,
        };
      });

      setAllTableData(listenersRows);
      // Pagination
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      const paginatedData = listenersRows.slice(start, end);
      setTableData(paginatedData);
    }
  }, [status, listenersList, dispatch, pageNumber, rowsPerPage]);

  // Pagination
  useEffect(() => {
    // Slice data for current page
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setTableData(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage, allTableData]);

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    setTableData(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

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
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value,
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  const doRefresh = () => {
    dispatch(fetchListenersList(requestParam));
  };

 
  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    console.log("Cell link clicked:", rowInfo, columnInfo);

    if (columnInfo.id === "name" && columnInfo.isLink && rowInfo.id) {
      
      navigate(
        `/network/load-balancers/${loadbalancersId}/${rowInfo.id}`
      );
    }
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
            columns={columns}
            rows={tableData}
            showRefreshButton={true}
            doRefresh={doRefresh}
            doClickCellLink={doClickCellLink}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={
              filteredData?.length > 0
                ? filteredData?.length
                : listenersList?.meta?.total
            }
            pageSize={Utils?.constants?.pageSize}
          />
        </ECPBox>
      </ECPGrid>
    </>
  );
};

export default LoadbalancersListeners;
