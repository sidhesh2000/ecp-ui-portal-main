import React, { useCallback, useEffect, useState, useLayoutEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./workload-list.scss";
import {
  ECPTable,
  ECPTableSearch,
  //ECPBackdrop,
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  ECPMiniDashboard,
  ECPAlert,
  ECPChip,
  ECPTypography,
  ECPSplitButtonV2,
} from "ecp-design-system";
//import { Utils} from "ecp-utils-lib";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
//import {  fetchVolumeSnapshotList, } from "../../../slices/volume-snapshot-slice";
import { store } from "ecp-store/store";
import { fetchWorkloadList } from "../../../slices/workload-list-slice";

interface DashboardItem {
  label: string;
  value?: number;
  className?: string;
  showDivider?: boolean;
  dividerClassName?: string;
  //workload type structure
    description?: string;
    subText?: string;
}

interface DashboardAction {
  label: string;
  onClick: () => void;
  variant?: "contained" | "outlined";
  className?: string;
  size?: "small" | "medium" | "large";
  icon?: string;
  sx?: any,
  iconPosition?: "start" | "end";
}

const WorkloadList = React.memo(() => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [pageInit, setPageInit] = useState(false);
  const [rows, updateRows] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [order, setOrder] = useState("desc");
  const [orderBy, setOrderBy] = useState<string>("");
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [loadingOperation, setLoadingOperation] = useState<string>("");
  //const [selectedRowIdData, setSelectedRowIdData] = useState<any>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [searchData, setSearchData] = useState<string[]>([]);
  const [alert, setAlert] = useState<{ message: string; type: any }>({
    message: "",
    type: null,
  });

  type RootState = ReturnType<typeof store.getState>;

  const workloadList = useSelector(
    (state: RootState) => state.workloadListReducer?.items
  );

  console.log("workload",workloadList)
  const status = useSelector(
    (state: RootState) => state.workloadListReducer?.status
  );
  const error = useSelector(
    (state: RootState) => state.workloadListReducer?.error
  );
 
  const requestParam = {
    page: pageNumber,
    per_page: rowsPerPage,
    sort: `${orderBy}:${order}`,
    refresh: false,
  };

  const columns: any[] = [
    {
      id: "created_at",
      type: "text",
      disablePadding: true,
      label: "Created At",
      isLink: false,
    },
    {
      id: "name",
      type: "text",
      disablePadding: false,
      label: "Name",
      isLink: true,
      link: "/backups/workloads/details",
    },
    {
      id: "snapshots",
      type: "custom",
      disablePadding: false,
      label: "Snapshots",
      isLink: false,
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: "Description",
    },
    {
      id: "workload_type",
      type: "text",
      disablePadding: false,
      label: "Workload Type",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "scheduler_trust",
      type: "custom",
      disablePadding: false,
      label: "Scheduler Trust",
    },
    {
      id: "actionButton",
      label: "Action",
      type: "actionButton",
      isLink: false,
      textalign: "center",
      disablePadding: false,
      width: 120,
      minWidth: 120,
    },
  ];



  const loadingStatus =
    status === "loading" ||
    loadingOperation !== "";

  const showAlert = useCallback(
    (message: string | any, type: any) => {
      const safeMessage = typeof message === 'string' ? message :
        message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      setAlert({ message: safeMessage, type });
    },
    []
  );

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (!loadingStatus && alert.message) {
      timer = setTimeout(() => {
        setAlert({ message: "", type: null });
      }, 5000);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loadingStatus, alert.message]);

  

  

  useEffect(() => {
    if (status === "idle") {
      setLoadingOperation("Loading...");
      dispatch(fetchWorkloadList(requestParam));
      //dispatch(fetchVolumeSnapshotList(requestParam))
    }
  }, [status]);
  

  useEffect(() => {
    if (status === "succeeded") {
      setLoadingOperation("");
     // if (volumeSnapshotListData?.data && Array.isArray(volumeSnapshotListData.data)) {
      // const formattedRows = volumeSnapshotListData?.map((item: any) => ({
      if (workloadList?.data && Array.isArray(workloadList.data)) {
         const formattedRows = workloadList.data.map((item: any) => ({
          id: item.id,
          created_at: formatDate(item.created_at),
          name: item.name,
          snapshots: formatSnapshots(item.snapshots),
          description: item.description || "No description",
          workload_type: formatWorkloadType(item.workload_type),
          status: formatStatus(item.status),
          scheduler_trust: formatSchedulerTrust(item.scheduler_trust),
          raw_data: item,
          actionButton: (
            <ECPSplitButtonV2
              label="CREATE SNAPSHOT"
              actions={[
                {
                  id: "edit_workload",
                  label: "Edit Workload",
                  isDisabled: false,
                  onClick: () => {
                    console.log(`Editing workload ${item.name}`);
                    showAlert(`Edit workload ${item.name}`, "info");
                  }
                },
                {
                  id: "reset_workload",
                  label: "Reset Workload",
                  isDisabled: false,
                  onClick: () => {
                    console.log(`Resetting workload ${item.name}`);
                    showAlert(`Reset workload ${item.name}`, "warning");
                  }
                },
                {
                  id: "delete_workload",
                  label: "Delete Workload",
                  isDisabled: item?.status === "processing",
                  itemListColor: "#d32f2f",
                  onClick: () => {
                    console.log(`Deleting workload ${item.name}`);
                    showAlert(`Delete workload ${item.name}`, "error");
                  }
                }
              ]}
              disabled={item?.status === "processing"}
              onMainBtnClick={() => {
                console.log(`Creating snapshot for ${item.name}`);
                showAlert(`Create snapshot for ${item.name}`, "info");
              }}
              onSecondBtnClick={() => {
                console.log(`Selected workload: ${item.name}`);
              }}
            />
          ),

        
        }));
        updateRows(formattedRows);
      }
    } else if (status === "failed") {
      setLoadingOperation("");
      showAlert(error, "error");
    }
  }, [status, workloadList, error]);

  useLayoutEffect(() => {
    if (!pageInit) {
      setPageInit(true);
    }
  }, [pageInit]);

  useEffect(() => {
    if (pageInit && (order !== '' || pageNumber !== 0)) {
      const extractedObj = searchData?.reduce((acc: any, curr: any) => {
        const [key, value] = curr.split(":");
        if (key && value) {
          acc[key.trim()] = value.trim();
        }
        return acc;
      }, {} as Record<string, string>);

      const requestParam = {
        ...extractedObj,
        page: pageNumber,
        per_page: rowsPerPage,
        sort: `${orderBy}:${order}`,
        refresh: false,
      };
      setLoadingOperation("Loading...");
      dispatch(fetchWorkloadList(requestParam));
    }
  }, [order, pageNumber, rowsPerPage]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatSnapshots = (snapshots: any) => {
    if (!snapshots) {
      return (
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          <ECPChip
            label="Total: 0"
            variant="outlined"
            size="small"
            sx={{
              borderColor: '#0B6FE2',
              color: '#0B6FE2'
            }}
          />
          <ECPChip
            label="Success: 0"
            variant="outlined"
            size="small"
            sx={{
              borderColor: '#069B53',
              color: '#069B53'
            }}
          />
          <ECPChip
            label="Error: 0"
            variant="outlined"
            size="small"
            sx={{
              borderColor: '#D81C35',
              color: '#D81C35'
            }}
          />
        </div>
      );
    }
    
    return (
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
        <ECPChip
          label={`Total: ${snapshots.total || 0}`}
          variant="outlined"
          size="small"
          sx={{
            borderColor: '#0B6FE2',
            color: '#0B6FE2'
          }}
        />
        <ECPChip
          label={`Success: ${snapshots.success || 0}`}
          variant="outlined"
          size="small"
          sx={{
            borderColor: '#069B53',
            color: '#069B53'
          }}
        />
        <ECPChip
          label={`Error: ${snapshots.error || 0}`}
          variant="outlined"
          size="small"
          sx={{
            borderColor: '#D81C35',
            color: '#D81C35'
          }}
        />
      </div>
    );
  };

  const formatWorkloadType = (type: string) => {
    return type ? type.charAt(0).toUpperCase() + type.slice(1) : "Unknown";
  };

  const formatStatus = (status: string) => {
    return status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown";
  };

  const formatSchedulerTrust = (trust: string) => {
    //return trust ? trust.charAt(0).toUpperCase() + trust.slice(1) : "Unknown";
    const formattedTrust = trust ? trust.charAt(0).toUpperCase() + trust.slice(1) : "Unknown";
    
    if (formattedTrust.toLowerCase() === "established") {
      return (
        <ECPChip
          label={formattedTrust}
          variant="filled"
          size="small"
          sx={{
            backgroundColor: '#069B53',
            color: 'white',
            '&:hover': {
              backgroundColor: '#069B53'
            }
          }}
        />
      );
    }
    
    return formattedTrust;
  
  };

  const doRowAction = (selectedItem: any, action: any) => {
    console.log("Row action:", action.id, "for item:", selectedItem);
   // setSelectedRowIdData(selectedItem);
    
    switch (action.id) {
      case "create_snapshot":
        // Handle create snapshot action
        console.log(`Creating snapshot for ${selectedItem.name}`);
        showAlert(`Create snapshot for ${selectedItem.name}`, "info");
        break;
        case "edit_workload":
        // Handle edit workload action
        console.log(`Editing workload ${selectedItem.name}`);
        showAlert(`Edit workload ${selectedItem.name}`, "info");
       
        break;
      case "reset_workload":
        // Handle reset workload action
        console.log(`Resetting workload ${selectedItem.name}`);
        showAlert(`Reset workload ${selectedItem.name}`, "warning");
        break;
      case "delete_workload":
        // Handle delete workload action  
        console.log(`Deleting workload ${selectedItem.name}`);
        showAlert(`Delete workload ${selectedItem.name}`, "info");
        break;
      default:
        console.log("Unknown action:", action.id);
    }
  };

  

  const doRefresh = () => {
    setLoadingOperation("Loading...");
    const extractedObj = searchData?.reduce((acc: any, curr: any) => {
      const [key, value] = curr.split(":");
      if (key && value) {
        acc[key.trim()] = value.trim();
      }
      return acc;
    }, {} as Record<string, string>);

    const requestParam = {
      ...extractedObj,
      page: pageNumber,
      per_page: rowsPerPage,
      sort: `${orderBy}:${order}`,
      refresh: true,
    };
    dispatch(fetchWorkloadList(requestParam));
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo?.id}`, {
      state: { workloadName: rowInfo?.name },
    });
  };

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setLoadingOperation("Loading...");
    setRowsPerPage(rowsPerPage);
    setPageNumber(pageNumber);
    setOrderBy(orderBy);
    setOrder(order === "asc" ? "desc" : "asc");
    setTimeout(() => setLoadingOperation(""), 500);
  };

  const getSearchDetail = (data: any) => {
    if (isInitialLoad && (!data || data.length === 0)) {
      return;
    }
    if (isInitialLoad) {
      setIsInitialLoad(false);
    }
    setSearchData(data);
    const extractedObj = data?.reduce((acc: any, curr: any) => {
      const [key, value] = curr.split(":");
      if (key && value) {
        acc[key.trim()] = value.trim();
      }
      return acc;
    }, {} as Record<string, string>);

    const requestParam = {
      ...extractedObj,
      page: 1,
      per_page: rowsPerPage,
      sort: `${orderBy}:${order}`,
      refresh: false,
    };
    setPageNumber(1);
    setLoadingOperation("Loading...");
    dispatch(fetchWorkloadList(requestParam));
  };

  const dashboardItems: DashboardItem[] = [
    {
      label: "Parallel",
      description: "PARALLEL WORKLOAD THAT SNAPSHOTS ALL VMS IN PARALLEL",
      subText: "ID: 2DD52AD-00123-8722"
    },
    {
      label: "Serial",
      description: "SERIAL WORKLOAD THAT SNAPSHOTS VMS IN SPECIFIED ORDER",
      subText: "ID: F82CC7-00456-AA37"
    },
    ];



  const handleCreateWorkload = () => {
    navigate("/alpha-block-storage/workload/create");
  };

  const dashboardActions: DashboardAction[] = [
    {
      label: "Create Workload",
      onClick: handleCreateWorkload,
      variant: "contained",
      className: "btn btn-Launch",
      size: "medium",
      icon: "add-circle-outline",
      iconPosition: "start",
      sx: {
        backgroundColor: '#0081A7',
        whiteSpace: 'nowrap',
        overflow: 'visible',
        minWidth: 'auto',
        width: 'max-content',
        '&:hover': {
          backgroundColor: '#006991'
        }
      }
    },
    
  ];

  return (
    <>

      {alert.message && (
        <ECPGrid size={12}>
          <ECPAlert
            severity={alert.type}
            variant="filled"
            sx={{ width: '100%' }}
            onClose={() => setAlert({ message: "", type: null })}
          >
            {alert.message}
          </ECPAlert>
        </ECPGrid>
      )}

      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/backups/workloads"
          onNavigate={(path: any) => navigate(path)}
        />
      </ECPGrid>

      

      <ECPGrid size={12}>
        <ECPDivider />
      </ECPGrid>

      <ECPTypography variant="h5">
        Workload Types
        </ECPTypography>
      <ECPGrid size={12}>
        <ECPMiniDashboard
            variant="card"
          items={dashboardItems}
          actions={dashboardActions}
        />
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPTableSearch
          columns={columns.filter(
            (col) =>
              col.id !== "actionButton" &&
              col.id !== "snapshots" &&
              col.type !== "custom"
          )}
          data={rows}
          label="Columns"
          allowEmpty={false}
          onFilter={(data :any ) => getSearchDetail(data)}
          isAPISearch={true}
        />
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPTable
          rows={rows}
          data={rows}
          columns={columns}
          total={rows.length}
          showRefreshButton={true}
          showDeleteButton={false}
          showCheckBox={false}
          deleteButtonLabel="DELETE WORKLOADS"
          onCellClick={doClickCellLink}
          onSortingAndPagination={handleSortingAndPagination}
          onRowAction={doRowAction}
          doClickCellLink={doClickCellLink}
          doPaginationAndSorting={handleSortingAndPagination}
          doRefresh={doRefresh}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={rows.length}
          showActionButton={true}
          actionType="action"
          rowBtnLabel="ACTION"
        />
      </ECPGrid>

      
    </>
  );
});

export default WorkloadList;