import { useEffect, useState } from "react";
import { ECPTable, ECPGrid, ECPBox, ECPTypography } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { useNavigate } from "react-router-dom";
import { fetchStackResourceList } from "../../../slices/stack-resource-list-slice";
import { Utils, sortTableData } from "ecp-utils-lib";
import { resourceRedirect, type MapResource } from "./resourceMapping";
import "./stack-detail-resource.scss";

type Props = {
  stackId: string;
};
const Stackresources = ({ stackId }: Props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  type RootState = ReturnType<typeof store.getState>;
  const stackResourceData = useSelector(
    (state: RootState) => state.stackResourceListReducer?.items?.data
  );
  const status = useSelector(
    (state: RootState) => state?.stackResourceListReducer?.status
  );
  const [allTableData, setAllTableData] = useState<any>([]);
  const [resourceData, setResourceData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);

  const columns: any[] = [
    {
      id: "stack_resource",
      type: "text",
      disablePadding: true,
      label: "Stack Resource",
      isLink: true,
    },
    {
      id: "resource",
      type: "text",
      disablePadding: true,
      label: "Resource",
    },
    {
      id: "stack_resource_type",
      type: "text",
      disablePadding: false,
      label: "Stack Resource Type",
    },
    {
      id: "date_updated",
      type: "text",
      disablePadding: true,
      label: "Date Updated",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "status_reason",
      type: "text",
      disablePadding: false,
      label: "Status Reason",
    },
  ];

  const handleResourceMapClick=(resource:MapResource | null |any,resourceId?:string)=>{
    if (resource) {
           resource?.isParam
              ? navigate(`${resource?.link}${resourceId}`,{state:{tab:resource?.tab}})
              : navigate(`${resource?.link}`);
        }
  }

  useEffect(() => {
    if (status === "idle"){
      dispatch(fetchStackResourceList({ stackId }));
    } 
    else if (status === "succeeded") {
      const resourceList = stackResourceData?.map((list: any, idx: any) => {
        const resourceMap = resourceRedirect(list?.stack_resource_type);
        return {
          id: idx,
          stack_resource: list?.stack_resource,
          stack_resource_link: `/orchestration/stack/${stackId}/resource/${encodeURIComponent(
            list?.stack_resource,
          )}`,
          resource:
            list?.resource !== "-" && resourceMap.isResource ? (
              <ECPTypography
                variant="caption"
                className="resource-type-name"
                onClick={() =>
                  handleResourceMapClick(
                    resourceMap?.resouceLink,
                    list?.resource,
                  )
                }
              >
                {list?.resource}
              </ECPTypography>
            ) : (
              <ECPTypography variant="caption" sx={{ fontSize: "14px" }}>
                {list?.resource}
              </ECPTypography>
            ),
          stack_resource_type: list?.stack_resource_type,
          date_updated: list?.date_updated,
          status: list?.status,
          status_reason: list?.status_reason,
        };
      });
      setAllTableData(resourceList);
      // Set initial page data
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setResourceData(resourceList.slice(start, end));
    }
  }, [stackId, status, stackResourceData, dispatch]);

  // Handle page number change
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setResourceData(allTableData.slice(start, end));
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
      setResourceData(paginated);
      return setAllTableData(sorted);
    }
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    // Handle different clickable columns with specific logic
    switch (columnInfo.id) {
      case "stack_resource":
        if (rowInfo?.stack_resource_link) {
          navigate(rowInfo.stack_resource_link);
        }
        break;

      // Future clickable columns can be added here
      default:
        // No action for non-configured clickable columns
        break;
    }
  };

  return (
    <>
      <ECPGrid size={12}>
        <ECPBox sx={{ p: 2 }}>
          <ECPTable
            columns={columns}
            rows={resourceData}
            showCheckBox={false}
            doPaginationAndSorting={handleSortingAndPagination}
            doClickCellLink={doClickCellLink}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={stackResourceData?.length}
            pageSize={Utils?.constants?.pageSize}
          />
        </ECPBox>
      </ECPGrid>
    </>
  );
};

export default Stackresources;
