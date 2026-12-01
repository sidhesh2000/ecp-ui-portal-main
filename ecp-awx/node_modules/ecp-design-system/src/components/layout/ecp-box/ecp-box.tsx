import { Box } from "@mui/material";
import type { BoxProps } from "@mui/material";

interface ECPBoxProps extends BoxProps {
    children?: React.ReactNode;
}

const ECPBox: React.FC<ECPBoxProps> = ({ children, ...rest }) => {
    return (
        <Box {...rest}>
            {children}
        </Box>
    );
};

export default ECPBox;