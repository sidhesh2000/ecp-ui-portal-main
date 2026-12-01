import React from 'react';
import './ecp-switch.scss';
import { Switch, SwitchProps, FormControlLabel } from '@mui/material';

interface ECPSwitchProps extends SwitchProps {
    label?: React.ReactNode;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    className?: string;
}

const ECPSwitch: React.FC<ECPSwitchProps> = ({
    label,
    onChange,
    className,
    ...rest
}) => {
    return label ? (
        <FormControlLabel
            className={className}
            control={
                <Switch
                    className="ecp-switch"
                    onChange={onChange}
                    slotProps={{ input: { 'aria-label': 'controlled' } }}
                    {...rest}
                />
            }
            label={label}
        />
    ) : (
        <Switch
            className={`ecp-switch${className ? ` ${className}` : ''}`}
            onChange={onChange}
            slotProps={{ input: { 'aria-label': 'controlled' } }}
            {...rest}
        />
    );
};

export default ECPSwitch;
