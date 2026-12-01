import React, { useState } from "react";
import {
  Select,
  SelectProps,
  FormControl,
  InputLabel,
  MenuItem,
  FormHelperText,
} from "@mui/material";
import "./ecp-select.scss";
import Encrypted from '../../../public/images/assets/Shield.svg'
import ECPTooltip from "../tooltip";

export interface SelectOption {
  label: string | React.ReactNode;
  value: string | number;
  encrypted?: string | boolean;
}

interface ECPSelectProps extends Omit<SelectProps, "children"> {
  options: SelectOption[];
  label?: string | React.ReactNode;
  className?: string;
  placeholder?: string;
  allowEmpty?: boolean;
  onSelect?: (value: string | any) => void;
  value?: string | number | "";
  variant?: "outlined" | "filled" | "standard";
  size?: "small" | "medium";
  error?: boolean;
  helperText?: string;
  showImage?: boolean;
}

const ECPSelect: React.FC<ECPSelectProps> = ({
  options,
  label,
  required = false,
  className,
  placeholder,
  allowEmpty = true,
  onSelect,
  value,
  variant = "outlined",
  size = "small",
  error,
  helperText,
  showImage = false,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);
  const filteredOptions = options.filter(
    (option) => option.value !== "action" && option.value !== "select"
  );

  const hasValue = value !== "" && value !== undefined && value !== null;
  const shouldShrink = hasValue || focused || !!placeholder;
  const baseId = rest?.name || rest?.id || "ecp-select";
  const labelId = `${baseId}-label`;
  const selectId = `${baseId}-select`;


  // Get the selected option to display with image
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <FormControl
      fullWidth
      className={`ECP-Select ${className || ""}`}
      variant={variant}
      size={size}
      error={error}
    >
      {label && (
        <InputLabel
          shrink={shouldShrink}
          required={required}
          htmlFor={selectId}
          id={labelId}
          sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
            "&.Mui-focused": {
              color: "#0081a7",
            },
          }}
        >
          {label}
        </InputLabel>
      )}
      <Select
        labelId={labelId}
        id={selectId}
        label={typeof label === "string" ? label : baseId}
        displayEmpty
        value={value || ""}
        onChange={(e) => onSelect?.(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        renderValue={(selected) => {
          if (!selected && selected !== 0) {
            return <em>{placeholder}</em>;
          }
          const isEncrypted = selectedOption?.encrypted?.toString().toLowerCase() === 'yes';
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>

              <span>{String(selectedOption?.label) || String(selected)}</span>
              {showImage && selectedOption && isEncrypted && (
                <ECPTooltip
                  title="Encrypted"
                  placement="top"
                  arrow={true}
                >
                  <img
                    loading="lazy"
                    width="20"
                    height="20"
                    src={Encrypted}
                    alt=""
                    style={{ flexShrink: 0 }}
                  />
                </ECPTooltip>
              )}
            </div>
          );
        }}
        sx={{
          "& .MuiOutlinedInput-notchedOutline legend": {
            // collapse legend when not shrunk
            // MUI toggles width with shrink; this ensures no visual gap
            width: 0,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#0081a7 !important",
            borderWidth: "2px",
          },
        }}
        MenuProps={{
          PaperProps: {
            sx: {
              maxHeight: 300,
              width: 'auto', // Allow paper to size based on anchor
              '& .MuiMenuItem-root': {
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                width: '100%', // Use full width of the dropdown
                minWidth: 'inherit', // Inherit minimum width from parent
              },
            },
          },
          anchorOrigin: {
            vertical: 'bottom',
            horizontal: 'left',
          },
          transformOrigin: {
            vertical: 'top',
            horizontal: 'left',
          },
        }}
        {...rest}
      >
        {placeholder && (
          <MenuItem
            value=""
            disabled={!allowEmpty}
            sx={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            <em>{placeholder}</em>
          </MenuItem>
        )}
        {filteredOptions.map((option) => (
          <MenuItem
            key={option.value}
            value={option.value}
            title={typeof option.label === 'string' ? option.label : ''}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >

            <span>{option.label}</span>
            {showImage && (option?.encrypted?.toString().toLowerCase() === 'yes') && (
              <ECPTooltip
                title="Encrypted"
                placement="top"
                arrow={true}
              >
                <img
                  loading="lazy"
                  width="20"
                  height="20"
                  src={Encrypted}
                  alt=""
                  style={{ flexShrink: 0 }}
                />
              </ECPTooltip>
            )}
          </MenuItem>
        ))}
      </Select>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
};

export default ECPSelect;
