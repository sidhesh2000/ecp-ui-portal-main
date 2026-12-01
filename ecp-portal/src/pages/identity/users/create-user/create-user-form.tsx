import {
  ECPBox,
  ECPButton,
  ECPCheckbox,
  ECPGrid,
  ECPPasswordInput,
  ECPSelect,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import "./create-user-form.scss";
import { useCallback, useEffect, useState } from "react";
import type { CreateUserPayload, DropdownOptions, EditUserPayload, UserFormData } from "../types";
import { useDispatch } from "ecp-store/AppProvider";
import { createUser, editUser, resetCreateUser, resetEditUser } from "../../../../slices/create-user-slice";
import { fetchUsersList } from "../../../../slices/users-list-slice";


interface UserProps {
  close: () => void;
  buttonLabel: string;
  editMode: "create" | "edit";
  selectedUser: any;
  defaultProjectId: string;
  groupOptoins: DropdownOptions[];
  primaryProjectOptions: DropdownOptions[];
  showAlert: (message: any, type: any) => void;
}

const CreateUserForm = ({
  close,
  buttonLabel,
  editMode,
  groupOptoins,
  primaryProjectOptions,
  showAlert,
  selectedUser,
  defaultProjectId
}: UserProps) => {

  const isEdit = editMode === "edit";
  let timeout: any;
  const dispatch = useDispatch();

  const initialFormData = {
    user_name: "",
    email: "",
    password: "",
    confirm_password: "",
    primary_project_id: "",
    description: "",
    group_id: "",
    enabled: true,
    lock_password: false,
  };

  const [formData, setFormData] = useState<UserFormData>(initialFormData);
  const [isUserNameTouched, setIsUserNameTouched] = useState(false);
  const [errors, setErrors] = useState({
    userName: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    setFormData({
      user_name: "",
      email: "",
      password: "",
      confirm_password: "",
      primary_project_id: defaultProjectId,
      description: "",
      group_id: "",
      enabled: true,
      lock_password: false,
    });
  }, [defaultProjectId])

  useEffect(() => {

    if (editMode === "edit" && selectedUser) {
      setFormData({
        user_name: selectedUser.user_name ?? "",
        email: selectedUser.email ?? "",
        password: "",
        confirm_password: "",
        primary_project_id:
          selectedUser.primary_project_id ?? defaultProjectId,
        description: selectedUser.description ?? "",
        group_id: selectedUser.group_id ?? "",
        enabled:
          selectedUser.enabled === "Yes" ||
          selectedUser.enabled === true,
        lock_password: 
          selectedUser.lock_password === "Yes" ||
          selectedUser.lock_password === true,
      });

      return;
    }

  }, [editMode, selectedUser, defaultProjectId]);
  useEffect

  const handleInputChange = useCallback(
    (field: keyof typeof formData) => (event: any) => {
      const { type, checked, value } = event.target;

      setFormData((prev: any) => ({
        ...prev,
        [field]: type === "checkbox" ? checked : value,
      }));

      if (field === "user_name") {
      setIsUserNameTouched(true);
      }
    },
    []
  );

  const handleCancel = () => {
    setFormData({
      ...initialFormData,
      primary_project_id: defaultProjectId
    });
    setIsUserNameTouched(false);
    setErrors({
      userName: "",
      password: "",
      confirmPassword: "",
    })
    close();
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

  const handleCreateUser = async () => {
    if (timeout) {
      clearTimeout(timeout);
    }
    const { isValid, errors } = validatePassword(formData);

    setErrors(errors);

    if (!isValid) return;

    const payload: CreateUserPayload = {
      user_name: formData.user_name,
      description: formData.description,
      email: formData.email,
      password: formData.password,
      confirm_password: formData.confirm_password,
      primary_project_id: formData.primary_project_id,
      group_ids: formData.group_id ? [formData.group_id] : [],
      enabled: formData.enabled,
      lock_password: formData.lock_password,
    };

    try {
      const res = await dispatch(createUser(payload)).unwrap();
      showAlert(res?.status?.message, "success");
      await dispatch(fetchUsersList()).unwrap()
      timeout = setTimeout(() => {
          dispatch(resetCreateUser());
        }, 5000);
    } catch (err: any) {
      showAlert(err?.status?.code
        ? err?.status?.message
        : "Failed to create user",
        "error")
        timeout = setTimeout(() => {
          dispatch(resetCreateUser());
        }, 5000);
    } finally {
      handleCancel();
    }

  };

  const handleEditUser = async () => {
    if (timeout) {
      clearTimeout(timeout);
    }
    const payload: EditUserPayload = {
      user_name: formData.user_name,
      description: formData.description,
      email: formData.email,
      lock_password: formData.lock_password,
    };

    try {
        const res = await dispatch(editUser({ user_id: selectedUser.user_id, payload })).unwrap();
        showAlert(
          res?.status?.message ?? "User updated successfully",
          "success"
        );
        await dispatch(fetchUsersList()).unwrap();
        timeout = setTimeout(() => {
          dispatch(resetEditUser());
        }, 5000);        
    } catch (err: any) {
        showAlert(
          err?.status?.message ?? "Failed to update user",
          "error"
        );
        timeout = setTimeout(() => {
          dispatch(resetEditUser());
        }, 5000); 
    } finally {
      handleCancel();
    }
  }

  return (
    <ECPGrid
      container
      columnSpacing={5}
      rowSpacing={2}
      className="create-user-container"
    >
      <ECPGrid size={12}>
        <ECPTypography variant="body2" className="top-text">
          Create a new user and set related properties including the primary
          project and group
        </ECPTypography>
      </ECPGrid>
      {/* Letft section */}
      <ECPGrid size={6}>
        <ECPGrid container rowSpacing={2}>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label="User Name"
              value={formData.user_name}
              onChange={handleInputChange("user_name")}
              fullWidth
              required
              ishelpertext={false}
              error={!formData.user_name && isUserNameTouched}
              size="small"
              tabIndex={1}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label="Email"
              value={formData.email}
              onChange={handleInputChange("email")}
              fullWidth
              ishelpertext={false}
              size="small"
              tabIndex={2}
            />
          </ECPGrid>
          {!isEdit && (
            <ECPGrid size={12} className="right-section-expiration-date">
              <ECPPasswordInput
                id="reset-pass"
                label="Password"
                required
                placeholder="Enter the password here"
                value={formData.password}
                onChange={handleInputChange("password")}
                error={Boolean(errors.password)}
                helperText={errors.password}
                size="small"
                tabIndex={3}
              />
            </ECPGrid>
          )}
          {!isEdit && (
            <ECPGrid size={12} className="right-section-expiration-date">
              <ECPPasswordInput
                id="confirm-pass"
                required
                label="Confirm Password"
                placeholder="Re-enter new password here"
                value={formData.confirm_password}
                onChange={handleInputChange("confirm_password")}
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword}
                size="small"
                tabIndex={4}
              />
            </ECPGrid>
          )}
          <ECPGrid size={12}>
            <ECPBox sx={{ display: "flex", gap: 3 }}>
              {
                !isEdit && (<ECPCheckbox
                  label="Enabled"
                  checked={formData.enabled}
                  onChange={handleInputChange("enabled")}
                  tabIndex={8}
                />)
              }

              <ECPCheckbox
                label="Lock Password"
                checked={formData.lock_password}
                onChange={handleInputChange("lock_password")}
                tabIndex={9}
              />
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Right section */}
      <ECPGrid size={6}>
        <ECPGrid container rowSpacing={2.5}>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              fullWidth
              value={formData.description}
              onChange={handleInputChange("description")}
              ishelpertext={false}
              size="small"
              label="Description"
              multiline
              rows={4}
              tabIndex={5}
            />
          </ECPGrid>          
          <ECPGrid size={12}>
            <ECPSelect
              options={primaryProjectOptions}
              label="Primary Project"
              disabled={isEdit}
              sx={{marginBottom:"8px"}}
              value={formData.primary_project_id}
              onChange={handleInputChange("primary_project_id")}
              tabIndex={6}
            />
          </ECPGrid>
          {
            !isEdit && (
              <ECPGrid size={12}>
                <ECPSelect
                  options={groupOptoins}
                  label="Groups"
                  value={formData.group_id}
                  onChange={handleInputChange("group_id")}
                  tabIndex={7}
                />
              </ECPGrid>
            )
          }

        </ECPGrid>
      </ECPGrid>

      {/* Buttons */}
      <ECPGrid size={12}>
        <ECPBox className="button-container-wrap">
          <ECPButton
            label={buttonLabel}
            variant="contained"
            className="create-btn"
            disabled={
              isEdit
                ? !formData.user_name
                : !formData.user_name ||
                !formData.password ||
                !formData.confirm_password
            }
            onClick={!isEdit ? handleCreateUser : handleEditUser}
          />
          <ECPButton
            label="cancel"
            variant="outlined"
            className="cancel-btn"
            onClick={handleCancel}
          />
        </ECPBox>
      </ECPGrid>
    </ECPGrid>
  );
};

export default CreateUserForm;
