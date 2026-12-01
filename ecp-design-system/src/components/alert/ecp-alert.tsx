import { Alert, AlertTitle, IconButton } from "@mui/material";
import type { AlertColor, AlertProps } from "@mui/material";
import ECPIcon from "../icons/ecp-icon";
import { useEffect, useState } from "react";

export interface ECPAlertProps extends AlertProps {
  title?: string;
  severity?: AlertColor;
  message?: string | React.ReactNode;
  showIcon?: boolean;
  showCloseButton?: boolean;
  className?: string;
  errorTime?: number;
  successTime?: number;
  onClose?: () => void;
}

const ECPAlert: React.FC<ECPAlertProps> = ({
  title,
  severity = "info",
  message,
  showIcon = true,
  className,
  showCloseButton,
  onClose,
  errorTime = 30000,
  successTime = 5000,
  ...props
}) => {
  const [open, setOpen] = useState(true);

  const handleAction = () => {
    setOpen(false);

    if (onClose) {
      onClose();
    }
  };

  const shouldShowCloseButton = showCloseButton ?? severity === "error";

  useEffect(() => {
    if (!open) return;
    
    const timeout = severity === "success" ? successTime : errorTime;
    
    const timer = setTimeout(() => {
      setOpen(false);
      onClose?.();
    }, timeout);
  
    return () => clearTimeout(timer);
  }, [open, severity, successTime, errorTime, onClose]);

  // Don't render if not open
  if (!open) return null;

  return (
    <Alert
      severity={severity}
      icon={showIcon ? undefined : false}
      className={className}
      action={
        shouldShowCloseButton ? (
          <IconButton color="inherit" size="small" onClick={handleAction}>
            <ECPIcon iconName="close" />
          </IconButton>
        ) : null
      }
      {...props}
    >
      {title && <AlertTitle>{title}</AlertTitle>}
      {message}
    </Alert>
  );
};

export default ECPAlert;
