import { useEffect, useMemo, useState } from "react";
import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPGrid,
  ECPSelect,
  ECPTypography,
  ECPTextField,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./volume-actions.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { createVolumeType } from "../../../slices/volume-action-slice";
import { store } from "ecp-store/store";
import type { createVolumeTypes } from "./types/volume-modal-types";
type RootState = ReturnType<typeof store.getState>;
interface SelectOption {
  label: string;
  value: string | number;
}

interface ManageVolumeAttachmensProps {
  isOpen: boolean;
  closeModal: () => void;
  selectedVolume: any;
  showAlert: (message: any, type: any) => void;
  handleRefresh: () => void;
}

const CreateVolumeType = (props: ManageVolumeAttachmensProps) => {
  const { isOpen, selectedVolume, handleRefresh, showAlert, closeModal } = props;

  const dispatch = useDispatch();
  const [migrationPolicy, setMigrationPolicy] = useState<string>("never");
  const [typeValue, setTypeValue] = useState<string>("");
  const [errors, setErrors] = useState<{ typeValue?: string }>({});

  const volumeTypes = useSelector(
    (state: RootState) => state.volumeGroupListReducer?.volumeTypes
  );
  const migrationOptions: SelectOption[] = [
    { label: "Never", value: "never" },
    { label: "On Demand", value: "on-demand" },
  ];


  const currentTypeId = useMemo(() => {
    if (!Array.isArray(volumeTypes)) return "";
    const current = volumeTypes.find((vt: any) => vt?.name === selectedVolume?.type);
    return current?.id ? String(current.id) : "";
  }, [volumeTypes, selectedVolume?.type]);


  const typeOptions: SelectOption[] = useMemo(() => {
    if (!Array.isArray(volumeTypes)) return [];

    const currentName = selectedVolume?.type;

    // Filter types based on availability zone
    let filteredTypes = volumeTypes;
    if (selectedVolume?.availability_zone?.toLowerCase() === "zone1") {
      filteredTypes = volumeTypes.filter((vt: any) =>
        String(vt?.name).toLowerCase().includes("az1")
      );
    } else if (selectedVolume?.availability_zone?.toLowerCase() === "zone2") {
      filteredTypes = volumeTypes.filter((vt: any) =>
        String(vt?.name).toLowerCase().includes("az2")
      );
    }

    return filteredTypes.map((vt: any) => ({
      value: String(vt?.id),
      // Add "(current)" to the label that matches the selected row's type
      label: vt?.name === currentName ? `${vt?.name} (current)` : vt?.name,
    }));




  }, [volumeTypes, selectedVolume?.type]);

  useEffect(() => {
    if (!isOpen || !Array.isArray(volumeTypes)) return;

    const current = volumeTypes.find(
      (vt: any) => vt?.name === selectedVolume?.type
    );
    setTypeValue(current?.id ? String(current.id) : "");
  }, [isOpen, volumeTypes, selectedVolume?.type]);


  const validateType = () => {
    const newErrors: { typeValue?: string } = {};

    if (!newErrors.typeValue && typeValue === currentTypeId) {
      newErrors.typeValue = "The new type must be different from the current volume type";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateType()) {
      handleCreateVolumeType()
    }
  };

  const handleCreateVolumeType = async () => {
    const payload: createVolumeTypes = {
      new_type: typeValue,
      migration_policy: migrationPolicy,
    };
    try {
      const res = await dispatch(
        createVolumeType({
          createVolumeTypePayload: payload,
          volume_id: selectedVolume?.id,
        })
      ).unwrap();
      handleRefresh();
      showAlert(res?.status?.message, "success");
      setErrors({})
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to attach volume",
        "error"
      );
    } finally {
      closeModal();
    }
  };

  const handleChancel = () => {
    closeModal();
    setErrors({});
  }


  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate("storage.createVolumeType.title")}
      //   onClose={closeModal}
      className="volume-actions-popup"
      body={
        <ECPGrid container spacing={3} sx={{ mt: 2 }}>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label={Utils.translate("storage.createVolumeType.name")}
              fullWidth
              value={selectedVolume?.name ?? ""}
              ishelpertext={false}
              size="small"
              className="text-field-width"
              disabled
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPSelect
              className="text-field-width"
              options={typeOptions || []}
              value={typeValue}
              required
              label={Utils.translate("storage.createVolumeType.type")}
              placeholder="Type to Select"
              fullWidth
              size="small"
              onChange={(e: React.ChangeEvent<HTMLInputElement> | any) => {
                setTypeValue(e.target.value);
                if (errors.typeValue) setErrors((prev) => ({ ...prev, typeValue: undefined }));
              }}
              error={Boolean(errors.typeValue)}
              helperText={errors.typeValue || ""}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPSelect
              className="text-field-width"
              options={migrationOptions || []}
              value={migrationPolicy}
              label={Utils.translate("storage.createVolumeType.migration")}
              fullWidth
              size="small"
              onChange={(e: React.ChangeEvent<HTMLInputElement> | any) =>
                setMigrationPolicy(e.target.value)
              }
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTypography variant="body2" className="top-text">
              {Utils.translate("storage.createVolumeType.text1")}
            </ECPTypography>
            <ECPTypography variant="body2" className="top-text">
              {Utils.translate("storage.createVolumeType.text2")}
            </ECPTypography>
            <ECPTypography variant="body2" className="top-text">
              {Utils.translate("storage.createVolumeType.text3")}
            </ECPTypography>
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPBox className="button-container">
              <ECPButton
                variant="outlined"
                label={Utils.translate("storage.volumeExtend.canceldBtn")}
                className="cancelBtn"
                onClick={handleChancel}
                sx={{width:"auto"}}
              />
              <ECPButton
                variant="contained"
                label={Utils.translate("storage.createVolumeType.typeBtn")}
                className="createdBtn"
                sx={{
                  width:"auto",
                     lineHeight:1.25,
                     
                    }}
                //   disabled={!instance}
                onClick={handleSubmit}
              />
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
      }
    />
  );
};

export default CreateVolumeType;
