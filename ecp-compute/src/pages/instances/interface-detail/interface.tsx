import { useEffect, useState, useCallback } from "react";
import { ECPTable, ECPGrid, ECPSplitButtonV2, ECPAlert, ECPBox, ECPBackdrop } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { Utils, sortTableData } from "ecp-utils-lib";
import { fetchInterfaceList } from "../../../slices/interface-slice";
import { resetInstanceAction } from "../../../slices/instance-action-slice";
import { useNavigate } from "react-router-dom";
import EditSecurityGroupModal from "../modal/edit-security-group/edit-security-group-modal";
import './interface.scss'

type Props = {
  instanceId: string;
  securityGroups?: any[];
  customActions?: any[];
};
const InstanceInterfaces = ({ instanceId, securityGroups, customActions }: Props) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  type RootState = ReturnType<typeof store.getState>;
  const interfaces = useSelector(
    (state: RootState) => state.computeInterfaceReducer.items?.data
  );
  const status = useSelector(
    (state: RootState) => state?.computeInterfaceReducer.status
  );

  //permission-checklist
  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionList = computePermissionList ? computePermissionList : userPermissionData;

  const isInterfaceList = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-attach-interfaces:list");
  const isSecurityGroupAdd = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-security-groups:add");
  const isSecurityGroupUpdate = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-security-groups:update");
  const isSecurityGroupRemove = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-security-groups:remove");

  const isEditSecurityGroup = isSecurityGroupAdd || isSecurityGroupUpdate || isSecurityGroupRemove;

  //neutron permission-checklist for edit port
  const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
  const neutronUserPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
  const neutronPermissionCheckList = neutronPermissionList ? neutronPermissionList : neutronUserPermissionData;

  const isUpdatePort = neutronPermissionCheckList?.allowed_rules?.includes("update_port");


  const [allTableData, setAllTableData] = useState<any>([]);
  const [InterfacesData, SetInterfacesData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);

  // Edit security group modal state
  const [editSecurityGroupModal, setEditSecurityGroupModal] = useState<boolean>(false);
  const [selectedInterface, setSelectedInterface] = useState<any>(null);

  // Alert state
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' | null }>({ message: "", type: null });

  // Loading state
  const [loadingOperation, setLoadingOperation] = useState<string>('');


  const requiredActions = ["edit_security_groups"];

  const editSecurityPresent = requiredActions.every(action =>
    customActions?.includes(action)
  );

  const handleAlert = useCallback(
    (message: string | any, type: any) => {
      const safeMessage = typeof message === 'string' ? message :
        message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      setAlert({ message: safeMessage, type });
    },
    []
  );

  // Clear alert after 5 seconds
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (alert && alert.message && alert.message !== "") {
      if (alert.type === "success") {
        timer = setTimeout(() => {
          setAlert({ message: "", type: null });
          dispatch(resetInstanceAction());
        }, 5000);
      }
      else if (alert.type === "error") {
        timer = setTimeout(() => {
          setAlert({ message: "", type: null });
        }, 60000)
      }

      return () => {
        clearTimeout(timer);
      };
    }
  }, [alert.message, alert.type]);

  const getActionSelectType = useCallback((list: any) => {
    const actions = [

      {
        id: "Edit Port",
        label: "Edit Port",
        isDisabled: !isUpdatePort,
        onClick: () => navigate(`/network/networks/${list?.network_id}`, {
          state: {
            name: list?.name,
            activeTab: 'ports',
            interfacePortId: list?.port_id,
            openFrom: 'interface',
          },
        }),
      },
    ];

    return actions;
  }, [isUpdatePort]); // Include isUpdatePort in dependencies

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: Utils.translate("compute.interface.name"),
      isLink: true,
      link: "#",
    },
    {
      id: "network",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.interface.network"),
    },
    {
      id: "fixed_ips",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.interface.fixedIps"),
      width: "200px",
    },
    {
      id: "mac_address",
      type: "text",
      disablePadding: true,
      label: Utils.translate("compute.interface.macAddress"),
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.interface.state"),
    },
    {
      id: "admin_state",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.interface.adminState"),
    },
    {
      id: "actionButton",
      type: "actionButton",
      disablePadding: false,
      label: "Actions",
    },
  ];

  useEffect(() => {
    if (status === "idle" && isInterfaceList) {
      setLoadingOperation('Loading...');
      dispatch(fetchInterfaceList({ instanceId }));
    } else if (status === "succeeded") {
      setLoadingOperation(''); // Clear loading
    } else if (status === "failed") {
      setLoadingOperation(''); // Clear loading on error
    }
  }, [instanceId, status, dispatch]);

  useEffect(() => {
    if (status === "succeeded" && interfaces) {
      const interfacesList = interfaces?.map((list: any) => {
        return {
          id: list?.port_id,
          port_id: list?.port_id, // Preserve original port_id
          name: list?.name,
          network: list?.network,
          status: list?.status,
          admin_state: list?.admin_state,
          mac_address: list?.mac_address,
          fixed_ips: list?.fixed_ips,
          actionButton: (
            <ECPSplitButtonV2
              label={editSecurityPresent ? 'EDIT SECURITY GROUPS' : <span style={{ opacity: 0.3 }}>EDIT SECURITY GROUPS</span>}
              actions={getActionSelectType(list)}
              onMainBtnClick={() => {
                setSelectedInterface({
                  ...list,
                  id: list?.port_id,
                  port_id: list?.port_id,
                  name: list?.name
                });
                if (editSecurityPresent) {
                  setEditSecurityGroupModal(true);
                }
              }}

              mainBtnDisabled={!isEditSecurityGroup}
              moreActionDisabled={!isUpdatePort}
            />
          ),
        };
      });
      setAllTableData(interfacesList);
      // Initial page data will be set by the pagination useEffect
    }
  }, [interfaces, status, isUpdatePort]); // Added isUpdatePort to re-render when permission changes

  useEffect(() => {
    // Slice data for current page
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    SetInterfacesData(allTableData?.slice(start, end));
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
      SetInterfacesData(paginated);
      return setAllTableData(sorted);
    }
  };

  const doClickCellLink = (rowInfo: any, _column: any) => {
    navigate(`/network/networks/ports/details/${rowInfo.id}`, {
      state: { name: rowInfo.name },
    });
  };

  return (
    <>
      <ECPBackdrop
        statusText={loadingOperation || 'Loading...'}
        open={status === 'loading' || loadingOperation !== '' ? true : false}
      />

      <ECPGrid size={12}>
        <ECPBox className='interface-container'>
          {/* Alert above table */}
          {alert?.message && alert.message !== "" && (
            <ECPGrid size={12} sx={{ mb: 2 }}>
              <ECPAlert
                severity={alert?.type || "info"}
                message={alert?.message}
                showCloseButton={false}
              />
            </ECPGrid>
          )}
          {isInterfaceList &&
            <ECPTable
              columns={columns}
              rows={InterfacesData}
              showCheckBox={false}
              showEditButton={false}
              showActionButton={false}
              showRowDeleteButton={false}
              doClickCellLink={doClickCellLink}
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={pageNumber}
              perPage={rowsPerPage}
              totalItem={allTableData?.length}
              pageSize={Utils?.constants?.pageSize}
            />
          }
        </ECPBox>
      </ECPGrid>

      <EditSecurityGroupModal
        isOpen={editSecurityGroupModal}
        handleModalClose={() => {
          setEditSecurityGroupModal(false);
          setSelectedInterface(null);
        }}
        instanceId={instanceId}
        instanceName={selectedInterface?.name}
        portId={selectedInterface?.port_id || selectedInterface?.id}
        currentSecurityGroups={securityGroups?.map((sg: any) => {
          return sg.security_group_id || sg.id || sg.uuid || sg.name;
        }) || []}
        onAlert={handleAlert}
      />
    </>
  );
};

export default InstanceInterfaces;
