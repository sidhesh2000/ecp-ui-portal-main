import { ECPBox, ECPTable } from "ecp-design-system";
import { sortTableData, Utils } from "ecp-utils-lib";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";



const WorkloadInstanceList = (props:any) => {
    const {instanceList} = props;

    const navigate = useNavigate();

  //state variables
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);

  const [rowData, setRowData] = useState<any[]>(instanceList);
  const [allTableData, setAllTableData] = useState<any[]>(instanceList);

  const columns: any[] = [
      {
        id: "name",
        type: "text",
        disablePadding: true,
        label: Utils.translate("backup.overview.name"),
        isLink: true,
        link: "/compute/instance/overview",
      },
      {
        id: "qemu_configured",
        type: "text",
        disablePadding: false,
        label: Utils.translate("backup.overview.qemu_configured"),
      },
      {
        id: "id",
        type: "text",
        disablePadding: false,
        label: Utils.translate("backup.overview.id"),
      },
    ];
  
     //Pagination
    useEffect(() => {
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setRowData(allTableData?.slice(start, end));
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


  const doClickCellLink = (rowInfo: any) => {
    navigate(`/compute/instance/overview/${rowInfo?.id}`);
  };

  return (
    <ECPBox sx={{paddingLeft:"16px"}}>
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
    </ECPBox>
  );
}

export default WorkloadInstanceList;