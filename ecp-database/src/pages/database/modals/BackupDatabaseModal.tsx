// @ts-nocheck
import { useState, useEffect } from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTextField,
  ECPAutocomplete,
  ECPTypography,
  ECPButton,
  ECPMuiIcon,
} from "ecp-design-system";

interface BackupDatabaseModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (payload: { name: string; instanceId: string; description?: string; parentBackupId?: string; swift_container_name?: string }) => void;
  instanceName?: string;
  instanceId?: string;
  instanceOptions?: { label: string; value: string }[];
  parentBackupOptions?: { label: string; value: string }[];
  loading?: boolean;
}

export default function BackupDatabaseModal({
  open,
  onClose,
  onConfirm,
  instanceName = "",
  instanceId = "",
  instanceOptions = [],
  parentBackupOptions = [],
  loading = false,
}: BackupDatabaseModalProps) {
  const [name, setName] = useState<string>("");
  const [selectedInstance, setSelectedInstance] = useState<any>(null);
  const [description, setDescription] = useState<string>("");
  const [selectedParentBackup, setSelectedParentBackup] = useState<any>(null);
  const [swiftContainerName, setSwiftContainerName] = useState<string>("");

  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
      setSelectedParentBackup(null);
      setSwiftContainerName("");
      if (instanceId && instanceName) {
        setSelectedInstance({ label: instanceName, value: instanceId });
      } else {
        setSelectedInstance(null);
      }
    }
  }, [open, instanceId, instanceName]);

  const handleSubmit = () => {
    const instId = selectedInstance?.value || instanceId;
    if (!name || !instId) return;
    onConfirm({
      name,
      instanceId: instId,
      description,
      parentBackupId: selectedParentBackup?.value,
      swift_container_name: swiftContainerName,
    });
  };

  return (
    <ECPDialog open={open}  sx={{
                    '& .MuiPaper-root': {
                        width: '40rem',
                        height:'25rem',
                        maxWidth: '70vw',
                        borderRadius: '8px',
                        pb: '6px',
                    },
                }}  onClose={onClose} title="Backup Database" body={ <ECPBox sx={{ padding: "16px 8px" }}>
        <ECPGrid container spacing={1}>
          {/* Form Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ marginBottom: "2px" }}>
              <ECPTextField
                label="Name *"
                variant="outlined"
                size="small"
                fullWidth
                value={name}
                onChange={(e: any) => setName(e.target.value)}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "2px" }}>
              {instanceId ? (
                <ECPTextField
                  label="Database Instance *"
                  variant="outlined"
                  size="small"
                  fullWidth
                  disabled
                  value={instanceName || instanceId}
                  sx={{
                    "& .MuiInputBase-input.Mui-disabled": {
                      backgroundColor: "#f5f5f5",
                      WebkitTextFillColor: "#333",
                    },
                  }}
                />
              ) : (
                <ECPAutocomplete
                  label="Database Instance *"
                  placeholder="Select database instance"
                  size="small"
                  fullWidth
                  options={instanceOptions}
                  value={selectedInstance}
                  onChange={(_e: any, val: any) => setSelectedInstance(val)}
                  textFieldProps={{
                    fullWidth: true,
                    sx: {
                      "& .MuiAutocomplete-inputRoot": {
                        minHeight: "40px",
                        padding: "4px 12px",
                      },
                    },
                  }}
                  renderOption={(props: any, option: any) => (
                    <li {...props} title={option?.label || ""}>
                      <ECPBox className="datastore-option">
                        <ECPTypography variant="body2">{option?.label}</ECPTypography>
                      </ECPBox>
                    </li>
                  )}
                  renderInput={(params: any) => (
                    <ECPTextField {...params} label="Database Instance *" placeholder="Select database instance" />
                  )}
                />
              )}
            </ECPBox>

            <ECPBox sx={{ marginBottom: "2px" }}>
              <ECPTextField
                label="Description"
                variant="outlined"
                size="small"
                fullWidth
                value={description}
                onChange={(e: any) => setDescription(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <ECPMuiIcon iconName="HelpOutline" sx={{ fontSize: "16px", color: "#666", marginLeft: "4px" }} />
                  ),
                }}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "2px" }}>
              <ECPAutocomplete
                label="Parent Backup"
                placeholder="Select parent backup"
                size="small"
                fullWidth
                options={parentBackupOptions}
                value={selectedParentBackup}
                onChange={(_e: any, val: any) => setSelectedParentBackup(val)}
                textFieldProps={{
                  fullWidth: true,
                  sx: {
                    "& .MuiAutocomplete-inputRoot": {
                      minHeight: "40px",
                      padding: "4px 12px",
                    },
                  },
                }}
                renderOption={(props: any, option: any) => (
                  <li {...props} title={option?.label || ""}>
                    <ECPBox className="datastore-option">
                      <ECPTypography variant="body2">{option?.label}</ECPTypography>
                    </ECPBox>
                  </li>
                )}
                renderInput={(params: any) => (
                  <ECPTextField
                    {...params}
                    label="Parent Backup"
                    placeholder="Select parent backup"
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {params.InputProps?.endAdornment}
                          <ECPMuiIcon iconName="HelpOutline" sx={{ fontSize: "16px", color: "#666", marginLeft: "4px" }} />
                        </>
                      ),
                    }}
                  />
                )}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "2px" }}>
              <ECPTextField
                label="Swift Container Name"
                placeholder="Swift container name"
                variant="outlined"
                size="small"
                fullWidth
                value={swiftContainerName}
                onChange={(e: any) => setSwiftContainerName(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <ECPMuiIcon iconName="InfoOutlined" sx={{ fontSize: "16px", color: "#666", marginLeft: "4px" }} />
                  ),
                }}
              />
            </ECPBox>
          </ECPGrid>

          {/* Note Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ paddingLeft: "12px", paddingTop: "8px" }}>
              <ECPTypography variant="body2" sx={{ color: "#333333", marginBottom: "12px" }}>
                Specify the details for the database backup.
              </ECPTypography>
              <ECPTypography variant="body2" sx={{ color: "#333333" }}>
                You can perform an incremental backup by specifying a parent backup. <b>However</b>, not all databases support incremental backups in which case this operation will result in an error.
              </ECPTypography>
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
<ECPGrid size={12}>
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A", marginTop: "0.25rem" }}>
                <b>Please note:</b> The object-storage container used to store database backups.
              </ECPTypography>
            </ECPGrid>
        {/* Buttons */}
        <ECPBox
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "24px",
            paddingTop: "12px",
            borderTop: "1px solid #E0E0E0",
          }}
        >
          <ECPButton
            variant="outlined"
            label="Cancel"
            onClick={onClose}
            sx={{
              backgroundColor: 'white',
              color: '#003560',
              fontWeight: '500',
              fontSize: '0.8rem',
              padding: '4px 10px',
            }}
          />
          <ECPButton
            variant="contained"
            label="Backup"
            disabled={!name || (!instanceId && !selectedInstance) || loading}
            onClick={handleSubmit}
          />
        </ECPBox>
      </ECPBox>} maxWidth="md">
     
    </ECPDialog>
  );
}
