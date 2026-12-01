import { Typography, TypographyProps } from "@mui/material";

interface ECPTypographyProps extends TypographyProps {
    children?: React.ReactNode;
    className?: string;
    sx?: any;
}

const ECPTypography: React.FC<ECPTypographyProps> = ({
    children,
    className,
    sx,
    ...rest
}) => {
    return (
        <Typography className={className} sx={sx} {...rest}>
            {children}
        </Typography>
    )
}

export default ECPTypography