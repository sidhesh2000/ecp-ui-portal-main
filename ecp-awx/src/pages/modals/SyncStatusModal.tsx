// @ts-nocheck
import React from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTypography,
  ECPButton,
} from "ecp-design-system";

interface SyncStatusModalProps {
  open: boolean;
  syncStatus: any;
  syncStdout: any;
  onClose: () => void;
}

export default function SyncStatusModal({
  open,
  syncStatus,
  syncStdout,
  onClose,
}: SyncStatusModalProps) {
  return (
    <ECPDialog
      open={open}
      onClose={onClose}
      title="Sync Status"
      maxWidth="md"
      body={
        <ECPBox sx={{ padding: "16px 8px" }}>
          {syncStatus && (
            <ECPGrid container spacing={2} sx={{ mb: 2 }}>
              <ECPGrid size={6}>
                <ECPTypography variant="body2" sx={{ fontWeight: 500 }}>
                  Status:
                </ECPTypography>
                <ECPTypography variant="body2">{syncStatus.status || "-"}</ECPTypography>
              </ECPGrid>
              <ECPGrid size={6}>
                <ECPTypography variant="body2" sx={{ fontWeight: 500 }}>
                  Failed:
                </ECPTypography>
                <ECPTypography variant="body2">{syncStatus.failed ? "Yes" : "No"}</ECPTypography>
              </ECPGrid>
              <ECPGrid size={6}>
                <ECPTypography variant="body2" sx={{ fontWeight: 500 }}>
                  Started:
                </ECPTypography>
                <ECPTypography variant="body2">
                  {syncStatus.started ? new Date(syncStatus.started).toLocaleString() : "-"}
                </ECPTypography>
              </ECPGrid>
              <ECPGrid size={6}>
                <ECPTypography variant="body2" sx={{ fontWeight: 500 }}>
                  Finished:
                </ECPTypography>
                <ECPTypography variant="body2">
                  {syncStatus.finished ? new Date(syncStatus.finished).toLocaleString() : "-"}
                </ECPTypography>
              </ECPGrid>
            </ECPGrid>
          )}
          {syncStdout && (
            <ECPBox
              sx={{
                p: 2,
                border: "1px solid #E0E0E0",
                borderRadius: "4px",
                backgroundColor: "#F9F9F9",
                maxHeight: "400px",
                overflow: "auto",
              }}
            >
              <pre style={{ whiteSpace: "pre-wrap", fontSize: "12px" }}>
                {syncStdout.stdout || "No output available"}
              </pre>
            </ECPBox>
          )}
          <ECPBox sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
            <ECPButton variant="outlined" label="Close" onClick={onClose} />
          </ECPBox>
        </ECPBox>
      }
    />
  );
}
