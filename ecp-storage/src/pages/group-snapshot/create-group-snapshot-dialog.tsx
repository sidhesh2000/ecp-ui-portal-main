// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import {
  Box,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  LinearProgress,
} from '@mui/material';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { ECPDialog, ECPButton, ECPTypography, ECPMuiIcon, ECPTextField } from 'ecp-design-system';
import { styled } from "@mui/system";
import { 
  createGroupSnapshot, 
  resetCreateGroupSnapshot,
  fetchGroupSnapshotList 
} from "../../slices/group-snapshot-slice";


interface CreateGroupSnapshotDialogProps {
  open: boolean;
  onClose: () => void;
  snapshotId?: string;
  snapshotName?: string;
  onSuccess?: () => void;
  availableGroups?: Array<{ id: string; name: string }>;
}

interface SnapshotUsage {
  usedGB: number;
  limitGB: number;
  volumesUsed: number;
  volumesLimit: number;
}

// Styled components
const SnapshotCard = styled(Box)(({ theme }) => ({
  background: theme?.palette?.background?.paper,
  borderRadius: 6,
  border: `1px solid ${theme.palette.divider}`,
  padding: theme.spacing(2),
  marginBottom: theme.spacing(2),
}));

const DualProgress: React.FC<{
  value: number;
  max: number;
  barColor?: string;
  height?: number;
  label: string;
  usageText: string;
}> = ({
  value,
  max,
  barColor = "#88d6ff",
  height = 8,
  label,
  usageText,
}) => {
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(1, max)) * 100)));

  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
        <ECPTypography sx={{ fontSize: "0.75rem", color: "#777" }}>{label}</ECPTypography>
        <ECPTypography sx={{ fontSize: "0.75rem", color: "#9aa0a6" }}>
          {usageText}
        </ECPTypography>
      </Box>

      <Box sx={{ position: "relative", height }}>
        <LinearProgress
          variant="determinate"
          value={100}
          sx={{
            height,
            borderRadius: 2,
            backgroundColor: "#eaf6ea",
            ".MuiLinearProgress-bar": { backgroundColor: "#eaf6ea" },
          }}
        />
        <LinearProgress
          variant="determinate"
          value={pct}
          sx={{
            position: "absolute",
            left: 0,
            top: 0,
            height,
            borderRadius: 2,
            backgroundColor: "transparent",
            ".MuiLinearProgress-bar": {
              backgroundColor: barColor,
              borderRadius: 2,
            },
          }}
        />
      </Box>
    </Box>
  );
};

