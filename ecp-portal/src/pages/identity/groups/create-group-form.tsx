import { ECPButton, ECPGrid, ECPTextField, ECPTypography } from "ecp-design-system";
import { useDispatch } from "ecp-store/AppProvider";
import { useEffect, useState } from "react";
import { createGroup } from "../../../slices/groups-list-slice";

interface CreateGroupFormProps {
  isExpand: boolean;
  showAlert: (message: string, type: any) => void;
  setExpand: (expand: boolean) => void;
  doRefresh: () => void;
}

export default function CreateGroupForm({
  isExpand,
  showAlert,
  setExpand,
  doRefresh,
}: CreateGroupFormProps) {
  const dispatch = useDispatch();

  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [nameError, setNameError] = useState<string>("");

  // Reset form when accordion closes
  useEffect(() => {
    if (!isExpand) {
      setName("");
      setDescription("");
      setNameError("");
    }
  }, [isExpand]);

  const validateForm = (): boolean => {
    let isValid = true;
    if (!name.trim()) {
      setNameError("Name is required");
      isValid = false;
    } else {
      setNameError("");
    }
    return isValid;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    try {
      await dispatch(
        createGroup({
          name: name.trim(),
          description: description.trim(),
        })
      ).unwrap();

      showAlert("Group created successfully", "success");
      setExpand(false);
      doRefresh();
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to create Group",
        "error"
      );
    }
  };

  const handleCancel = () => {
    setExpand(false);
  };

  return (
    <>
      {/* Form fields */}
      <ECPGrid container spacing={2} size={12}>
        <ECPGrid size={5}>
          <ECPTextField
            variant="outlined"
            label="Name*"
            value={name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setName(e.target.value)
            }
            error={!!nameError}
            helperText={nameError}
            fullWidth
          />
        </ECPGrid>
        <ECPGrid size={5}>
          <ECPTextField
           variant="outlined"
            label="Description"
            value={description}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setDescription(e.target.value)
            }
            fullWidth
          />
        </ECPGrid>
      </ECPGrid>

      {/* Info text — matches screenshot */}
      <ECPGrid size={12} sx={{ mt: 1, mb: 2 }}>
        <ECPTypography variant="body2" color="textSecondary">
          Groups Are Used To Manage Access And Assign Roles To Multiple Users At Once. After Creating The Group, Edit The Group To Add Users.
        </ECPTypography>
      </ECPGrid>

      {/* Action buttons */}
      <ECPGrid
        size={12}
        sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}
      >
        <ECPButton
          variant="contained"
          color="primary"
          onClick={handleCreate}
          label="CREATE"
          sx={{
                            fontSize: '0.8rem',
                            background: '#0081A7',
                            gap: '0.5rem',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            '& .MuiSvgIcon-root': {
                                width: '1.25rem',
                                height: '1.25rem'
                            },
                            '&:hover': {
                                background: '#006b87'
                            }
                        }}
        />
        <ECPButton
          variant="outlined"
          color="secondary"
          onClick={handleCancel}
          label="CANCEL"
          sx={{
                                    height: '48.387% !important', width: '6.67%', backgroundColor: 'white !important', color: '#003560', fontWeight: '500 !important', fontSize: '0.8rem !important', padding: '0.5rem 1rem !important'

                                }} 
        />
      </ECPGrid>
    </>
  );
}