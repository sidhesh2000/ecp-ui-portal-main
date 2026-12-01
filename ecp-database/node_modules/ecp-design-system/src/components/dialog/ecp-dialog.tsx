import { Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import "./ecp-dialog.scss";

export interface DialogAction {
    label?: string;
    onClick?: () => void;

}
export interface ECPDialogProps {
    className?: string;
    open: boolean;
    onClose?: () => void;
    title: string | React.ReactNode;
    body?: React.ReactNode;
    actions?: React.ReactNode;
    sx?: object;
    slotProps?: {
        backdrop?: {
            sx?: object
        }
    }
}
const ECPDialog: React.FC<ECPDialogProps> = ({
    className,
    open,
    onClose, sx, slotProps, title, body, actions = [] }) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            sx={sx}
            className={className}
            slotProps={{
                backdrop: {
                    sx: {
                        backdropFilter: "blur(6px)",
                        backgroundColor: "rgba(0,0,0,0.25)", ...(slotProps?.backdrop?.sx)
                    }
                }
            }}


        >
            <DialogTitle className="ecp-dialog-title-wrap">
                {typeof title === 'string' ? (
                    <Typography className="ecp-dialog-title-text1">
                        {title}
                    </Typography>
                ) : (
                    title
                )}
            </DialogTitle>
            <DialogContent>
                {body}
            </DialogContent>
            <DialogActions>
                {actions}
            </DialogActions>

        </Dialog>

    );
}

export default ECPDialog;