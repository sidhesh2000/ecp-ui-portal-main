import StepLabel from "@mui/material/StepLabel";
import type { StepLabelProps } from "@mui/material";

const ECPStepLabel: React.FC<StepLabelProps & { children?: React.ReactNode }> = ({ children, ...rest }) => {
    return (
        <StepLabel {...rest}>
            {children}
        </StepLabel>
    );
};

export default ECPStepLabel;