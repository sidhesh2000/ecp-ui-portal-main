import React from "react";
import { TextFieldProps, TextField } from "@mui/material";

interface ECPNumberFieldProps extends Omit<TextFieldProps, "type"> {
  value?: number | string;
  id: string;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  sx?: TextFieldProps["sx"];
  className?: string;
}

const ECPNumberField: React.FC<ECPNumberFieldProps> = ({
  value,
  id,
  label,
  min,
  max,
  step = 1,
  className,
  sx,
  ...rest
}: ECPNumberFieldProps) => {
  return (
    <TextField
      {...rest}
      id={id}
      label={label}
      type="number"
      value={value}
      className={className}
      spellCheck={false}
      sx={{
        width: "100% ",
        minWidth: "100% ",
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
        "& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button":
          {
            opacity: 1,
          },
        ...sx,
      }}
      slotProps={{
        input: {
          inputProps: {
            min: min,
            max: max,
            step: step,
            inputMode: "numeric",
          },
        },
      }}
    />
  );
};

export default ECPNumberField;
