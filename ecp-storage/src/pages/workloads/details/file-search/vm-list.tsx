import { ECPGrid, ECPTable, ECPTableSearch } from "ecp-design-system";
import { 
  applyClientSideFilters,
  applyPagination,
  sortTableData,
// applyClientSideFilters, applyPagination, sortTableData, 
Utils } from "ecp-utils-lib";
import { useEffect, useState } from "react";
type Props = {
  data: any[];
};
const VmListDetails = ({ data }: Props) => {
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [rowData, setRowData] = useState<any[]>(data);
  const [allTableData, setAllTableData] = useState<any[]>(data);
  const [activeFilters, setActiveFilters] = useState([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  const columns: any[] = [
    {
      id: "createdAt",
      type: "text",
      disablePadding: true,
      label: Utils.translate("backup.fileSearch.createdAt"),
    },
    {
      id: "snapshotId",
      type: "text",
      disablePadding: false,
      label: Utils.translate("backup.fileSearch.snashotId"),
    },
    {
      id: "name",
      type: "text",
      disablePadding: false,
      label: Utils.translate("backup.fileSearch.name"),
    },
    {
      id: "type",
      type: "text",
      disablePadding: false,
      label: Utils.translate("backup.fileSearch.type"),
    },
    {
      id: "size",
      type: "text",
      disablePadding: false,
      label: Utils.translate("backup.fileSearch.size"),
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: Utils.translate("backup.fileSearch.description"),
    },
  ];

 
 useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setRowData(allTableData.slice(start, end));
  }, [pageNumber, rowsPerPage, allTableData]);

  const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
      ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy) {
          const sorted = sortTableData(allTableData, order, orderBy);         
          setAllTableData(sorted);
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
    setRowData(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);
  
  return (
    <>
      <ECPGrid size={12}>
        <ECPGrid size={8}>
          <ECPTableSearch
            columns={columns.filter((col) => col.id !== "select")}
            data={rowData}
            label="Columns"
            allowEmpty={false}
            onFilter={getSearchDetail}
            isAPISearch={false}
          />
        </ECPGrid>
        <ECPTable
          columns={columns}
          rows={rowData}
          showRefreshButton={true}
          showCheckBox={true}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={filteredData?.length}
          pageSize={[1,5,10,25]}
        />
      </ECPGrid>
    </>
  );
};

export default VmListDetails;
