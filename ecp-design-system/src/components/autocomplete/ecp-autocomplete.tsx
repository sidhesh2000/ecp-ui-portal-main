import { Autocomplete, TextField, AutocompleteProps, TextFieldProps } from "@mui/material";

export interface AutocompleteOption {
    label: string;
    value: string | number;
    id?: string | number;
}

interface ECPAutocompleteProps extends Omit<AutocompleteProps<AutocompleteOption, boolean, boolean, boolean>, 'options' | 'renderInput'> {
    options: AutocompleteOption[];
    label?: string;
    placeholder?: string;
    helperText?: string;
    error?: boolean;
    required?: boolean;
    variant?: 'outlined' | 'filled' | 'standard';
    size?: 'small' | 'medium';
    className?: string;
    textFieldProps?: Partial<TextFieldProps>;
}

const ECPAutocomplete: React.FC<ECPAutocompleteProps> = ({
    options,
    label,
    placeholder,
    helperText,
    error = false,
    required = false,
    variant = 'outlined',
    size = 'medium',
    className,
    textFieldProps,
    ...rest
}) => {
    return (
        <Autocomplete
            options={options}
            getOptionLabel={(option: any) => {
                if (typeof option === 'string') return option;
                return option?.label || option?.name || '';
            }}
            isOptionEqualToValue={(option, value) => {
                if (option?.id !== undefined && value?.id !== undefined) {
                    return option.id === value.id;
                }
                if (option?.value !== undefined && value?.value !== undefined) {
                    return option.value === value.value;
                }
                return option === value;
            }}
            className={className}
            size={size}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label={label}
                    placeholder={placeholder}
                    helperText={helperText}
                    error={error}
                    required={required}
                    variant={variant}
                    {...textFieldProps}
                />
            )}
            {...rest}
        />
    );
};

export default ECPAutocomplete;