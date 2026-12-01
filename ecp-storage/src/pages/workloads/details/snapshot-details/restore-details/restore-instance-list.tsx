import { ECPGrid, ECPTable } from "ecp-design-system";
import { sortTableData, Utils } from "ecp-utils-lib";
import { useEffect, useState, type FC } from "react";
import { useNavigate } from "react-router-dom";

interface RestoreInstanceListProps {
  instanceList: any[];
}

const RestoreInstanceList: FC<RestoreInstanceListProps> = (props) => {
  const { instanceList } = props;
  const navigate = useNavigate();

  //state variables
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);

  const [rowData, setRowData] = useState<any[]>(instanceList);
  const [allTableData, setAllTableData] = useState<any[]>(instanceList);

  //columns and rows
  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: Utils.translate("backup.overview.name"),
      isLink: true,
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: Utils.translate("common.status"),
    },
    {
      id: "id",
      type: "text",
      disablePadding: false,
      label: Utils.translate("backup.overview.id"),
    },
  ];

  const doClickCellLink = (rowInfo: any) => {
    navigate(`/compute/instance/overview/${rowInfo?.id}`);
  };


  //Pagination
    useEffect(() => {
      const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
      const end = start + rowsPerPage;
      setRowData(allTableData?.slice(start, end));
    }, [pageNumber, rowsPerPage]);

  //Sorting and Pagination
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
          const start = (pageNumber - 1) * Number(rowsPerPage);
          const end = start + Number(rowsPerPage);
          const paginated = sorted.slice(start, end);
          setRowData(paginated);
          setAllTableData(sorted);
        }
      };


  return (
    <ECPGrid size={12} sx={{paddingLeft:"16px"}}>
      <ECPTable
        columns={columns}
        rows={rowData}
        doClickCellLink={doClickCellLink}
        doPaginationAndSorting={handleSortingAndPagination}
        pageNumber={pageNumber}
        perPage={rowsPerPage}
        totalItem={instanceList.length}
        pageSize={Utils?.constants?.pageSize}
      />
    </ECPGrid>
  );
};

export default RestoreInstanceList;
