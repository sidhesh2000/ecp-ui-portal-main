import { useEffect, useState } from "react";
import { ECPTable, ECPGrid, ECPBox } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchStackEventList } from "../../../slices/stack-events-list-slice";
import { Utils, sortTableData } from "ecp-utils-lib";

type Props = {
  stackId: string;
};
const StackEvents = ({ stackId }: Props) => {
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;
  const stackEventData = useSelector(
    (state: RootState) => state.stackEventsListReducer?.items?.data
  );
  const status = useSelector(
    (state: RootState) => state?.stackEventsListReducer?.status
  );
  const [allTableData, setAllTableData] = useState<any>([]);
  const [eventData, setEventData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);

  const columns: any[] = [
    {
      id: "stack_resource",
      type: "text",
      disablePadding: true,
      label: "Resource Name",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "time_since",
      type: "text",
      disablePadding: false,
      label: "Time Since",
    },
    {
      id: "resource",
      type: "text",
      disablePadding: true,
      label: "Resource ID",
    },
    {
      id: "status_reason",
      type: "text",
      disablePadding: false,
      label: "Status Reason",
    },
  ];

  useEffect(() => {
    if (status === "idle") dispatch(fetchStackEventList({ stackId }));
    else if (status === "succeeded") {
      const eventList = stackEventData?.map((list: any, idx: any) => {
        return {
          id: idx,
          stack_resource: list?.stack_resource,
          resource: list?.resource,
          time_since: list?.time_since,
          status: list?.status,
          status_reason: list?.status_reason,
        };
      });
      setAllTableData(eventList);
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setEventData(eventList.slice(start, end));
    }
  }, [stackId, status, stackEventData, dispatch]);

  // Handle page number change
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setEventData(allTableData.slice(start, end));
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
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      setEventData(paginated);
      return setAllTableData(sorted);
    }
  };

  return (
    <>
      <ECPGrid size={12}>
        <ECPBox sx={{ p: 2 }}>
          <ECPTable
            columns={columns}
            rows={eventData}
            showCheckBox={false}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={stackEventData?.length}
            pageSize={Utils?.constants?.pageSize}
          />
        </ECPBox>
      </ECPGrid>
    </>
  );
};

export default StackEvents;
