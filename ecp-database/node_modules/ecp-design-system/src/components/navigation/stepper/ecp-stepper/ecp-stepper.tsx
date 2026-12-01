import Stepper from "@mui/material/Stepper";
import type { StepperProps } from "@mui/material";

interface ECPStepperProps extends StepperProps {
    children?: React.ReactNode;
}

const ECPStepper: React.FC<ECPStepperProps> = ({ children, ...rest }) => {
    return (
        <Stepper {...rest}>
            {children}
        </Stepper>
    );
};

export default ECPStepper;