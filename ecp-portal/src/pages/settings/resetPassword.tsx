
import React from "react";

import { ECPGrid, ECPBox,ECPTypography , ECPPasswordInput} from "ecp-design-system";

export type ChangePasswordTabHandle = {
  submit: () =>
    | { ok: true; data: { currentPassword: string; newPassword: string; confirmPassword: string } }
    | { ok: false };
  clearFields: () => void;
};

export const ChangePasswordTab = React.forwardRef<
  ChangePasswordTabHandle,
  {}
>(({ }, ref) => {
  

  const [form, setForm] = React.useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [errors, setErrors] = React.useState({
    newPassword: "",
    confirmPassword: ""
  });

  const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{8,}$/;

  React.useImperativeHandle(ref, () => ({
    submit: () => {
      const nextErrors = {
        newPassword: "",
        confirmPassword: ""
      };
     if (!form.newPassword) {
    nextErrors.newPassword = "New password is required";
    } else if (!PASSWORD_REGEX.test(form.newPassword)) {
      nextErrors.newPassword =
        "Password must be at least 8 characters long and include 1 uppercase, 1 lowercase, and 1 special character";
    }
      if (form.newPassword !== form.confirmPassword)
        nextErrors.confirmPassword = "Passwords do not match";
      setErrors(nextErrors);
      const hasError = Object.values(nextErrors).some(Boolean);
      if (hasError) return { ok: false } as const;
      return {
        ok: true,
        data: {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword
        }
      } as const;
      },
    clearFields: () => {
      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      setErrors({
        newPassword: "",
        confirmPassword: ""
      });
    }
  }));



  return (
    <ECPBox>

      <ECPTypography
        variant="body2"
        color="text.secondary"
        sx={{
          fontFamily:"regular",
          fontWeight:400,
          fontSize:"14px",
          mb:4,
          mt:2,
          color:"#000000"
        }}
      >
       Change Your Password. We highly recommend you create a strong one.
      </ECPTypography>

      <ECPGrid container spacing={2}>
        {/* Current Password */}
        <ECPGrid size={10}>
          <ECPPasswordInput
                id="reset-pass"
                required
                label="Current Password"
                placeholder="Enter your old password here"
                value={form.currentPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm((s) => ({ ...s, currentPassword: e.target.value }))
                }
                size="small"
                
              />
        </ECPGrid>

        {/* New Password */}
        <ECPGrid size={10}>
          <ECPPasswordInput
                id="new-pass"
                required
                label="New Password"
                placeholder="Enter new password here"
                value={form.newPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm((s) => ({ ...s, newPassword: e.target.value }))
                }
                error={Boolean(errors.newPassword)}
                helperText={errors.newPassword}
                size="small"
               
              />
        </ECPGrid>

        {/* Confirm New Password */}
        <ECPGrid size={10}>

          <ECPPasswordInput
                id="confirm-pass"
                required
                label="Confirm New Password"
                placeholder="Re-enter new password here"
                value={form.confirmPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm((s) => ({ ...s, confirmPassword: e.target.value }))
                }
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword}
                
                size="small"
              />
          
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
});

ChangePasswordTab.displayName = "ChangePasswordTab";


