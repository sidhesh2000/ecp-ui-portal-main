import React from "react";
import { ECPMenu, ECPMenuItem } from "../navigation";

export interface ECPTabContextMenuProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  onCloseOthers: () => void;
  onCloseAll: () => void;
}

export default function ECPTabContextMenu({
  anchorEl,
  open,
  onClose,
  onCloseOthers,
  onCloseAll,
}: ECPTabContextMenuProps) {
  return (
    <ECPMenu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      transformOrigin={{ vertical: "top", horizontal: "left" }}
      slotProps={{
        paper: {
          elevation: 0,
          sx: {
            filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
          },
        },
        backdrop: {
          sx: {
            backdropFilter: "blur(6px)",
            backgroundColor: "rgba(0, 0, 0, 0.25)",
            top: "112px !important",
          },
        },
      }}
    >
      <ECPMenuItem
        onClick={() => {
          onCloseOthers();
          onClose();
        }}
      >
        Close Others Tabs
      </ECPMenuItem>

      <ECPMenuItem
        onClick={() => {
          onCloseAll();
          onClose();
        }}
      >
        Close All Tabs
      </ECPMenuItem>
    </ECPMenu>
  );
}
