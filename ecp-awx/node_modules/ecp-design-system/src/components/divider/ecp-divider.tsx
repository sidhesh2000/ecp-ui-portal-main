import { Divider, Typography } from "@mui/material";
import { borderColor, SxProps } from "@mui/system";

interface ECPDividerProps {
    label?: string;
    orientation?: "horizontal" | "vertical";
    variant?: "fullWidth" | "inset" | "middle";
    color?: string;
    sx?: SxProps;
    labelSx?: SxProps;
}

const ECPDivider: React.FC<ECPDividerProps> = ({
    label,
    orientation = "horizontal",
    variant = "middle",
    color = "green",
    sx = {},
    labelSx = {}


}) => {
    if (label) {
        return (
            <Divider
                textAlign="center"
                orientation={orientation}
                variant={variant}
            >
                <Typography
                    variant="body2"
                    color="text.secondary">{label}</Typography>
            </Divider>


        )
    }
    return (
        <Divider
            orientation={orientation}
            variant={variant} />

    )
}

export default ECPDivider;