import {
  ECPAccordian,
  ECPAlert,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPDivider,
  ECPGrid,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchFloatingIpsList } from "../../../slices/floating-ips-list-slice";
import AllocateIpForm from "../allocate-IP-form/allocate-IP-form";
import AssociateModal from "../modals/associate-ip-modal";
import DisassociateIpModal from "../modals/disassociate-ip-modal";
import ReleaseIpModal from "../modals/release-ip-modal";
import ReleaseBulkIpModal from "../modals/release-bulk-ip-modal";
import type {
  AlertType,
  DialogType,
  FloatinfIpsDataType,
  FloatinfIpsType,
  RootState,
} from "../type/floating-ip-types";

export default function FloatingIpsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const floatingIpsList = useSelector(
    (state: RootState) =>
      state.floatingIpsListReducer.items.floatingIPList?.data
  );
  const floatingIpsListStatus = useSelector(
    (state: RootState) =>
      state?.floatingIpsListReducer.status?.floatingIPListStatus
  );
  const poolListStatus = useSelector(
    (state: RootState) => state?.floatingIpsListReducer.status?.poolListStatus
  );
  const allocateIPStatus = useSelector(
    (state: RootState) => state?.floatingIpsListReducer.status?.allocateIPStatus
  );
  const fetchAssociateIPStatus = useSelector(
    (state: RootState) =>
      state?.floatingIpsListReducer.status?.fetchAssociateIPStatus
  );
  const associateStatus = useSelector(
    (state: RootState) => state?.floatingIpsListReducer.status?.associateStatus
  );
  const disassociateStatus = useSelector(
    (state: RootState) =>
      state?.floatingIpsListReducer.status?.disassociateStatus
  );
  const releaseIPStatus = useSelector(
    (state: RootState) => state?.floatingIpsListReducer.status?.releaseIPStatus
  );
  const releaseAllipStatus = useSelector(
    (state: RootState) =>
      state?.floatingIpsListReducer.status?.releaseAllipStatus
  );

  //permission-checklist
  const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
  const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;

  const isDeleteFloatingIp = permissionList?.allowed_rules?.includes("delete_floatingip");
  const isCreateFloatingIp = permissionList?.allowed_rules?.includes("create_floatingip");
  const isAssociateFloatingIp = permissionList?.allowed_rules?.includes("update_floatingip");
  const isDeAssociateFloatingIp = permissionList?.allowed_rules?.includes("update_floatingip");
  const isFloatingIpList = permissionList?.allowed_rules?.includes("get_floatingip");

  // Button enable/disable flags
  const isSplitBtnEnable = isDeleteFloatingIp;
  const isMoreActionTableBtnDisable = isDeleteFloatingIp;


  
  const loadingStatus =
    floatingIpsListStatus === "loading" ||
    allocateIPStatus === "loading" ||
    associateStatus === "loading" ||
    disassociateStatus === "loading" ||
    releaseIPStatus === "loading" ||
    releaseAllipStatus === "loading" ||
    poolListStatus === "loading" ||
    fetchAssociateIPStatus === "loading";

  const [keyRows, setKeyRows] = useState<FloatinfIpsDataType[]>([]);
  // Pagination and sorting
  const [allTableData, setAllTableData] = useState<FloatinfIpsDataType[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<FloatinfIpsDataType[]>([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<FloatinfIpsDataType[]>([]); // Store filtered data

  // All dialog box state control
  //action buttons usestate
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [selectedIP, setSelectedIP] = useState<string>("");
  const [dialogType, setDialogType] = useState<string>("");
  const [bulkRelease, setBulkRelease] = useState<string[]>([]);

  // dialog box handlers

  const handleDialogeModalOpen = (
    type?: DialogType,
    item?: FloatinfIpsDataType
  ) => {
    if (!type) return;

    setOpenModal(true);
    setDialogType(type);

    if ((type === "associate" || type === "disassociate") && item) {
      setSelectedIP(item.address);
    }
  };

  const handleDialogeModalClose = (type: string) => {
    setOpenModal(false);

    switch (type) {
      case "associate":
      case "disassociate":
      case "releaseIP":
      case "releaseBulkIP":
        setDialogType("");
        break;

      default:
        setDialogType("");
        break;
    }
  };

  //columns and rows
  const columns: any[] = [
    {
      id: "address",
      type: "text",
      disablePadding: true,
      label: Utils.translate("network.FloatingIps.address"),
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.FloatingIps.description"),
    },
    {
      id: "mapped_fixed_ip_address",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.FloatingIps.mapped_fixed_ip_address"),
      isLink: true,
      link: "/compute/instance/overview"
    },
    {
      id: "pool",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.FloatingIps.pool"),
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: Utils.translate("network.FloatingIps.status"),
    },
    {
      id: "actionButton",
      label: "Action",
      type: "actionButton",
      isLink: false,
      disablePadding: false,
      textalign: "center",
    },
  ];
  const actionSelectType = [
    {
      id: "action1",
      label: Utils.translate("network.FloatingIps.releaseFloatingIPBtn"),
      isDisabled: !isDeleteFloatingIp,
      itemListColor: "#D81C35",
      onClick: () => handleDialogeModalOpen("releaseIP"),
    },
  ];

  // for alert generation

  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });

  // Show success/error Status notification alert
  const showAlert = useCallback(
    (message: string, type: AlertType) => {
      setAlert({ message, type });
    },
    [alert]
  );

  

  //accordion logic
  const [expand, setExpand] = useState<boolean>(false);

  //request params for refresh
  const requestParam = {
    refresh: true,
  };
  //Fetch floating-IPS list
  const getFloatingIpList = async () => {
    try {
      if (floatingIpsListStatus === "idle" && isFloatingIpList ) {
        dispatch(
          fetchFloatingIpsList({
            refresh: false,
          })
        );
      } else if (floatingIpsListStatus === "succeeded" && floatingIpsList) {
        const formattedRows = floatingIpsList?.map((item: FloatinfIpsType) => ({
          id: item?.address,
          address: item?.address,
          description: item?.description,
           server_id: item?.server_id,
             mapped_fixed_ip_address: item?.mapped_fixed_ip_address,
          pool: item?.pool,
          status: item?.status,
          actionButton: (
            <ECPSplitButtonV2
              label={
                item?.mapped_fixed_ip_address === "-"
                  ? Utils.translate("network.FloatingIps.associateIPTableBtn")
                  : Utils.translate("network.FloatingIps.disassociateTableBtn")
              }
              actions={actionSelectType}
              labelColor={
                item?.mapped_fixed_ip_address === "-" ? "black" : "#B00020"
              }
              onMainBtnClick={() => {
                if (item?.mapped_fixed_ip_address === "-") {
                  handleDialogeModalOpen("associate", item);
                } else {
                  handleDialogeModalOpen("disassociate", item);
                }
              }}
              onSecondBtnClick={() => {
                setSelectedIP(item.address);
              }}
              mainBtnDisabled={
                !isAssociateFloatingIp || !isDeAssociateFloatingIp || (item?.mapped_fixed_ip_address === "-"
                  ? false
                  : !isDeleteFloatingIp)
              }
              moreActionDisabled={!isMoreActionTableBtnDisable}
              disabled={!isSplitBtnEnable}
            />
          ),
        }));
        setKeyRows(formattedRows);
        const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
        const end = Number(start) + Number(rowsPerPage);

        setAllTableData(formattedRows);
        setKeyRows(formattedRows?.slice(start, end));
      }
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to fetch Floating IP List",
        "error"
      );
    }
  };

  useEffect(() => {
    getFloatingIpList();
  }, [floatingIpsListStatus, floatingIpsList, dispatch]);

  //Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
    const end = start + rowsPerPage;
    setKeyRows(allTableData?.slice(start, end));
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
    if (orderBy || activeFilters.length > 0) {
      const sorted = sortTableData(allTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      setKeyRows(paginated);
      return setAllTableData(sorted);
    }
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
  if (columnInfo.id === "mapped_fixed_ip_address") {
    if (!rowInfo?.server_id || rowInfo?.mapped_fixed_ip_address === "-") {
      return;
    }

    navigate(
      `${columnInfo.link}/${rowInfo.server_id}`,
      {
        state: {
          instanceName: rowInfo?.mapped_fixed_ip_address,
        },
      }
    );

    return;
  }

  navigate(`${columnInfo.link}/${rowInfo?.id}`);
};


  //Client search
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
  //filtering
  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    if (filtered.length <= 10) {
      setKeyRows(filtered);
      setPageNumber(1);
    } else {
      setKeyRows(paginated);
    }
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  //Refresh

  const handleRefresh = async () => {
    try {
      await dispatch(fetchFloatingIpsList(requestParam));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to refresh",
        "error"
      );
    }
  };

  //multi release
  const doDelete = (selectedRow: any) => {
    setBulkRelease(selectedRow);
    handleDialogeModalOpen("releaseBulkIP");
  };

   useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"))
    }  
  }, [loadingStatus]);

  return (
    <>
      {/* breadcrumb */}
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/network/floating IPs"
          onNavigate={(path: string) => navigate(path)}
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

      {/* Accordion */}
      {isCreateFloatingIp &&
      <ECPGrid size={12}>
        <ECPAccordian
          expanded={expand}
          handleExpand={() => setExpand((prev) => !prev)}
          title={Utils.translate(
            "network.FloatingIps.floatingIpsAccordionTitle"
          )}
          leftIcon="InsertLink"
        >
          <AllocateIpForm
            isExpand={expand}
            showAlert={showAlert}
            setExpand={setExpand}
            doRefresh={handleRefresh}
          />
        </ECPAccordian>
      </ECPGrid> }
      {/* Searching */}
      <ECPGrid size={12}>
        <ECPTableSearch
          columns={columns.filter(
            (col) => col.id !== "actionButton" && col.type !== "actionButton"
          )}
          data={keyRows}
          label="Columns"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>
      {/* FLoating IP Listing Table */}
      <ECPGrid size={12}>
        <ECPBackdrop open={loadingStatus} />
        <ECPTable
          columns={columns}
          rows={keyRows}
          doClickCellLink={doClickCellLink}
          showRefreshButton
          showActionButton={true}
          showDynamicRightButton={isAssociateFloatingIp || isDeAssociateFloatingIp}
          dynamicBtnColor="#D81C35"
          dynamicIcon="LinkOff"
          dynamicBtnLabel={Utils.translate(
            "network.FloatingIps.releaseFloatingIPBulkBtn"
          )}
          showCheckBox={true}
          doRefresh={handleRefresh}
          doDelete={doDelete}
          actionType="action"
          rowBtnLabel="Actions"
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0
              ? filteredData?.length
              : floatingIpsList?.length
          }
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {/* Modals */}
      {/* associate modal */}
      <AssociateModal
        isOpen={dialogType === "associate" && openModal}
        handleModalClose={handleDialogeModalClose}
        selectedIP={selectedIP}
        showAlert={showAlert}
        doRefresh={handleRefresh}
      />

      {/* disaasociate modal */}
      <DisassociateIpModal
        isOpen={dialogType === "disassociate" && openModal}
        handleModalClose={handleDialogeModalClose}
        selectedIP={selectedIP}
        showAlert={showAlert}
        doRefresh={handleRefresh}
      />

      {/* release floating ip modal */}
      <ReleaseIpModal
        isOpen={dialogType === "releaseIP" && openModal}
        handleModalClose={handleDialogeModalClose}
        selectedIP={selectedIP}
        showAlert={showAlert}
        doRefresh={handleRefresh}
      />

      {/* release bulk ips modal */}
      <ReleaseBulkIpModal
        isOpen={dialogType === "releaseBulkIP" && openModal}
        handleModalClose={handleDialogeModalClose}
        selectedIPs={bulkRelease}
        showAlert={showAlert}
        doRefresh={handleRefresh}
      />
    </>
  );
}
