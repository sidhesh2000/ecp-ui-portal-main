import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { store } from "ecp-store/store";
import {
  ECPTable,
  ECPTableSearch,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  ECPButton,
  ECPMuiIcon,
  ECPSplitButtonV2,
  TypeDeleteModal,
  ConfirmDeleteModalModal,
  ECPAlert
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchStackList,
  resetStackList,
} from "../../../slices/stack-list-slice";
import { postCheckStack, postSuspendStack, postResumeStack, postChangeStackTemplate, postDeleteStack, postBulkStack } from '../../../slices/stack-suspend-slice';
import {
  Utils,
  sortTableData,
  applyClientSideFilters,
  applyPagination,
} from "ecp-utils-lib";
import type {
  AlertType
} from '../../floating-ips/type/floating-ip-types';

import "./stack-list.scss";
import { resetOrchestrationStackDetails } from "../../../slices/stack-details-slice";
import { resetStackResourceList } from "../../../slices/stack-resource-list-slice";
import { resetStackTemplate } from "../../../slices/stack-template-slice";

type DeleteMode = "singleDelete" | "bulkDelete";

interface StackItem {
  stack_name: string;
  stack_id: string;
}

interface StackResponse {
  items: StackItem[];
}

const StackList = React.memo(() => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [rows, updateRows] = useState<any[]>([]);

  const [buttonData, setButtonData] = useState([]);

  const suspendStackStatus = useSelector(
    (state: RootState) => state?.suspendStackReducer?.status.suspendStack
  );

  const resumeStackStatus = useSelector(
    (state: RootState) => state?.suspendStackReducer.status.resumeStack
  );

  const changeStackTemplateStatus = useSelector(
    (state: RootState) => state?.suspendStackReducer.status.changeStackTemplate
  );

  const deleteStackStatus = useSelector(
    (state: RootState) => state?.suspendStackReducer.status.deleteStack
  );

  const bulkStackStatus = useSelector(
    (state: RootState) => state?.suspendStackReducer.status.bulkStack
  )

  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [selectedStack, setSelectedStack] = useState<any>(null);
  const [bulkDelete, setBulkDelete] = useState<StackResponse[]>([]);
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  })
  console.log(setBulkDelete) //to be removed later
  //const [isDeleteInProgressExist, setIsDeleteInProgressExist] = useState(false);

  type RootState = ReturnType<typeof store.getState>;
  const networkList = useSelector(
    (state: RootState) => state?.stackListReducer?.items
  );
  const stackListStatus = useSelector(
    (state: RootState) => state?.stackListReducer?.status
  );
  const error = useSelector(
    (state: RootState) => state?.stackListReducer?.error
  );

  const heatPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.heatPermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'heat');
  const permissionList = heatPermissionList ? heatPermissionList : userPermissionData;

  const doesActionsEnabled = permissionList?.allowed_rules?.includes("actions:action");
  const isCreateStack = permissionList?.allowed_rules.includes("stacks:create");
  const isPreviewStack = permissionList?.allowed_rules?.includes("stacks:preview");
  const isDeleteStack = permissionList?.allowed_rules?.includes("stacks:delete");
  const isDetailStack = permissionList?.allowed_rules.includes("stacks:detail");
  const isStackTemplate = permissionList?.allowed_rules?.includes("stacks:template");
    const isStackList = permissionList?.allowed_rules?.includes("stacks:index");

  const isMoreOptionsEnabled = doesActionsEnabled || isStackTemplate || isDeleteStack;
  const isSplitBtnEnable = doesActionsEnabled || isMoreOptionsEnabled
  const columns: any[] = [
    {
      id: "stack_name",
      type: "text",
      disablePadding: true,
      label: "Stack Name",
      isLink: isDetailStack,
      link: "/orchestration/stack/details",
    },
    {
      id: "created",
      type: "text",
      disablePadding: false,
      label: "Created",
    },
    {
      id: "updated",
      type: "text",
      disablePadding: false,
      label: "Updated",
    },

    {
      id: "status",
      type: "text",
      disablePadding: true,
      label: "Status",
      isLink: false,
    },
    {
      id: "actionButton",
      type: "actionButton",
      disablePadding: false,
      label: "Actions",
    },
  ];

  //modal state
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteMode, setDeleteMode] = useState<string>("");

  useEffect(() => {
    // Reset error alerts on component mount
    setAlert({ message: "", type: null });

    dispatch(resetOrchestrationStackDetails());
    dispatch(resetStackResourceList());
    dispatch(resetStackTemplate());
  }, []);

  // handle modal logic
  const handleDialogeModalOpen = (type: DeleteMode) => {
    if (!type) return;
    setDeleteMode(type);
    setDialogType("delete_type");
    setOpenModal(true);
  };
  const handleDialogeModalClose = () => {
    setOpenModal(false);
  };

  const requestParam = {
    refresh: false,
  };

  const checkStack = async (obj: any) => {
    try {
      const res = await dispatch(postCheckStack(obj)).unwrap()
      doRefresh();
      showAlert(`${res?.data?.stack_name} is requested`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to check stack",
        "error"
      );
    }
  }

  const suspendStack = async (obj: any) => {
    try {
      const res = await dispatch(postSuspendStack(obj)).unwrap()
      doRefresh();
      showAlert(`${res?.data?.stack_name} is suspended`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to suspend stack",
        "error"
      );
    }
  }

  const resumeStack = async (obj: any) => {
    try {
      const res = await dispatch(postResumeStack(obj)).unwrap()
      doRefresh();
      showAlert(`${res?.data?.stack_name} is resumed`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to resume stack",
        "error"
      );
    }
  }

  const changeStackTemplate = async (obj: any) => {
    try {
      const res = await dispatch(postChangeStackTemplate(obj)).unwrap()
      doRefresh();
      showAlert(`${res?.data?.stack_name} update started`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to change stack template",
        "error"
      );
    }
  }

  // Common function to handle stack actions
  const handleStackAction = (actionId: string, stackData?: any) => {
    switch (actionId) {
      case "check":
        checkStack(stackData);
        break;
      case "suspend":
        suspendStack(stackData);
        break;
      case "resume":
        resumeStack(stackData);
        break;
      case "changeTemplate":
        changeStackTemplate(stackData)
        break;
      case "delete":
        setSelectedStack(stackData);
        handleDialogeModalOpen("singleDelete");
        break;
      default:
        console.log("Unknown action triggered:", actionId);
    }
  };

  const handleBulkSelection = (actionId: string, selectedData?: any): any => {
    const formattedPayload =
      networkList.data
        .filter((item: { id: any; }) => selectedData.includes(item.id))
        .map((item: { stack_name: any; id: any; }) => ({
          stack_name: item.stack_name,
          stack_id: item.id
        }))
    const stack_names = formattedPayload?.map((stack: { stack_name: any; }) => stack.stack_name).join(', ');
    switch (actionId) {
      case "checkStack":
        checkBulkStack(formattedPayload, stack_names);
        break;
      case "suspendStack":
        suspendBulkStack(formattedPayload, stack_names);
        break;
      case "resumeStack":
        resumeBulkStack(formattedPayload, stack_names);
        break;
    }
  }

  const checkBulkStack = async (formattedPayload: any, stack_names: any) => {
    try {
      const payload = {
        action: "check",
        items: formattedPayload
      }
      await dispatch(postBulkStack(payload)).unwrap();
      doRefresh();
      showAlert(`Check status initiated for ${stack_names}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to check stack",
        "error"
      );
    }
  }

  const suspendBulkStack = async (formattedPayload: any, stack_names: any) => {
    try {
      const payload = {
        action: "suspend",
        items: formattedPayload
      }
      await dispatch(postBulkStack(payload)).unwrap()
      doRefresh();
      showAlert(`Suspend status initiated for ${stack_names}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to suspend stack",
        "error"
      );
    }
  }

  const resumeBulkStack = async (formattedPayload: any, stack_names: any) => {
    try {
      const payload = {
        action: "resume",
        items: formattedPayload
      }
      await dispatch(postBulkStack(payload)).unwrap()
      doRefresh();
      showAlert(`Resume status initiated for ${stack_names}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to resume stack",
        "error"
      );
    }
  }


  // Define menu actions without onClick - will be handled by ECPSplitButtonV2
  const getActionSelectType = (stackData: any) => [

    ...(doesActionsEnabled ?
      [
        {
          id: "suspend",
          label: "Suspend Stack",
          isDisabled: false,
          onClick: () => handleStackAction("suspend", stackData),
        }] : []),
    ...(doesActionsEnabled ? [
      {
        id: "resume",
        label: "Resume Stack",
        isDisabled: false,
        onClick: () => handleStackAction("resume", stackData),
      },
    ] : []),
    ...(isStackTemplate ? [
      {
        id: "changeTemplate",
        label: "Change Stack Template",
        isDisabled: false,
        onClick: () => handleStackAction("changeTemplate", stackData),
      },
    ] : []),

    ...(isDeleteStack ? [
      {
        id: "delete",
        label: "Delete Stack",
        isDisabled: false,
        itemListColor: "#d32f2f",
        icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
        onClick: () => handleStackAction("delete", stackData),
      },
    ] : [])

  ];

  const passSelectedDataToStack = (data: any) => {
    setButtonData(data)
  }

  const loadingStatus =
    suspendStackStatus === "loading" ||
    stackListStatus === "loading" ||
    resumeStackStatus === "loading" ||
    changeStackTemplateStatus === "loading" ||
    deleteStackStatus === "loading" ||
    bulkStackStatus === "loading";

  // for alert generation  


  // const showAlert = useCallback(
  //   (message: string, type: AlertType) => {
  //     setAlert({ message, type });
  //   },
  //   [alert]
  // );

  const showAlert = useCallback(
    (message: string | any, type: AlertType) => {
      // Ensure message is always a string
      const safeMessage = typeof message === 'string' ? message :
        message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      setAlert({ message: safeMessage, type });
    },
    [dispatch] // Add dispatch to dependency array
  );

  

  //row single delete logic
  const handleSingleDelete = async () => {
    try {
      const res = await dispatch(postDeleteStack(selectedStack)).unwrap()
      doRefresh();
      showAlert(`${res?.data?.stack_name} is requested`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to delete",
        "error"
      );
    } finally {
      handleDialogeModalClose();
      setSelectedStack(null);
    }
  };

  useEffect(() => {    
    if (stackListStatus === "idle" && isStackList) dispatch(fetchStackList(requestParam));
    else if (stackListStatus === "succeeded") {
      const networkData =
        networkList?.data?.length > 0
          ? networkList?.data?.map((list: any) => {
            // if(list.status === 'DELETE_IN_PROGRESS'){
            //   setTimeout(() => {
            //     setIsDeleteInProgressExist(true);
            //   }, 15000)
            // }
            return {
              id: list?.id,
              stack_name: list?.stack_name,
              created: list?.created,
              updated: list?.updated,
              status: list?.status,
              actionButton: (
                <ECPSplitButtonV2
                  label="Check Stack"
                  actions={getActionSelectType(list)}
                  onMainBtnClick={() => handleStackAction("check", list)}
                  mainBtnDisabled={!doesActionsEnabled}
                  moreActionDisabled={!isMoreOptionsEnabled}
                  disabled={!isSplitBtnEnable}
                />
              ),
            };
          })
          : [];
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(networkData);
      updateRows(networkData?.slice(start, end));

      // Clear any existing error alerts on successful load
      if (alert.message && alert.type === "error") {
        setAlert({ message: "", type: null });
      }
    } else if (stackListStatus === "failed") {
      // Handle error using existing alert system
      const errMsg = typeof error === 'string'
        ? error
        : error?.details || error?.message || error?.error ||
        (typeof error?.data === 'string' ? error.data : 'Something went wrong');

      showAlert(errMsg, "error");

      // Clear data on error
      setAllTableData([]);
      updateRows([]);
    }
  }, [stackListStatus]);

  // useEffect(() => {
  //   if(isDeleteInProgressExist){
  //     doRefresh()
  //     setIsDeleteInProgressExist(false);
  //   }
  // }, [isDeleteInProgressExist])

  const doRefresh = () => {
    // showAlert("", null);
    dispatch(resetStackList());
    dispatch(
      fetchStackList({
        refresh: true,
      })
    );
  };

  const doRowAction = (rowInfo: any, action: any) => {
    console.log(rowInfo, "action", action);
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo?.id}`, {
      state: { stackName: rowInfo?.stack_name, stackID: rowInfo?.id },
    });
  };

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    updateRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  //Searching  Sorting and Pagination
  // Helper to convert relative time string to timestamp (for sorting)
  function parseRelativeTimeToTimestamp(str: any) {
    if (!str || typeof str !== 'string') return 0;
    // Examples: '6 days, 3 hours', '4 days, 57 minutes', '3 months'
    let totalMs = 0;
    const now = Date.now();
    const regex = /(\d+)\s*(month|day|hour|minute|second)s?/gi;
    let match;
    while ((match = regex.exec(str)) !== null) {
      const value = parseInt(match[1], 10);
      const unit = match[2].toLowerCase();
      switch (unit) {
        case 'month':
          totalMs += value * 30 * 24 * 60 * 60 * 1000; // Approximate month as 30 days
          break;
        case 'day':
          totalMs += value * 24 * 60 * 60 * 1000;
          break;
        case 'hour':
          totalMs += value * 60 * 60 * 1000;
          break;
        case 'minute':
          totalMs += value * 60 * 1000;
          break;
        case 'second':
          totalMs += value * 1000;
          break;
      }
    }
    // The further in the past, the smaller the timestamp
    return now - totalMs;
  }

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    let sorted = allTableData;
    if (orderBy === 'created' || orderBy === 'updated') {
      sorted = [...allTableData].sort((a, b) => {
        const aTime = parseRelativeTimeToTimestamp(a[orderBy]);
        const bTime = parseRelativeTimeToTimestamp(b[orderBy]);
        if (order === 'asc') {
          return aTime - bTime;
        } else {
          return bTime - aTime;
        }
      });
    } else if (orderBy || activeFilters.length > 0) {
      sorted = sortTableData(allTableData, order, orderBy);
    }
    const start = (pageNumber - 1) * Number(rowsPerPage);
    const end = start + Number(rowsPerPage);
    const paginated = sorted.slice(start, end);
    updateRows(paginated);
    setAllTableData(sorted);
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
      value: item.value,
    }));
    // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    if (filtered.length <= 10) {
      updateRows(filtered);
      setPageNumber(1);
    } else {
      updateRows(paginated);
    }
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"))
    }
  }, [loadingStatus]);

  const launchStack = () => {
    navigate('/orchestration/stack/create-stack')
  }

  const location = useLocation();
  const LaunchStackSuccessMsg = location?.state?.sucessMsg;

  useEffect(() => {
    if (LaunchStackSuccessMsg) {
      showAlert(`${LaunchStackSuccessMsg}`, "success");
      doRefresh();
    }
  }, [LaunchStackSuccessMsg])

  const setMoreButtonOptions = [
    {
      id: 'check-stack-btn',
      label: 'Check Stack',
      onClick: () => handleBulkSelection("checkStack", buttonData)
    },
    {
      id: 'Suspend-stack-btn',
      label: 'Suspend Stack',
      onClick: () => handleBulkSelection("suspendStack", buttonData)
    },
    {
      id: 'Resume-stack-btn',
      label: 'Resume Stack',
      onClick: () => handleBulkSelection("resumeStack", buttonData)
    }
  ]

  return (
    <>
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/orchestration/stack"
          onNavigate={(path: any) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {alert.message && (
        <ECPGrid size={5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}

          />
        </ECPGrid>
      )}

      <TypeDeleteModal
        isOpen={
          (deleteMode === "singleDelete" || deleteMode === "bulkDelete") &&
          dialogType === "delete_type" &&
          openModal
        }
        deleteItem={
          deleteMode === "singleDelete"
            ? selectedStack?.id
            : bulkDelete.length
        }
        handleModalClose={handleDialogeModalClose}
        handleModalOpen={setDialogType}
      />
      {/* delete lev 2 */}
      <ConfirmDeleteModalModal
        isOpen={
          (deleteMode === "singleDelete") &&
          dialogType === "delete_confirm" &&
          openModal
        }
        handleDelete={handleSingleDelete
          //deleteMode === "singleDelete" ? handleSingleDelete : handleBulkDelete
        }
        handleModalClose={handleDialogeModalClose}
      />

      <ECPGrid 
                container 
                style={{width:"100%"}}
                justifyContent="space-between" 
                alignItems="flex-end"
            >
         <ECPGrid size={8}> 
        <ECPTableSearch
          columns={columns.filter(
            (col) =>
              col.id !== "action" &&
              col.id !== "select" &&
              col.type !== "action" && col.type !== "actionButton" && col.type !== "actionButton"
          )}
          data={rows}
          label="Columns"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
        </ECPGrid>
         <ECPGrid size={4} sx={{ display: 'flex', justifyContent: 'flex-end' }}> 
        {(isCreateStack && isPreviewStack) && (
          <ECPButton
            className="launchButton"
            label="LAUNCH & PREVIEW STACK"
            size="medium"
            onClick={launchStack}
            sx={{ width:"15rem", backgroundColor: "#0081A7", color: "#FFFFFF" }}>Launch Stack</ECPButton>
        )
        }
         </ECPGrid> 
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPBackdrop
          statusText="Loading..."
          open={loadingStatus}
        />
        <ECPTable
          columns={columns || []}
          rows={rows || []}
          showRefreshButton={true}
          //showDeleteButton={true}
          deleteButtonLabel="Delete Stack"
          showMoreActionButton={true}
          showActionButton={true}
          showCheckBox={true}
          actionType="action"
          rowBtnLabel="ACTION"
          doRefresh={() => {
            showAlert("", null);
            doRefresh();
          }}
          //doDelete={doDelete}
          doRowAction={doRowAction}
          doClickCellLink={doClickCellLink}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={networkList?.meta?.page || 1}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0
              ? filteredData?.length
              : networkList?.data?.length
          }
          pageSize={Utils?.constants?.pageSize || [10, 25, 50, 100]}
          moreButtonOptions={setMoreButtonOptions}
          passSelectedDataToStack={passSelectedDataToStack}
        />
      </ECPGrid>
    </>
  );
});

export default StackList;
