import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPSelect,
  ECPTypography,
  ECPBackdrop,
  type SelectOption,
  // If your DS has dedicated Icon and IconButton components, import them:
  ECPPasswordInput,
} from "ecp-design-system";
import "./rescue-instance-modal.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useEffect, useState } from "react";
import { executeInstanceAction } from "../../../../slices/instance-action-slice";
import api from "ecp-store/api";

export interface RescueInstanceModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
  instanceId?: string;
  instanceName?: string;
  showAlert: (message: any, type: any) => void;
  doRefresh: () => void;
}

interface RescueInputType {
  image_id?: string;
  password?: string;
}

const RescueInstanceModal: React.FC<RescueInstanceModalProps> = (props) => {
  const { isOpen, handleModalClose, instanceId, showAlert, doRefresh } = props;

  const [rescueInput, setRescueInput] = useState<RescueInputType>({
    image_id: "",
    password: "",
  });

  const [imageOptions, setImageOptions] = useState<SelectOption[]>([]);
  const [loadingImages, setLoadingImages] = useState<boolean>(false);
  const [loadingOperation, setLoadingOperation] = useState<string>("");

  const dispatch = useDispatch();
  const instanceActionStore = useSelector((state: any) => state.instanceActionReducer);

  // Load available images when modal opens (same approach as your Rebuild modal) [1](https://tcscomprod-my.sharepoint.com/personal/2647966_tcs_com/Documents/Microsoft%20Copilot%20Chat%20Files/rebuild-instance-modal.tsx)
  useEffect(() => {
    if (isOpen) {
      fetchImages();
    }
  }, [isOpen]);

  // Watch execute status (mirrors your existing pattern) [1](https://tcscomprod-my.sharepoint.com/personal/2647966_tcs_com/Documents/Microsoft%20Copilot%20Chat%20Files/rebuild-instance-modal.tsx)
  useEffect(() => {
    if (instanceActionStore?.executeStatus === "succeeded" && loadingOperation) {
      setLoadingOperation("");
      // showAlert(`Instance ${instanceName || instanceId} moved to Rescue Mode successfully`, "success");
      doRefresh();
      handleCancel();
    } else if (instanceActionStore?.executeStatus === "failed" && loadingOperation) {
      setLoadingOperation("");
      const errorMessage =
        typeof instanceActionStore?.executeError === "string"
          ? instanceActionStore?.executeError
          : instanceActionStore?.executeError?.message ||
          instanceActionStore?.executeError?.error?.message ||
          instanceActionStore?.executeError?.data?.message ||
          "Failed to enable Rescue Mode";
      showAlert(errorMessage, "error");
    }
  }, [instanceActionStore?.executeStatus, instanceActionStore?.executeError, loadingOperation]);

  const fetchImages = async () => {
    try {
      setLoadingImages(true);
      const response = await api.get("/glance/images?refresh=true");
      if (response.data?.data) {
        const options = response.data.data.map((image: any) => ({
          value: image.id,
          label: image.name || image.id,
        }));
        setImageOptions(options);
      }
    } catch (error) {
      console.error("Failed to fetch images:", error);
      showAlert("Failed to fetch image list", "error");
    } finally {
      setLoadingImages(false);
    }
  };

  const handleChange = (key: keyof RescueInputType) => (event: any) => {
    setRescueInput((prev) => ({
      ...prev,
      [key]: event.target.value,
    }));
  };

  const handleCancel = () => {
    setRescueInput({ image_id: "", password: "" });
    handleModalClose();
  };

  const handleConfirm = async () => {
    if (!instanceId) {
      showAlert("Instance ID is required", "warning");
      return;
    }

    // // Password is optional. If provided, enforce a minimal sanity check.
    // if (rescueInput.password && rescueInput.password.length < 6) {
    //   showAlert("Password should be at least 6 characters (or leave it blank).", "warning");
    //   return;
    // }

    try {
      setLoadingOperation("Enabling Rescue Mode...");
      const payload: any = {
        action: "rescue_instance",
      };
      if (rescueInput.image_id) payload.image_id = rescueInput.image_id;
      if (rescueInput.password) payload.adminPass = rescueInput.password;

      await dispatch(
        executeInstanceAction({
          serverId: instanceId,
          actionData: payload,
        })
      ).unwrap();

    } catch (error: any) {
      console.error("Failed to enable Rescue Mode:", error);
      const errorMessage =
        typeof error === "string"
          ? error
          : error?.message ||
          error?.details ||
          error?.data?.message ||
          "Failed to enable Rescue Mode";
      showAlert(errorMessage, "error");
      setLoadingOperation("");
    }
  };

  if (loadingImages) {
    return <ECPBackdrop open={true} statusText="Loading images..." />;
  }

  return (
    <>
      <ECPBackdrop
        statusText={loadingOperation || "Loading..."}
        open={loadingOperation !== ""}
        aria-busy={loadingOperation !== ""}
      />
      <ECPDialog
        open={isOpen}
        title="Rescue Instance"
        className="rescue-instance-modal-container"
        aria-describedby="rescue-instance-help"
        body={
          <ECPBox className="rescue-instance-modal-input-wrap">
            <ECPTypography
              id="rescue-instance-help"
              variant="body1"
              color="text.secondary"
              className="text-type"
              mb="16px"
            >
              The Rescue Mode is only for emergency purpose, for example in case of a system or access failure.
              This will shut down your instance and mount the root disk to a temporary server. Then you will be able
              to connect to this server, repair the system configuration, or recover your data.
            </ECPTypography>

            <ECPTypography
              variant="body2"
              color="text.secondary"
              className="text-type"
              mb="8px"
            >
              You may optionally select an image and set a password on the rescue instance server.
            </ECPTypography>

            <ECPSelect
              label="Select Image"
              value={rescueInput?.image_id || ""}
              onChange={handleChange("image_id")}
              options={imageOptions.map(opt => ({
                ...opt,
                label: (
                  <span className="ellipsis-option" title={typeof opt.label === 'string' ? opt.label : ''}>
                    {opt.label}
                  </span>
                )
              }))}
              fullWidth
              sx={{ marginBottom: "8px" }}
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 240,
                    maxWidth: 400
                  },
                },
              }}
            />

            <ECPPasswordInput
              id="rescue-pass"
              label="Password"
              placeholder="Password"
              value={rescueInput.password || ""}
              onChange={handleChange("password")}
              fullWidth
              size="small"
            />

          </ECPBox>
        }
        actions={
          <ECPBox className="button-wrap">
            <ECPButton
              onClick={handleCancel}
              //className="cancel-btn"
              label="CANCEL"
              variant="outlined"
              sx={{width:"auto"}}
            />
            <ECPButton
              label="CONFIRM"
              onClick={handleConfirm}
              //className="confirm-btn"
              disabled={!!loadingOperation}
              sx={{width:"auto"}}
            />
          </ECPBox>
        }
      />
    </>
  );
};

export default RescueInstanceModal;