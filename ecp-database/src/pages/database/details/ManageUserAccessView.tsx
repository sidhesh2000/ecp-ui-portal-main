// @ts-nocheck
import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  ECPBox,
  ECPGrid,
  ECPBreadcrumb,
  ECPDivider,
  ECPTypography,
  ECPButton,
  ECPTable,
  ECPAlert,
  ECPBackdrop,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchDbInstanceUserAccess,
  grantDbUserAccess,
  revokeDbUserAccess,
  fetchDbInstanceDatabases,
} from "../../../slices/db-instance-slice";
import type { RootState } from "../type/db-instance-types";

export default function ManageUserAccessView() {
  const { id: instanceId, userName } = useParams<{ id: string; userName: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const userHost = location.state?.userHost || "%";

  const userAccessData = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.userAccess
  );
  const userAccessStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.userAccessStatus
  );

  const databasesData = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.databases
  );

  const [alert, setAlert] = useState<{ message: string; type: "success" | "error" | null }>({
    message: "",
    type: null,
  });
  const [actionLoading, setActionLoading] = useState(false);

  const loadAccessData = async () => {
    if (instanceId && userName) {
      try {
        await dispatch(fetchDbInstanceUserAccess({ instanceId, userName }));
        await dispatch(fetchDbInstanceDatabases(instanceId));
      } catch (err: any) {
        setAlert({
          message: err?.message || "Failed to fetch database access list",
          type: "error",
        });
      }
    }
  };

  useEffect(() => {
    loadAccessData();
  }, [instanceId, userName, dispatch]);

  const handleGrantAccess = async (databaseName: string) => {
    if (!instanceId || !userName) return;
    setActionLoading(true);
    try {
      const res: any = await dispatch(
        grantDbUserAccess({
          instanceId,
          userName,
          userHost,
          databaseName,
        })
      );
      if (res?.error) throw res.payload || res.error;
      setAlert({ message: `Access granted for ${databaseName}`, type: "success" });
      loadAccessData();
    } catch (err: any) {
      setAlert({
        message: typeof err === "string" ? err : err?.message || "Failed to grant access",
        type: "error",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeAccess = async (databaseName: string) => {
    if (!instanceId || !userName) return;
    setActionLoading(true);
    try {
      const res: any = await dispatch(
        revokeDbUserAccess({
          instanceId,
          userName,
          userHost,
          databaseName,
        })
      );
      if (res?.error) throw res.payload || res.error;
      setAlert({ message: `Access revoked for ${databaseName}`, type: "success" });
      loadAccessData();
    } catch (err: any) {
      setAlert({
        message: typeof err === "string" ? err : err?.message || "Failed to revoke access",
        type: "error",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const dbList = userAccessData?.databases || userAccessData?.data || databasesData?.data || databasesData || [];

  const tableColumns = [
    { id: "name", label: "Name", type: "text", disablePadding: false },
    { id: "accessible", label: "Accessible", type: "text", disablePadding: false },
    { id: "actionButton", label: "Actions", type: "actionButton", disablePadding: false, textalign: "center" },
  ];

  /**
   * The API returns "accessible" as the STRING "Yes"/"No" (see sample
   * response: { name: "aswini-db", accessible: "No" }) - not a boolean.
   *
   * The previous code did:
   *   const isAccessible = db?.accessible ?? db?.granted ?? false;
   * `??` only falls back when the value is null/undefined. The string
   * "No" is neither, so isAccessible became the string "No" itself,
   * which is truthy in JS - so the table always rendered "Yes" and
   * showed the wrong action button (Revoke instead of Grant).
   *
   * This normalizes strings ("Yes"/"No"), booleans, and numbers (1/0)
   * into a real boolean.
   */
  const parseAccessible = (value: any): boolean => {
    if (typeof value === "string") {
      return value.trim().toLowerCase() === "yes";
    }
    if (typeof value === "number") {
      return value === 1;
    }
    return Boolean(value);
  };

  const tableRows = dbList.map((db: any) => {
    const rawAccessible = db?.accessible ?? db?.granted;
    const isAccessible = parseAccessible(rawAccessible);
    const dbName = typeof db === "string" ? db : db.name || db.database_name;
    return {
      id: dbName,
      name: dbName,
      accessible: isAccessible ? "Yes" : "No",
      actionButton: isAccessible ? (
        <ECPButton
          variant="outlined"
          sx={{ borderColor: "#666", color: "#333" }}
          label="Revoke Access"
          disabled={actionLoading}
          onClick={() => handleRevokeAccess(dbName)}
        />
      ) : (
        <ECPButton
          variant="outlined"
          label="Grant Access"
          disabled={actionLoading}
          onClick={() => handleGrantAccess(dbName)}
        />
      ),
    };
  });

  return (
    <>
      <ECPBackdrop open={userAccessStatus === "loading" || actionLoading} />

      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname={`/database/${instanceId}/user-access`}
          onNavigate={(path: string) => navigate(`/database/instance-lists/${instanceId}`)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {alert.message && (
        <ECPGrid size={12}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton
            onClose={() => setAlert({ message: "", type: null })}
          />
        </ECPGrid>
      )}

      {/* Header */}
      <ECPGrid size={12}>
        <ECPTypography variant="h4" sx={{ fontSize: "28px", fontWeight: 400, color: "#2c3e50", margin: "16px 0 12px" }}>
          Database Access for: {userName}@{userHost}
        </ECPTypography>
        <ECPTypography variant="body2" sx={{ color: "#666", marginBottom: "16px" }}>
          Displaying {tableRows.length} items
        </ECPTypography>
      </ECPGrid>

      {/* Table */}
      <ECPGrid size={12}>
        <ECPTable
          columns={tableColumns}
          rows={tableRows}
          showRefreshButton={false}
          showActionButton={false}
          showCheckBox={false}
          emptyMessage="No databases found."
        />
      </ECPGrid>
    </>
  );
}