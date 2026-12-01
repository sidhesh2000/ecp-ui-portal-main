// @ts-nocheck
import { useState, useEffect } from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTypography,
  ECPButton,
  ECPDivider,
} from "ecp-design-system";

interface PromoteReplicaModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  promoteDetails?: {
    current_replica: {
      id: string;
      name: string;
      host: string;
      status: string;
    };
    current_replica_source: {
      id: string;
      name: string;
      host: string;
      status: string;
    };
  };
  loading?: boolean;
}

export default function PromoteReplicaModal({
  open,
  onClose,
  onConfirm,
  promoteDetails,
  loading = false,
}: PromoteReplicaModalProps) {
  return (
    <ECPDialog 
      open={open} 
      sx={{
        '& .MuiPaper-root': {
          width: '50rem',
          maxWidth: '70vw',
          borderRadius: '8px',
          pb: '6px',
        },
      }} 
      onClose={onClose} 
      title="Promote to Replica Source" 
      body={
        <ECPBox sx={{ padding: "16px 8px" }}>
          <ECPTypography sx={{ marginBottom: "16px", color: "#333333" }}>
            Confirm the current replica is to be promoted as the new replica source. This action cannot be undone.
          </ECPTypography>

          <ECPGrid container spacing={2}>
            {/* Current Replica Section */}
            <ECPGrid size={6}>
              <ECPBox sx={{ 
                border: "1px solid #E0E0E0", 
                borderRadius: "8px", 
                padding: "16px",
                backgroundColor: "#F5F5F5"
              }}>
                <ECPTypography variant="h6" sx={{ marginBottom: "12px", fontWeight: 600, color: "#0081A7" }}>
                  Current Replica
                </ECPTypography>
                <ECPGrid container spacing={1}>
                  <ECPGrid size={12}>
                    <ECPTypography variant="body2" sx={{ color: "#666666" }}>
                      <strong>Name:</strong> {promoteDetails?.current_replica?.name || "-"}
                    </ECPTypography>
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPTypography variant="body2" sx={{ color: "#666666" }}>
                      <strong>Host:</strong> {promoteDetails?.current_replica?.host || "-"}
                    </ECPTypography>
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPTypography variant="body2" sx={{ color: "#666666" }}>
                      <strong>Status:</strong> {promoteDetails?.current_replica?.status || "-"}
                    </ECPTypography>
                  </ECPGrid>
                </ECPGrid>
              </ECPBox>
            </ECPGrid>

            {/* Current Replica Source Section */}
            <ECPGrid size={6}>
              <ECPBox sx={{ 
                border: "1px solid #E0E0E0", 
                borderRadius: "8px", 
                padding: "16px",
                backgroundColor: "#F5F5F5"
              }}>
                <ECPTypography variant="h6" sx={{ marginBottom: "12px", fontWeight: 600, color: "#0081A7" }}>
                  Current Replica Source
                </ECPTypography>
                <ECPGrid container spacing={1}>
                  <ECPGrid size={12}>
                    <ECPTypography variant="body2" sx={{ color: "#666666" }}>
                      <strong>Name:</strong> {promoteDetails?.current_replica_source?.name || "-"}
                    </ECPTypography>
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPTypography variant="body2" sx={{ color: "#666666" }}>
                      <strong>Host:</strong> {promoteDetails?.current_replica_source?.host || "-"}
                    </ECPTypography>
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPTypography variant="body2" sx={{ color: "#666666" }}>
                      <strong>Status:</strong> {promoteDetails?.current_replica_source?.status || "-"}
                    </ECPTypography>
                  </ECPGrid>
                </ECPGrid>
              </ECPBox>
            </ECPGrid>
          </ECPGrid>
        </ECPBox>
      }
      actions={
        <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
          <ECPButton
            onClick={onClose}
            sx={{
              backgroundColor: 'white',
              color: '#003560',
              fontWeight: '500',
              fontSize: '0.8rem',
              padding: '4px 10px',
            }}
            label="Cancel"
            variant="outlined"
          />

          <ECPButton
            label="Submit"
            onClick={onConfirm}
            disabled={loading}
sx={{
              background: "#0081A7 ",
              color: "#f5f5f5",
              fontWeight: "500 ",
              fontSize: "0.8rem",
              padZding: "4px 10px",
            }}
          />
        </ECPBox>
      }
      maxWidth="md"
    >
    </ECPDialog>
  );
}