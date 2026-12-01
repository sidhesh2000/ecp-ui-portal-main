import React from "react";
import "./ecp-radiobutton.scss";
import {
  RadioGroup,
  RadioGroupProps,
  FormControlLabel,
  Radio,
  RadioProps,
  FormControl,
  FormLabel,
} from "@mui/material";

interface RadioOption {
  label?: React.ReactNode;
  value?: string;

  className?: string;
}

interface ECPRadioGroupProps extends Omit<RadioGroupProps, "children"> {
  options: RadioOption[];
  label?: React.ReactNode;
  className?: string;
  radioClassName?: string;
  size?: RadioProps["size"];
  direction?: "row" | "column";
  disabled?: boolean;
}

const ECPRadioGroup: React.FC<ECPRadioGroupProps> = ({
  options,
  label,
  className,
  radioClassName,
  direction = "row",
  size,
  disabled = false,
  ...rest
}) => {
  const radioGroup = (
    <RadioGroup row={direction === "row"} {...rest}>
      {options.map((option) => (
        <FormControlLabel
          key={option.value}
          label={option.label}
          value={option.value}
          disabled={disabled}
          control={
            <Radio
              size={size}
              className={option.className || radioClassName || "radiobutton"}
            />
          }
        />
      ))}
    </RadioGroup>
  );

  // If label provided, wrap in FormControl
  if (label) {
    return (
      <FormControl className={className}>
        <FormLabel component="legend">{label}</FormLabel>
        {radioGroup}
      </FormControl>
    );
  }

  // Otherwise return just the RadioGroup
  return <div className={className}>{radioGroup}</div>;
};

export default ECPRadioGroup;
