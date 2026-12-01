// @ts-nocheck
import React, { useEffect, useState } from "react";
import {
  ECPAlert,
  ECPBox,
  ECPBreadcrumb,
  ECPButton,
  ECPDivider,
  ECPGrid,
  ECPPaper,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  createAwxInventory,
  fetchAwxProjectOrganization,
  resetInventoryPageStatus,
} from "../../slices/awx-inventory-slice";

export const AwxCreateInventory: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const projectOrg = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.projectOrganization
  );
  const loadingOrg = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.projectOrgStatus === "loading"
  );
  const createStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.createInventoryStatus
  );
  const selectedProject = useSelector(
    (state: RootState) => state?.loginReducer?.items?.selected_project
  );

  // Form State
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [alert, setAlert] = useState<{ message: string; type: "success" | "error" | "info" | undefined }>({
    message: "",
    type: undefined,
  });

  const showAlert = (message: string, type: "success" | "error" | "info" = "info") => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: "", type: undefined }), 6000);
  };

  useEffect(() => {
    dispatch(fetchAwxProjectOrganization());
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showAlert("Inventory name is required", "error");
      return;
    }

    try {
      const res = await dispatch(
        createAwxInventory({
          name: name.trim(),
          description: description.trim(),
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to create inventory";
        throw new Error(errorMsg);
      }
      showAlert("Inventory created successfully", "success");
      setTimeout(() => {
        navigate("/iac/inventories");
      }, 1000);
    } catch (err: any) {
      showAlert(err?.message || "Failed to create inventory", "error");
    } finally {
      dispatch(resetInventoryPageStatus());
    }
  };

  return (
    <ECPBox sx={{ padding: "0px 15px 15px 25px", width: "100%" }}>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBox sx={{ display: "flex", alignItems: "center", padding: "15px 6px 8px 6px" }}>
          <ECPTypography sx={{ color: "#8A8A8A", fontSize: "14px" }}>
            IAC&nbsp;/&nbsp;Inventories
          </ECPTypography>
        </ECPBox>
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {alert.message && (
        <ECPGrid size={8} sx={{ my: 1 }}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      {/* Page Content Form */}
      <ECPGrid container spacing={3} sx={{ mt: 1 }}>
        <ECPGrid size={8}>
          <ECPPaper sx={{ p: 3, borderRadius: "8px", border: "1px solid #E2E8F0" }}>
            <ECPTypography
              sx={{
                fontSize: "18px",
                fontWeight: 600,
                color: "#1A1A1A",
                mb: 2,
                fontFamily: "poppins !important",
              }}
            >
              Create Inventory
            </ECPTypography>

            <form onSubmit={handleSubmit}>
              <ECPGrid container spacing={2}>
                <ECPGrid size={12}>
                  <ECPTextField
                    label="Inventory Name *"
                    placeholder="Enter unique inventory name"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={name}
                    onChange={(e: any) => setName(e.target.value)}
                    required
                  />
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPTextField
                    label="Description"
                    placeholder="Enter inventory description (optional)"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={description}
                    onChange={(e: any) => setDescription(e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    label="Keystone Project"
                    variant="outlined"
                    size="small"
                    fullWidth
                    disabled
                    value={selectedProject?.name || "-"}
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    label="IAC Organization"
                    variant="outlined"
                    size="small"
                    fullWidth
                    disabled
                    value={
                      loadingOrg
                        ? "Loading..."
                        : projectOrg?.awx_organization_name || "-"
                    }
                  />
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPTypography sx={{ fontSize: "13px", color: "#666" }}>
                    IAC organization is resolved automatically by the backend from the authenticated Keystone project.
                  </ECPTypography>
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPBox
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "12px",
                      mt: 2,
                    }}
                  >
                    <ECPButton
                      variant="outlined"
                      label="CANCEL"
                      onClick={() => navigate("/iac/inventories")}
                    />
                    <ECPButton
                      type="submit"
                      variant="contained"
                      label={createStatus === "loading" ? "CREATING..." : "CREATE INVENTORY"}
                      disabled={!name.trim() || createStatus === "loading"}
                      sx={{
                        fontSize: "0.8rem",
                        background: "#0081A7",
                        color: "white",
                        padding: "6px 12px",
                        borderRadius: "4px",
                        "&:hover": { background: "#006b87" },
                      }}
                    />
                  </ECPBox>
                </ECPGrid>
              </ECPGrid>
            </form>
          </ECPPaper>
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
};

export default AwxCreateInventory;
