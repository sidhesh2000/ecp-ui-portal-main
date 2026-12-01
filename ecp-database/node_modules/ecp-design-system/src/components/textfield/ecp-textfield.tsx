import "./ecp-textfield.scss";
import React, { useState } from "react";
import { TextField, TextFieldProps } from "@mui/material";

interface ECPTextFieldProps extends TextFieldProps<"outlined"> {
  className?: string;
  ishelpertext?: boolean;
}

const ECPTextField: React.FC<ECPTextFieldProps> = ({
  className,
  ishelpertext = true,
  value: propValue,
  onChange: propOnChange,
  onBlur: propOnBlur,
  error: propError,
  helperText: propHelperText,
  ...rest
}) => {
  // internal validation state used only if parent doesn't provide its own control
  const [internalValue, setInternalValue] = useState("");
  const [internalError, setInternalError] = useState("");
  const [touched, setTouched] = useState(false);

  const validation = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const regEX = /^[a-zA-Z0-9@._-]*$/;

    setInternalValue(val);
    setTouched(true);

    if (regEX.test(val)) {
      setInternalError("");
    } else {
      setInternalError("Invalid Character");
    }

    // if parent provided an onChange handler, call it as well
    if (propOnChange) propOnChange(e);
  };

  // wrapper so we always mark touched on user interaction
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTouched(true);
    if (propOnChange) {
      propOnChange(e);
    } else {
      validation(e);
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setTouched(true);
    if (propOnBlur) propOnBlur(e);
  };

  // determine which value to use (controlled by parent or internal)
  const valueToUse = propValue !== undefined ? propValue : internalValue;

  // required validation: if field is marked required and value is empty, show required error only after touch or change
  const isRequired = Boolean(rest.required);
  const isEmptyValue =
    valueToUse === "" || valueToUse === null || valueToUse === undefined;
  const requiredError = isRequired && isEmptyValue && touched;

  // final error state prefers parent-provided propError, otherwise internal validation or required error
  const errorToUse =
    propError !== undefined
      ? Boolean(propError)
      : Boolean(internalError) || requiredError;

  // helper text: when required error, show a generic message that includes the field label
  const helperTextToUse = requiredError
    ? `${rest.label} is required`
    : propHelperText !== undefined
    ? propHelperText
    : internalError || " ";

  // merge inputProps with aria attributes for accessibility
  const mergedInputProps = {
    ...(rest.inputProps ?? {}),
    "aria-invalid": errorToUse ? true : undefined,
    "aria-required": isRequired ? true : undefined,
  };

  return (
    <TextField
      className={className ?? "ECP-Textfield"}
      value={valueToUse}
      onChange={handleChange}
      onBlur={handleBlur}
      error={Boolean(errorToUse)}
      {...rest}
      inputProps={mergedInputProps}
      sx={{ marginBottom: "16px" }}
      helperText={helperTextToUse}
      slotProps={{
        formHelperText: ishelpertext
          ? {}
          : {
              sx: {
                display: "none",
                m: "0",
                p: "0",
                minHeight: "0",
                visibility: "hidden",
                "& .Mui-focused": {
                  borderColor: "#0081a7 !important",
                },
              },
            },
      }}
    />
  );
};

export default ECPTextField;
