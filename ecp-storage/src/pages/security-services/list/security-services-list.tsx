import {
  ECPTable,
  ECPBackdrop,
  ECPTableSearch,
  ECPBreadcrumb,
  ECPDivider,
  ECPGrid,
  ECPAccordian,
  ECPMuiIcon,
  ECPSplitButtonV2,
  TypeDeleteModal,
  ConfirmDeleteModalModal,
  ECPAlert,
} from "ecp-design-system";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import CreateSecurityServicesForm from "./create-security-services-form/create-security-services-form";
import type {
  SecurityServicesDetailsType,
  SecurityServicesListRowType,
  SecurityServicesListType,
} from "../type/security-services-types";
import {
  fetchdetailsSecurityServices,
  fetchsecurityServicesList,
  securityServicesSingleDelete,
} from "../../../slices/security-services-slice";

import type {
  AlertType,
  DeleteMode,
  RootState,
  rowFieldType,
} from "../../common/Types/commonTypes";

const SecurityServicesList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const securityServicesList = useSelector(
    (state: RootState) =>
      state.securityServicesReducer.items.securityServicesList?.data
  );
  const securityServicesListStatus = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.status?.securityServicesListStatus
  );
  const securityServicesError = useSelector(
    (state: RootState) =>
      state.securityServicesReducer.error
  );
  const securityServicesDetails = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.items?.securityServicesDetails?.data
  );
  const sslDetailsStatus = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.status?.sslDetailsStatus
  );
  const secServcSingleDeleteStatus = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.status?.secServcSingleDeleteStatus
  );

  const secServcTypesStatus = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.status?.secServcTypesStatus
  );

  const secServcEditStatus = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.status?.secServcEditStatus
  );
  const secServcCreateStatus = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.status?.secServcCreateStatus
  );

  //accordion logic
  const [expand, setExpand] = useState<boolean>(false);

  // row data
  const [keyRows, setKeyRows] = useState<SecurityServicesListRowType[]>([]);
  // Pagination and sorting
  const [allTableData, setAllTableData] = useState<
    SecurityServicesListRowType[]
  >([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<
    SecurityServicesListRowType[]
  >([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<
    SecurityServicesListRowType[]
  >([]); // Store filtered data

  const intialValSecServiceList = {
    security_service_id: "",
    name: "",
    dns_ip: "",
    server: "",
    domain: "",
    user: "",
  };
  const intialValSecServicesDeatils = {
    id: "",
    name: "",
    description: "",
    service_type: "",
    created_at: "",
    dns_ip: "",
    server: "",
    domain: "",
    user: "",
  };
  //modal state
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteMode, setDeleteMode] = useState<string>("");
  const [selectedIdData, setSelectedIdData] =
    useState<SecurityServicesListType>(intialValSecServiceList);

  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  const [selectedRow, setSelectedRow] = useState<SecurityServicesDetailsType>(
    intialValSecServicesDeatils
  ); //for editing

      const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
      const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='manila');
      const permissionList= manilaPermissionList ? manilaPermissionList : userPermissionData;
  
      const isCreate=permissionList?.allowed_rules_grouped?.security_service?.includes("create");
      const isDelete= permissionList?.allowed_rules_grouped?.security_service?.includes("delete");
      const isExpandable=permissionList?.allowed_rules_grouped?.security_service?.includes("detail");
      const isSecurityServicesList=permissionList?.allowed_rules_grouped?.security_service?.includes("index");
      const isMainActionButton=permissionList?.allowed_rules_grouped?.security_service?.includes("update"); 
      
      const isMoreOptionsEnabled =isDelete ;
      const isSplitBtnEnable= isMainActionButton || isMoreOptionsEnabled

  //column def
  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
    },
    {
      id: "dnsIP",
      type: "text",
      disablePadding: false,
      label: "DNS IP",
    },
    {
      id: "Authentication_/_AD_server_Name",
      type: "text",
      disablePadding: false,
      label: "Authentication  / AD server Name",
    },
    {
      id: "domain",
      type: "text",
      disablePadding: false,
      label: "Domain",
    },
    {
      id: "user",
      type: "text",
      disablePadding: false,
      label: "User",
    },
    ...(isSplitBtnEnable ? [{
      id: "actionButton",
      label: "Action",
      type: "actionButton",
      isLink: false,
      disablePadding: false,
      textalign: "center",
    },] : []),
  ];
  const actionSelectType = [
    ...(isDelete ? [{
      id: "action1",
      label: Utils.translate("storage.security_services.rowActionBtn"),
      icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
      isDisabled: false,
      itemListColor: "#d32f2f",
      onClick: () => handleDialogeModalOpen("singleDelete"),
    },] : []),


  ];

  const loadingStatus =
    securityServicesListStatus === "loading" ||
    sslDetailsStatus === "loading" ||
    secServcSingleDeleteStatus === "loading" ||
    secServcTypesStatus === "loading" ||
    secServcEditStatus === "loading" ||
    secServcCreateStatus === "loading";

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
    refresh: true,
  };

  //Fetch Security Services list
  const fetchSecurityServices = async () => {
    try {
      if (securityServicesListStatus === "idle") {
        dispatch(
          fetchsecurityServicesList({
            refresh: false,
          })
        );
      } else if (
        securityServicesListStatus === "succeeded" &&
        securityServicesList
      ) {
        const formattedRows = securityServicesList?.map(
          (item: SecurityServicesListType) => ({
            id: item?.security_service_id,
            name: item?.name,
            dnsIP: item?.dns_ip,
            'Authentication_/_AD_server_Name': item?.server,
            domain: item.domain,
            user: item?.user,
            actionButton: (
              <ECPSplitButtonV2
                label={Utils.translate("storage.security_services.editRowBtn")}
                actions={actionSelectType}
                onMainBtnClick={() => {
                  setIsEditMode(true);
                  setExpand(true);
                  handleRowExpand(item.security_service_id, "edit");
                }}
                onSecondBtnClick={() => {
                  setSelectedIdData(item);
                }}
                mainBtnDisabled={!isMainActionButton}
                moreActionDisabled={!isMoreOptionsEnabled}
                disabled={!isSplitBtnEnable}
              />
            ),
          })
        );
        setKeyRows(formattedRows);
        const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
        const end = Number(start) + Number(rowsPerPage);

        setAllTableData(formattedRows);
        setKeyRows(formattedRows?.slice(start, end));
      }
    } catch (err: any) {
      showAlert(
        `${err?.status?.code} : ${err?.status?.message}` ||
        "Unexpected error loading list.",
        "error"
      );
    }
  };
  {
    isSecurityServicesList &&
      useEffect(() => {
        fetchSecurityServices();
      }, [securityServicesListStatus, securityServicesList, dispatch]);
  }
  //Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
    const end = start + rowsPerPage;
    setKeyRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  //row fields
  const fields: rowFieldType[] = useMemo(() => {
    return [
      { label: "Type", value: "service_type" },
      { label: "DNS IP", value: "dns_ip" },
      { label: "ID", value: "id" },
      { label: "Authentication  / AD server Name", value: "server" },
      { label: "Created At", value: "created_at" },
      { label: "Domain", value: "domain" },
      { label: "Description", value: "description" },
      { label: "User", value: "user" },
    ];
  }, []);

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

  //SetExpand for security details
  const handleRowExpand = useCallback(
    async (rowId: string | number, type?: string) => {
      if (!rowId) {
        return;
      }
      if (isEditMode) {
        setIsEditMode(false);
        setExpand(false);
      } else if (securityServicesDetails?.core?.id === rowId) {
        if (type == "edit") {
          setSelectedRow(securityServicesDetails?.core);
        }
        return;
      }

      const id = String(rowId);
      try {
        const res = await dispatch(fetchdetailsSecurityServices(id)).unwrap();
        if (type == "edit") {
          setSelectedRow(res?.data?.core);
        }
      } catch (err: any) {
        showAlert(
          `${err?.status?.code} : ${err?.status?.message}` ||
          "Unexpected error loading details.",
          "error"
        );
      }
    },
    [sslDetailsStatus, securityServicesDetails, isEditMode, secServcEditStatus]
  );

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
  const doRefresh = () => {
    dispatch(fetchsecurityServicesList(requestParam));
  };

  //row single delete logic
  const handleSingleDelete = async () => {
    if (!selectedIdData.security_service_id) return;
    try {
      const res = await dispatch(
        securityServicesSingleDelete(selectedIdData?.security_service_id)
      ).unwrap();
      doRefresh();
      showAlert(`${res?.status?.message}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details}`
          : "Unable to delete",
        "error"
      );
    } finally {
      handleDialogeModalClose();
      setSelectedIdData(intialValSecServiceList);
    }
  };

  //scroll to top
  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);

  if (securityServicesListStatus === 'failed') return <div>Error: {securityServicesError}</div>;

  return (
    <>
      {/* breadcrumb */}
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/storage/alpha-file-storage/Security Services"
          onNavigate={(path: string) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {!loadingStatus && alert.message && (
        <ECPGrid size={5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
          />
        </ECPGrid>
      )}

      {/* Accordion */}
      <ECPGrid size={12}>
        {isCreate &&
          <div style={{ marginBottom: "16px" }}>
            <ECPAccordian
              expanded={expand}
              handleExpand={() => setExpand((prev) => !prev)}
              title={
                isEditMode
                  ? Utils.translate(
                    "storage.security_services.accordionEditTitle"
                  )
                  : Utils.translate("storage.security_services.accordionTitle")
              }
              leftIcon={isEditMode ? "edit" : "add"}
            >
              <CreateSecurityServicesForm
                edit={isEditMode}
                setEdit={setIsEditMode}
                setExpand={setExpand}
                showAlert={showAlert}
                rowData={selectedRow}
                doRefresh={doRefresh}
              />
            </ECPAccordian>
          </div>
        }
      </ECPGrid>
      {/* loader */}
      <ECPBackdrop open={loadingStatus} />
      {/* table search */}
      <ECPGrid size={12}>
        {isSecurityServicesList &&
          <ECPTableSearch
            columns={columns?.filter(
              (col) => col.id !== "actionButton" && col.type !== "actionButton"
            )}
            data={keyRows}
            label="Columns"
            allowEmpty={false}
            onFilter={getSearchDetail}
          />
        }
      </ECPGrid>

      {/* table list */}
      <ECPGrid size={12}>
        {isSecurityServicesList && <ECPTable
          columns={columns}
          rows={keyRows}
          showRefreshButton={true}
          showExpandableRow={isExpandable}
          onRowExpand={handleRowExpand}
          expandableFields={fields}
          expandedDetails={securityServicesDetails?.core}
          doRefresh={doRefresh}
          actionType="action"
          rowBtnLabel="Action"
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0
              ? filteredData?.length
              : securityServicesList?.length
          }
          pageSize={Utils?.constants?.pageSize}
        />
        }

      </ECPGrid>

      {/* Modals */}
      {/* delete lev 1*/}
      <TypeDeleteModal
        isOpen={
          deleteMode === "singleDelete" &&
          dialogType === "delete_type" &&
          openModal
        }
        deleteItem={selectedIdData?.name}
        handleModalClose={handleDialogeModalClose}
        handleModalOpen={setDialogType}
      />
      <ConfirmDeleteModalModal
        isOpen={
          deleteMode === "singleDelete" &&
          dialogType === "delete_confirm" &&
          openModal
        }
        handleDelete={handleSingleDelete}
        handleModalClose={handleDialogeModalClose}
      />
    </>
  );
};

export default SecurityServicesList;
