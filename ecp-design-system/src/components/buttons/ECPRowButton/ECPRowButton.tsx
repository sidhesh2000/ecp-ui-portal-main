import { Button } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteIcon from "@mui/icons-material/Delete";

interface ECPRowButtonProps  {
  handleRowClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  label?: string;
  disabled?: boolean;
  btnType?: string;
  isEndIcon?: boolean;
  startIcon?: React.ReactNode; 
  endIcon?: React.ReactNode; 
  bg?: string;
}

interface ButtonConfig {
  text: string;
  bg: string;
  color: string;
  startIcon: React.ReactNode; 
  endIcon: React.ReactNode; 
  hoverBg: string;
  padding?: string;
  maxWidth?: string;
  minWidth?: string;
  paddingLeft?: string;
}



const ECPRowButton = ({
  handleRowClick,
 label,
  disabled = false,
  btnType,
  isEndIcon,
  startIcon,
  endIcon,
  bg
}: ECPRowButtonProps) => {

  // Default config (for "action" type)
  let config :ButtonConfig = {
    text: label || "ACTION",
    bg: "#bababa",
    color: "#000",
    startIcon: null,
    endIcon: isEndIcon ? <MoreVertIcon /> : '',
    hoverBg: "#a0a0a0",
  };

  switch (btnType) {
    case "edit":
      config = {
        ...config,
        text: label || "EDIT SECURITY GROUP",
        endIcon: isEndIcon ? <MoreVertIcon /> : '',
        bg: "#bababa",
        color: "#000",
        hoverBg: "#9a9a9a",
      };
      break;

    case "delete":
      config = {
        ...config,
        text: label || "DELETE",
        bg: "#D81C35",
        color: "#fff",
        startIcon:<DeleteIcon />,
        endIcon: null,
        hoverBg: "#b01428", // darker red on hover
      };
      break;

      case "view":
      config = {
        ...config,
        text: label || "VIEW RULES",
        endIcon:null,
        bg: "#F0F0F0",
        color: "#000",
        hoverBg: "#FAFAFA",
      };
      break;

    // “action” uses default config
    default:
      config = {
        ...config,
        text: label || "ACTION",
        color: "#fff",
        startIcon: startIcon || null,
        endIcon: endIcon || null,
        bg: bg || 'bababa',
        padding: "0",
        maxWidth: "20px",
        minWidth: "40px",
        paddingLeft: "10px"
      };
  }


  return (
    <Button
      size="small"
      variant="contained"
      disabled={disabled}
      onClick={(event) => handleRowClick?.(event)}
      startIcon={(config.startIcon)}
      endIcon={config.endIcon}
      sx={{
        backgroundColor: config.bg,
        color: config.color,
        minWidth: config.minWidth? config.minWidth: 90,
        maxWidth: config.maxWidth? config.maxWidth: 190,
        height: 32,
        padding: config.padding && config.padding,
        paddingLeft: config.paddingLeft && config.paddingLeft,
        textTransform: "none",
        textAlign: "left",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        "&:hover": { backgroundColor: config.hoverBg },
      }}
    >
      {config.text}
    </Button>
  );
};

export default ECPRowButton;