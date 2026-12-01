import React from 'react';
import { Box } from '@mui/material';

interface ECPTabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
    sx?: any;
    [key: string]: any;
}

const ECPTabPanel: React.FC<ECPTabPanelProps> = (props) => {
    const { children, value, index, sx, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`ecp-tabpanel-${index}`}
            aria-labelledby={`ecp-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3, ...sx }}>
                    {children}
                </Box>
            )}
        </div>
    );
};

export default ECPTabPanel;