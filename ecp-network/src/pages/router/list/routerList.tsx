import {
  ECPGrid,
  ECPBreadcrumb,
  ECPDivider,
  ECPTableSearch,
  ECPTable,
  ECPBackdrop,
} from "ecp-design-system";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchRouterList,
  // resetNetworkRouterList,
} from "../../../slices/network-router-slice";
import { store } from "ecp-store/store";
import {
  Utils,
  sortTableData,
  applyClientSideFilters,
  applyPagination,
} from "ecp-utils-lib";
import { resetnetworkRouterDetails } from "../../../slices/network-overview-details-slice";
import { resetRouterInterfaceDetail } from "../../../slices/router-interface-details-slice";

const RouterList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [tableData, setTableData] = useState<any[]>([]);
  const [allTableData, setAllTableData] = useState<any[]>([]);
  // const [order, setOrder] = useState('desc');
  // const [orderBy, setOrderBy] = useState<string>('');
  //const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState([]);

  type RootState = ReturnType<typeof store.getState>;
  const networkRouterList = useSelector(
    (state: RootState) => state.networkRouterListSliceReducer.items
  );
  const status = useSelector(
    (state: RootState) => state.networkRouterListSliceReducer.status
  );


  	  //permission-checklist
	  const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
	  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
	  const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;
	  	
	  const isRouterList = permissionList?.allowed_rules?.includes("get_router");
  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
      isLink: true,
      link: "/network/router/details",
    },

    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "external_network",
      type: "text",
      disablePadding: false,
      label: "External Network",
    },
    {
      id: "admin_state",
      type: "text",
      disablePadding: false,
      label: "Admin State",
    },
  ];

  // useEffect(() => {
  //   return () => {
  //     dispatch(resetNetworkRouterList());
  //   };
  // }, []);
  // useEffect(() => {
  //   return () => {
  //     dispatch(resetnetworkRouterDetails());
  //     dispatch(resetRouterInterfaceDetail());
  //   };
  // }, []);
  useEffect(()=>{
     dispatch(resetnetworkRouterDetails());
     dispatch(resetRouterInterfaceDetail());
  },[])

  const requestParam = {
    refresh: true,
  };

  useEffect(() => {
    if(status === "idle" && isRouterList ){
      dispatch(fetchRouterList(requestParam));
    }
  }, [status,dispatch]);

  useEffect(() => {
    if (status === "succeeded" && networkRouterList?.data) {
      const tempGroups = networkRouterList.data?.map((group: any) => {
        return {
          id: group?.id,
          name: group?.name || group?.id?.substring(0, 8) + "...",
          status: group?.status,
          external_network: group?.external_network,
          admin_state: group?.admin_state || "-",
        };
      });
      // setTableData(tempGroups || []);

      setAllTableData(tempGroups); // If no search is active, show all data
      // Pagination
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      const paginatedData = tempGroups.slice(start, end);
      setTableData(paginatedData);
    }
  }, [status]);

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

  const getVolumeGroupItem = (rowInfo: any) => {
    navigate(`/network/router/details/${rowInfo.id}`, {
      state: { name: rowInfo.name },
    });
  };

  const doRefresh = () => {
    dispatch(fetchRouterList(requestParam));
  };

  const doDelete = (selectedRow: any) => {
    console.log("Delete volume group:", selectedRow);
    // TODO: Implement delete functionality
  };

  const doRowAction = (rowInfo: any, action: any) => {
    if (action.id === "create_snapshot") {
      // TODO: Implement create snapshot functionality
    } else if (action.id === "edit") {
      // TODO: Implement edit functionality
    } else if (action.id === "delete") {
      console.log("Deleting group:", rowInfo.name);
      // TODO: Implement delete functionality
    }
  };

  const doClickCellLink = (rowInfo: any, _column: any) => {
    navigate(`/network/router/details/${rowInfo.id}`, {
      state: { name: rowInfo.name },
    });
  };

  return (
    <>
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/network/routers"
          onNavigate={(path: any) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      <ECPGrid size={12}>
        <div className="volumeSearch">
          <ECPTableSearch
            columns={columns}
            data={tableData}
            label="Columns"
            placeholder="Select"
            allowEmpty
            onFilter={getSearchDetail}
            isAPISearch={true}
          />
        </div>
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPBackdrop open={status === "loading" ? true : false} />
        <ECPTable
          columns={columns}
          rows={tableData}
          showRefreshButton={true}
          showDeleteButton={false}
          showMoreActionButton={false}
          getRowData={getVolumeGroupItem}
          doRefresh={doRefresh}
          doDelete={doDelete}
          doRowAction={doRowAction}
          doClickCellLink={doClickCellLink}
          showCheckBox={false}
          showActionButton={false}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0
              ? filteredData?.length
              : networkRouterList?.meta?.total
          }
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>
    </>
  );
};

export default RouterList;
