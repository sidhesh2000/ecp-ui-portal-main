import { TextFieldProps, TextField } from "@mui/material";

interface ECPInputprops extends Omit<TextFieldProps, "onChange"> {
  value?: string;
  id: string;
  label: string;
  type?: string;
  onChange?: (e: any) => void;
  onFocus?: (e: any) => void;
  setValue?: (value: string) => void;
  sx?: TextFieldProps["sx"];
}

const ECPInput = ({
  value,
  id,
  label,
  type = "text",
  setValue,
  sx,
  onChange,
  onFocus,
  ...rest
}: ECPInputprops) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) onChange?.(event);
    // const val = event.target.value;
    //  setValue(val);
  };

  const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    if (onFocus) onFocus?.(event);
  };

  return (
    <TextField
      {...rest}
      id={id}
      label={label}
      type={type}
      value={value}
      onChange={handleChange}
      onFocus={handleFocus}
      spellCheck={false}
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
        ...sx,
      }}
    />
  );
};

export default ECPInput;
