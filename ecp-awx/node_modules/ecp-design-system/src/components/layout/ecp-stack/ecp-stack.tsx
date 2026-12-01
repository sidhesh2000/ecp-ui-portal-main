import { Stack, StackProps } from "@mui/material";

interface ECPStackProps extends StackProps {
    children?: React.ReactNode;
}

const ECPStack: React.FC<ECPStackProps> = ({ children, ...rest }) => {
    return (
        <Stack {...rest}>
            {children}
        </Stack>
    );
};

export default ECPStack;