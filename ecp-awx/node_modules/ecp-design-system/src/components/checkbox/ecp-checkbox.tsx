import './ecp-checkbox.scss'

import { Checkbox, CheckboxProps, FormControlLabel } from "@mui/material";
interface ECPCheckboxProps extends CheckboxProps {
    label?: React.ReactNode;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    className?: string;
    size?: 'small' | 'medium' | 'large';
}

const ECPCheckbox: React.FC<ECPCheckboxProps> = ({
    label, onChange, className, size = 'medium',
    ...rest

}) => {
    // Dynamic class name based on size
    const sizeClassName = `ecp-checkbox ecp-checkbox--${size}`;

    return label ? (
        <FormControlLabel
            className={className}
            control={
                <Checkbox
                    className={sizeClassName}
                    onChange={onChange}
                    size={size}
                    {...rest} />}
            label={label}

        />

    )
        :

        (


            <Checkbox
                className={sizeClassName}
                onChange={onChange}
                size={size}
                {...rest}
            />

        );
};

export default ECPCheckbox; 