export default function CreateGroupSnapshotDialog({
  open,
  onClose,
  snapshotId,
  snapshotName,
  onSuccess,
  availableGroups = [],
}: CreateGroupSnapshotDialogProps) {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const [errors, setErrors] = useState({
    name: '',
  });

  type RootState = ReturnType<typeof store.getState>;

  const createStatus = useSelector(
    (state: RootState) => state.groupSnapshotReducer?.createStatus
  );
  const createError = useSelector(
    (state: RootState) => state.groupSnapshotReducer?.createError
  );

  const [snapshotUsage] = useState<SnapshotUsage>({
    usedGB: 420,
    limitGB: 1000,
    volumesUsed: 6,
    volumesLimit: 100,
  });

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      // Reset form with default name based on snapshot name
      const defaultName = snapshotName ? `${snapshotName}_group` : '';
      setFormData({
        name: defaultName,
        description: '',
      });
      setErrors({ name: '' });
      dispatch(resetCreateGroupSnapshot());
    }
  }, [open, snapshotId, snapshotName, dispatch]);

  useEffect(() => {
    if (createStatus === 'succeeded') {
      dispatch(fetchGroupSnapshotList());
      onSuccess?.();
      onClose();
    }
  }, [createStatus, onSuccess, onClose, dispatch]);

  const validateForm = () => {
    const newErrors = { name: '' };
    let isValid = true;

    if (!formData.name.trim()) {
      newErrors.name = 'Group name is required';
      isValid = false;
    } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.name)) {
      newErrors.name = 'Name can only contain letters, numbers, hyphens, and underscores';
      isValid = false;
    } else if (formData.name.length > 255) {
      newErrors.name = 'Name must be less than 255 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleInputChange = (field: keyof typeof formData) => (e: any) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    if (!snapshotId) {
      console.error('No snapshot ID provided');
      return;
    }

    // Create group from snapshot
    dispatch(
      createGroupSnapshot({
        group_snapshot_id: snapshotId,  // This is the source snapshot ID
        name: formData.name,
        description: formData.description,
      })
    );
  };

  const handleClose = () => {
    dispatch(resetCreateGroupSnapshot());
    onClose();
  };

  return (
    <ECPDialog
      open={open}
      onClose={handleClose}
      title="Create Group from Snapshot"
      sx={{
        '& .MuiPaper-root': {
          width: '600px',
          maxWidth: '90vw',
          borderRadius: '8px',
        },
      }}
      body={
        <>
          <Box sx={{ padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <ECPTypography sx={{ fontSize: "0.875rem", color: "#666" }}>
              Create a new volume group from snapshot: <strong>{snapshotName}</strong>
            </ECPTypography>

            <SnapshotCard>
              <ECPTypography sx={{ fontSize: "1rem", fontWeight: 600, mb: 1 }}>Resource Usage</ECPTypography>

              <DualProgress
                value={snapshotUsage.usedGB}
                max={snapshotUsage.limitGB}
                barColor="#88d6ff"
                label="Total Gibibytes"
                usageText={`${snapshotUsage.usedGB} GB of ${snapshotUsage.limitGB} GB used`}
              />

              <DualProgress
                value={snapshotUsage.volumesUsed}
                max={snapshotUsage.volumesLimit}
                barColor="#bce6b8"
                label="Number Of Volumes"
                usageText={`${snapshotUsage.volumesUsed} of ${snapshotUsage.volumesLimit} used`}
              />
            </SnapshotCard>

            <Stack spacing={2}>
              <ECPTextField
                fullWidth
                label="New Group Name"
                size="small"
                value={formData.name}
                onChange={handleInputChange('name')}
               // error={!!errors.name}
               // helperText={errors.name}
                inputProps={{ 
                  style: { fontSize: 13 }, 
                  maxLength: 255 
                }}
                placeholder="Enter group name"
                required
              />

              <ECPTextField
                fullWidth
                label="Description (Optional)"
                size="small"
                multiline
                minRows={3}
                value={formData.description}
                onChange={handleInputChange('description')}
                inputProps={{ 
                  style: { fontSize: 13 }, 
                  maxLength: 500 
                }}
                placeholder="Enter description for the new group"
              />
            </Stack>

            {createError && (
              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  bgcolor: '#ffebee',
                  border: '1px solid #ef9a9a',
                  borderRadius: 1,
                }}
              >
                <ECPTypography
                  sx={{
                    color: '#c62828',
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <ECPMuiIcon iconName="Error" fontSize="small" />
                  Error: {createError}
                </ECPTypography>
              </Box>
            )}
          </Box>
        </>
      }
      actions={
        <>
          <ECPButton
            onClick={handleClose}
            className="cancel-button"
            sx={{
              width:"auto",
              backgroundColor: "white !important",
              color: "#003560",
              fontWeight: 500,
              fontSize: "0.8rem",
              padding: "0.4rem 1rem",
              border: '1px solid #003560',
              '&:hover': {
                backgroundColor: '#f5f5f5 !important',
                borderColor: '#002244',
              },
            }}
            label="CANCEL"
            variant="outlined"
            disabled={createStatus === 'loading'}
          />

          <ECPButton
            label={createStatus === 'loading' ? "CREATING..." : "CREATE GROUP"}
            onClick={handleSubmit}
            disabled={createStatus === 'loading' || !formData.name.trim()}
            sx={{
              width:"auto",
              background: createStatus === 'loading' ? '#6c757d' : '#0081a7',
              color: "#fff",
              fontWeight: 600,
              fontSize: "0.8rem",
              padding: "0.4rem 1rem",
              '&:hover': {
                background: createStatus === 'loading' ? '#6c757d' : '#0a86b0',
              },
              '&:disabled': {
                background: '#e0e0e0',
                color: '#9e9e9e',
              },
            }}
          />
        </>
      }
    />
  );
}