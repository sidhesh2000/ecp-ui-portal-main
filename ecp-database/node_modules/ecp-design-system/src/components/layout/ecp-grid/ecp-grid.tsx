import { Grid } from "@mui/material";
import type { GridProps } from "@mui/material";

interface ECPGridProps extends GridProps {
    children?: React.ReactNode;
}

const ECPGrid: React.FC<ECPGridProps> = ({ children, ...rest }) => {
    return (
        <Grid {...rest}>
            {children}
        </Grid>
    );
};

export default ECPGrid;