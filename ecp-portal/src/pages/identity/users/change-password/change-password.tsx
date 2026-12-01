import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPGrid,
  ECPTypography,
  ECPTextField,
  ECPPasswordInput,
} from "ecp-design-system";
import "./change-password.scss";
import { useState, type FC } from "react";
import type { ChangePasswordFormData, ChangePasswordPayload } from "../types";
import { changePassword } from "../../../../slices/create-user-slice";
import { useDispatch } from "ecp-store/AppProvider";

interface ChangePasswordProps {
  isOpen: boolean;
  handleModalClose: () => void;
  showAlert: (message: any, type: any) => void;
  selectedItem: any
}
const ChangePassword: FC<ChangePasswordProps> = (props) => {
  const { isOpen, handleModalClose, selectedItem, showAlert } = props;
  const dispatch = useDispatch();
  const initialData = {
    password: "",
    confirm_password: ""
  };
  const [formData, setFormData] = useState<ChangePasswordFormData>(initialData);
  const [error, setError] = useState({
    password: "",
    confirmPassword: ""
  })

  const handleChange = (
    event:
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      | { target: { name: string; value: any } }
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  };

  const handleCancel = () => {
    handleModalClose();
    setFormData(initialData);
    setError({
      password: "",
      confirmPassword: ""
    })
  }

  const validatePassword = (formData: any) => {
    const errors: any = {};

    const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{8,}$/;

    if (!PASSWORD_REGEX.test(formData.password)) {
      errors.password =
        `Password must be at least 8 characters long and include 
        1 uppercase, 1 lowercase, and 1 special character`;
    }

    if (formData.password !== formData.confirm_password) {
      errors.confirmPassword = "Passwords do not match";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };

  const handleChangePassword = async () => {

    const { isValid, errors } = validatePassword(formData);

    setError(errors);

    if (!isValid) return;

    const payload: ChangePasswordPayload = {
      password: formData.password,
      confirm_password: formData.confirm_password
    };

    try {
      const res = await dispatch(changePassword({ user_id: selectedItem.user_id, payload })).unwrap();
      showAlert(res?.status?.message, "success");
    } catch (err: any) {
      showAlert(err?.status?.code
        ? err?.status?.message
        : "Failed to change password",
        "error")
    } finally {
      handleCancel();
    }

  };

  return (
    <ECPDialog
      open={isOpen}
      title="Change Password"
      className="change-password-actions-popup"
      body={
        <ECPGrid container spacing={3} sx={{ mt: 2 }}>
          <ECPGrid size={12}>
            <ECPTypography variant="body2" className="top-text">
              Change user’s Password. we highly recommend you create a strong one.
            </ECPTypography>
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPPasswordInput
              id="password"
              name="password"
              required
              label="Password"
              value={formData.password}
              placeholder="Enter New password here"
              onChange={handleChange}
              error={Boolean(error.password)}
              helperText={error.password}
              size="small"
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPPasswordInput
              id="confirmpassword"
              name="confirm_password"
              required
              label="Confirm Password"
              value={formData.confirm_password}
              placeholder="Re-Enter New password here"
              error={Boolean(error.confirmPassword)}
              helperText={error.confirmPassword}
              onChange={handleChange}
              size="small"
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label="Username"
              name="username"
              fullWidth
              value={selectedItem?.user_name ?? ""}
              ishelpertext={false}
              size="small"
              disabled
              className="text-field-width"
            />
          </ECPGrid>
          {
            false && (
              <ECPGrid size={12}>
                <ECPPasswordInput
                  id="adminpassword"
                  name="adminPassword"
                  required
                  label="Admin Password"
                  // onChange={handleChange}
                  placeholder="Re-Enter New password here"
                  size="small"
                />
              </ECPGrid>
            )
          }


          <ECPGrid size={12}>
            <ECPBox className="button-container">
              <ECPButton
                variant="outlined"
                label="cancel"
                className="cancelBtn"
                onClick={handleCancel}
                size="small"
              />
              <ECPButton
                variant="contained"
                label="save"
                className="createdBtn-user"
                disabled={!formData.password || !formData.confirm_password}
                onClick={handleChangePassword}
              />
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
      }
    />
  );
};

export default ChangePassword;
