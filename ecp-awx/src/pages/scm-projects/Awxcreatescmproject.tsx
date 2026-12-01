// @ts-nocheck
import React, { useEffect, useRef, useState } from "react";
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
  createAwxScmProject,
  resetScmProjectsPageStatus,
} from "../../slices/awx-scm-projects-slice";
import { fetchAwxProjectOrganization } from "../../slices/awx-inventory-slice";

const EMPTY_FORM = {
  name: "",
  description: "",
  scm_url: "",
  scm_branch: "",
  scm_refspec: "",
  scm_credential_id: "",
  scm_clean: false,
  scm_delete_on_update: false,
  scm_update_on_launch: false,
  allow_override: false,
};

// Builds the POST /awx/projects payload from the form state
const buildPayload = (form: typeof EMPTY_FORM) => {
  const payload: any = {
    name: form.name.trim(),
    description: form.description.trim(),
    scm_url: form.scm_url.trim(),
    scm_branch: form.scm_branch.trim(),
    scm_refspec: form.scm_refspec.trim(),
    scm_clean: form.scm_clean,
    scm_delete_on_update: form.scm_delete_on_update,
    scm_update_on_launch: form.scm_update_on_launch,
    allow_override: form.allow_override,
  };
  if (String(form.scm_credential_id).trim() !== "") {
    payload.scm_credential_id = Number(form.scm_credential_id);
  }
  return payload;
};

const CheckField = ({ label, helper, checked, onChange }: any) => (
  <label
    style={{
      display: "flex",
      alignItems: "flex-start",
      gap: 8,
      fontSize: 13,
      color: "#1A1A1A",
      cursor: "pointer",
    }}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      style={{ marginTop: 3 }}
    />
    <span>
      <b>{label}</b>
      <br />
      <span style={{ color: "#666" }}>{helper}</span>
    </span>
  </label>
);

export const AwxCreateScmProject: React.FC = () => {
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
    (state: RootState) => state?.awxScmProjectsReducer?.status?.createScmProjectStatus
  );
  const selectedProject = useSelector(
    (state: RootState) => state?.loginReducer?.items?.selected_project
  );

  // Form State
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error" | "info" | undefined;
  }>({ message: "", type: undefined });
  const alertTimer = useRef<any>(null);
  const redirectTimer = useRef<any>(null);

  // Success/info auto-dismiss after 5s, errors after 60s
  const showAlert = (message: string, type: "success" | "error" | "info" = "info") => {
    if (alertTimer.current) clearTimeout(alertTimer.current);
    setAlert({ message, type });
    alertTimer.current = setTimeout(
      () => setAlert({ message: "", type: undefined }),
      type === "error" ? 60000 : 5000
    );
  };

  useEffect(() => {
    dispatch(fetchAwxProjectOrganization());
    return () => {
      if (alertTimer.current) clearTimeout(alertTimer.current);
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, [dispatch]);

  const updateField = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const isFormValid = form.name.trim() !== "" && form.scm_url.trim() !== "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showAlert("Project name is required", "error");
      return;
    }
    if (!form.scm_url.trim()) {
      showAlert("SCM URL is required", "error");
      return;
    }

    try {
      const res: any = await dispatch(createAwxScmProject(buildPayload(form)));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to create SCM project";
        throw new Error(errorMsg);
      }
      showAlert("SCM project created successfully", "success");
      redirectTimer.current = setTimeout(() => {
        navigate("/iac/scm-projects");
      }, 1000);
    } catch (err: any) {
      showAlert(err?.message || "Failed to create SCM project", "error");
    } finally {
      dispatch(resetScmProjectsPageStatus());
    }
  };

  return (
    <ECPBox sx={{ padding: "0px 15px 15px 25px", width: "100%" }}>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBox sx={{ display: "flex", alignItems: "center", padding: "15px 6px 8px 6px" }}>
          <ECPTypography sx={{ color: "#8A8A8A", fontSize: "14px" }}>
            IAC&nbsp;/&nbsp;SCM Projects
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
              Create SCM Project
            </ECPTypography>

            <form onSubmit={handleSubmit}>
              <ECPGrid container spacing={2}>
                <ECPGrid size={12}>
                  <ECPTextField
                    label="Project Name *"
                    placeholder="Enter unique project name"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={form.name}
                    onChange={(e: any) => updateField("name", e.target.value)}
                    required
                  />
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPTextField
                    label="Description"
                    placeholder="Enter project description (optional)"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={form.description}
                    onChange={(e: any) => updateField("description", e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPTextField
                    label="SCM URL *"
                    placeholder="https://github.com/org/repo.git"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={form.scm_url}
                    onChange={(e: any) => updateField("scm_url", e.target.value)}
                    required
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    label="SCM Branch"
                    placeholder="main"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={form.scm_branch}
                    onChange={(e: any) => updateField("scm_branch", e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    label="SCM Refspec"
                    placeholder="Optional refspec"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={form.scm_refspec}
                    onChange={(e: any) => updateField("scm_refspec", e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    label="SCM Credential ID"
                    placeholder="Optional credential ID"
                    variant="outlined"
                    size="small"
                    type="number"
                    fullWidth
                    value={form.scm_credential_id}
                    onChange={(e: any) => updateField("scm_credential_id", e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={6} />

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
                    value={loadingOrg ? "Loading..." : projectOrg?.awx_organization_name || "-"}
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <CheckField
                    label="Clean"
                    helper="Remove local modifications before each update"
                    checked={form.scm_clean}
                    onChange={(v: boolean) => updateField("scm_clean", v)}
                  />
                </ECPGrid>
                <ECPGrid size={6}>
                  <CheckField
                    label="Delete on update"
                    helper="Delete the local repository before each update"
                    checked={form.scm_delete_on_update}
                    onChange={(v: boolean) => updateField("scm_delete_on_update", v)}
                  />
                </ECPGrid>
                <ECPGrid size={6}>
                  <CheckField
                    label="Update on launch"
                    helper="Refresh the project before every job that uses it"
                    checked={form.scm_update_on_launch}
                    onChange={(v: boolean) => updateField("scm_update_on_launch", v)}
                  />
                </ECPGrid>
                <ECPGrid size={6}>
                  <CheckField
                    label="Allow branch override"
                    helper="Let job templates use a different branch or revision"
                    checked={form.allow_override}
                    onChange={(v: boolean) => updateField("allow_override", v)}
                  />
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPTypography sx={{ fontSize: "13px", color: "#666" }}>
                    IAC organization is resolved automatically by the backend from the
                    authenticated Keystone project.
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
                      onClick={() => navigate("/iac/scm-projects")}
                    />
                    <ECPButton
                      type="submit"
                      variant="contained"
                      label={createStatus === "loading" ? "CREATING..." : "CREATE PROJECT"}
                      disabled={!isFormValid || createStatus === "loading"}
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

export default AwxCreateScmProject;