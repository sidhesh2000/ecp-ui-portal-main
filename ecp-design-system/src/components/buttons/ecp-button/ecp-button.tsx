import { Button } from "@mui/material";
import type { ButtonProps } from "@mui/material";
import ECPMuiIcon from "../../icons/ecp-mui-icon";
import Stack from "@mui/material/Stack";

interface ECPButtonProps extends ButtonProps {
    label: React.ReactNode;
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
    className?: string;
    iconName?: string;
    useDefaultDimensions?: boolean;
    iconPosition?: 'before' | 'after'; // before: icon left of label, after: icon right of label
}

const ECPButton: React.FC<ECPButtonProps> = ({
    label, onClick, 
    variant = 'contained', 
    type = 'button', 
    className, 
    iconName, 
    iconPosition = 'before',
    useDefaultDimensions = true,
    sx,
    ...rest

}) => {



    
const buttonColor = rest.color ?? "primary";
const isError = buttonColor === "error";

const commonButtonStyles =
  variant === "outlined"
    ? {
        borderColor: isError ? "#D81C35" : "#00356080",
        color: isError ? "#D81C35" : "#003560",
        // fontWeight: 600,
  
        backgroundColor: "transparent",
        "&:hover": {
          borderColor: isError ? "#B5172C" : "#002744",
          color: isError ? "#B5172C" : "#002744",
          backgroundColor: "transparent",
        },
      }
    : {
        backgroundColor: isError ? "#D81C35" : "#0081a7",
        color: "#f5f5f5",
        fontWeight: 500,
        fontSize: "0.8rem",
        padding: "4px 10px",
        "&:hover": {
          backgroundColor: isError ? "#B5172C" : "#006b8b",
        },
        "&:disabled, &.Mui-disabled": {
          backgroundColor: "#cccccc",
          color: "#ffffff",
          cursor: "not-allowed",
          opacity: 0.7,
        },
      };

    
        //     const isCancelButton =
        // variant === "outlined" &&
        // rest.color !== "error" &&
        // typeof label === "string" &&
        // label.trim().toLowerCase() === "cancel";
 
    const buttonContent = iconName ? (
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', display: 'flex' }}>
            {iconPosition === 'before' && <ECPMuiIcon iconName={iconName} />}
            <span>{label}</span>
            {iconPosition === 'after' && <ECPMuiIcon iconName={iconName} />}
        </Stack>
    ) : label;

    return (
        <Button
            variant={variant}
            type={type}
            onClick={onClick}
            className={className}
            sx={{
                ...(useDefaultDimensions && {
                    width: "11.875rem",
                    height: "2.625rem",
                }),
                
        //         ...(isCancelButton && {
        //   borderColor: "#003560",
        //   color: "#003560",
        //   backgroundColor: "transparent",
        //   "&:hover": {
        //     borderColor: "#002744",
        //     color: "#002744",
        //     backgroundColor: "transparent",
        // //   },
        // }),

                ...commonButtonStyles,
                ...sx,
            }}
            {...rest}
        >
            {buttonContent}
        </Button>
    )
}

export default ECPButton; 