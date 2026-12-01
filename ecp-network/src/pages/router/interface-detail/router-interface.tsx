import { useEffect, useState } from "react";
import {
  ECPTable,
  ECPGrid,
  ECPTableSearch,
  ECPBackdrop,
  ECPBox,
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
  fetchRouterInterfaceList,
  // resetRouterInterfaceDetail,
} from "../../../slices/router-interface-details-slice";
import { useNavigate } from "react-router-dom";

type Props = {
  RouterId: any;
};

const RouterInterfaces = ({ RouterId }: Props) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;
  const testface = useSelector(
    (state: RootState) => state.networkRouterInterfaceDetailsReducer.items
  );
  const Routerinterfaces = useSelector(
    (state: RootState) => state.networkRouterInterfaceDetailsReducer.items?.data
  );

  console.log(testface, "testface in intefcae page");
  const status = useSelector(
    (state: RootState) => state?.networkRouterInterfaceDetailsReducer.status
  );
  const [tableData, setTableData] = useState<any[]>([]);
  const [allTableData, setAllTableData] = useState<any[]>([]);
  // const [order, setOrder] = useState('desc');
  // const [orderBy, setOrderBy] = useState<string>('');
  //const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState([]);

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
      isLink: true,
      link: "#",
    },
    {
      id: "fixed_ips",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.interface.fixedIps"),
      width: "200px",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "type",
      type: "text",
      disablePadding: false,
      label: "Type",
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
  //     dispatch(resetRouterInterfaceDetail());
  //   };
  // }, []);

  const requestParam = {
    refresh: true,
    RouterId: RouterId,
  };

  useEffect(() => {
    const obj = {
      RouterId: RouterId,
    };
    if(status === "idle"){
      dispatch(fetchRouterInterfaceList(obj));
    }
    
  }, [status,dispatch]);

  useEffect(() => {
    if (status === "succeeded" && Routerinterfaces) {
      const tempGroups = Routerinterfaces?.map((group: any) => {
        return {
          id: group?.id || group?.name,
          name: group?.name || group?.id?.substring(0, 8) + "...",
          fixed_ips: group?.fixed_ips,
          status: group?.status,
          type: group?.type,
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

  const doRefresh = () => {
    dispatch(fetchRouterInterfaceList(requestParam));
  };

  const doDelete = (selectedRow: any) => {
    console.log("Delete volume group:", selectedRow);
    // TODO: Implement delete functionality
  };

  const doRowAction = (rowInfo: any, action: any) => {
    console.log("Row action:", rowInfo, action);
    if (action.id === "create_snapshot") {
      console.log("Creating snapshot for group:", rowInfo.name);
      // TODO: Implement create snapshot functionality
    } else if (action.id === "edit") {
      console.log("Editing group:", rowInfo.name);
      // TODO: Implement edit functionality
    } else if (action.id === "delete") {
      console.log("Deleting group:", rowInfo.name);
      // TODO: Implement delete functionality
    }
  };

  const doClickCellLink = (rowInfo: any, _column: any) => {
    navigate(`/network/networks/ports/details/${rowInfo.id}`, {
      state: { name: rowInfo.name },
    });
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
            showDeleteButton={false}
            showMoreActionButton={false}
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
                : Routerinterfaces?.meta?.total
            }
            pageSize={Utils?.constants?.pageSize}
          />
        </ECPBox>
      </ECPGrid>
    </>
  );
};

export default RouterInterfaces;
