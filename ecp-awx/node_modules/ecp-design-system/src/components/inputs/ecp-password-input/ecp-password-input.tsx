import {
  TextFieldProps,
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { useState } from "react";
import { Visibility, VisibilityOff } from "@mui/icons-material";

interface PasswordInputprops extends Omit<TextFieldProps, "onChange"> {
  value?: string;
  id: string;
  label: string;
  onChange?: (e: any) => void;
  onFocus?: (e: any) => void;
  setValue?: (value: string) => void;
  // errorText?: string;
  onValidate?: (value: string) => void;
}

const ECPPasswordInput = ({
  value,
  id,
  label,
  setValue,
  onValidate,
  onChange,
  onFocus,
  ...rest
}: PasswordInputprops) => {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<any>(false);

  const handleTogglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // const val = event.target.value;
    // setValue(val);
    // if (onValidate) onValidate(val);
    if (onChange) onChange?.(event);
  };

  const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    if (onFocus) onFocus?.(event);
  };

  return (
    <TextField
      {...rest}
      id={id}
      label={label}
      type={showPassword ? "text" : "password"}
      value={value}
      onChange={handleChange}
      onFocus={handleFocus}
      // error={Boolean(errorText)}
      spellCheck={false}
      // helperText={errorText}
      sx={{
        width: "100% !important",
        minWidth: "100% !important",
        "& .MuiFormControl-root": {
          width: "100% !important",
        },
        "& .MuiOutlinedInput-root": {
          width: "100% !important",
          "&.Mui-focused fieldset": {
            borderColor: "#0081a7 !important",
          },
        },
        "& .MuiInputLabel-root": {
          "&.Mui-focused": {
            color: "#0081a7 !important",
          },
        },
      }}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={handleTogglePassword} edge="end">
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
};

export default ECPPasswordInput;
