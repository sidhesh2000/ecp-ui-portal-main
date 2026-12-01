import { Snackbar } from "@mui/material";
import type { SnackbarProps } from "@mui/material";

const ECPSnackbar: React.FC<SnackbarProps> = ({ ...rest }) => {
    return (
        <Snackbar {...rest} />
    );
};

export default ECPSnackbar;