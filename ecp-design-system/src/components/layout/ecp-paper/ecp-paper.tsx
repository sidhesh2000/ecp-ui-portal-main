import { Paper, PaperProps } from "@mui/material";

interface ECPPaperProps extends PaperProps {
    children?: React.ReactNode;
}

const ECPPaper: React.FC<ECPPaperProps> = ({ children, ...rest }) => {
    return (
        <Paper {...rest}>
            {children}
        </Paper>
    );
};

export default ECPPaper;