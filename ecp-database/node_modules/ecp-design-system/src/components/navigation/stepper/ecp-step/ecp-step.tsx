import Step from "@mui/material/Step";
import type { StepProps } from "@mui/material";

const ECPStep: React.FC<StepProps & { children?: React.ReactNode }> = ({ children, ...rest }) => {
    return (
        <Step {...rest}>
            {children}
        </Step>
    );
};

export default ECPStep;