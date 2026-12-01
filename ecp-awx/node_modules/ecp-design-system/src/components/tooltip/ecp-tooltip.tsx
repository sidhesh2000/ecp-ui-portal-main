import React from "react";
import Tooltip, { TooltipProps } from "@mui/material/Tooltip";

interface ECPTooltipProps extends TooltipProps {
  title: React.ReactNode;
  children: React.ReactElement;
}

const ECPTooltip: React.FC<ECPTooltipProps> = ({
  title,
  placement = "bottom",
  arrow = false,
  children,
  ...rest
}: TooltipProps) => {
  return (
    <Tooltip
      title={title}
      placement={placement}
      arrow={arrow}
      slotProps={{
        popper: {
          modifiers: [
            {
            name: "offset",
            options: {
              offset: [0, 0],
            },
          },
        ],
    },
    tooltip: {
      sx: {
        margin: 0,
        sx: {
        maxWidth: 300,      
        whiteSpace: 'normal',
        textAlign: 'center',
        '&[data-popper-placement*="bottom"]': {
          marginTop: '3px !important', 
        },
      },
      },
    },
      }}
      {...rest}
    >
      {children}
    </Tooltip>
  );
};

export default ECPTooltip;