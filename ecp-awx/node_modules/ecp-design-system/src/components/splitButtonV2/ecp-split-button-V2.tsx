
import * as React from 'react';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import type { SxProps, Theme } from '@mui/material/styles';
import ECPMuiIcon from '../icons/ecp-mui-icon';

export type SplitAction = {
  // id for actions
  id: string;
  /** Visible text of the menu item */
  label: React.ReactNode;
  /** Callback invoked when the item is clicked */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void | Promise<void>;
  /** Optional icon on the left side */
  icon?: React.ReactNode;
  //item list color
  itemListColor?: string;
  /** Disable the menu item */
  isDisabled?: boolean;
  /** Insert a divider *before* this item */
  dividerBefore?: boolean;
  iconName?: string;

};

export type ECPSplitButtonV2Props = {
  /** Main button label */
  label: React.ReactNode;
  /** Main button click handler (optional) */
  onMainBtnClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  /** second button click handler (optional) */
  onSecondBtnClick?: () => void | Promise<void>;
  /** Items shown in the 3‑dot menu */
  actions: SplitAction[];
  // label color
  labelColor?: string;
  /** Styling/options (all optional) */
  variant?: 'contained' | 'outlined' | 'text';
  btnColor?: string;
  size?: 'small' | 'medium' | 'large';
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  disabled?: boolean;
  mainBtnDisabled?: boolean;
  moreActionDisabled?: boolean;
  fullWidth?: boolean;
  /** Control menu alignment if desired */
  menuAnchorOrigin?: { vertical: 'top' | 'bottom'; horizontal: 'left' | 'right' };
  menuTransformOrigin?: { vertical: 'top' | 'bottom'; horizontal: 'left' | 'right' };
  iconName?: string;
  sx?: SxProps<Theme>;
};

/**
 * ECPSplitButton — a compact split button with a primary action and a 3-dot menu.
 * Minimal inputs: `label`, `actions[]`, optional `onClick`.
 */
const ECPSplitButtonV2: React.FC<ECPSplitButtonV2Props> = ({
  label,
  onMainBtnClick,
  onSecondBtnClick,
  actions,
  labelColor,
  // sensible defaults 
  variant = 'contained',
  btnColor,
  size = 'small',
  startIcon,
  endIcon,
  disabled = false,
  mainBtnDisabled = false,
  moreActionDisabled = false,
  fullWidth = false,
  menuAnchorOrigin = { vertical: 'bottom', horizontal: 'right' },
  menuTransformOrigin = { vertical: 'top', horizontal: 'right' },
  sx,
  iconName
}) => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const menuOpen = Boolean(anchorEl);

  const onOpenMenu = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
    onSecondBtnClick && onSecondBtnClick()
  }
  const onCloseMenu = () => setAnchorEl(null);

  const onKeyDownIcon = (e: React.KeyboardEvent<HTMLElement>) => {
    // ↓ opens menu to support quick keyboard access
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setAnchorEl(e.currentTarget as unknown as HTMLElement);
    }
  };


  return (
    <ButtonGroup
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      aria-label="Basic button group"
      sx={{
        '& .MuiButtonGroup-firstButton': {
          backgroundColor: btnColor || '#f0f0f0',
          borderRight: '1px solid rgb(189, 189, 189)',
          opacity: '87%',
        },
        '& .MuiButtonGroup-middleButton': {
          backgroundColor: '#f0f0f0',
          borderRight: "none",
          borderRadius: "0 4px 4px 0",
          color: "black",
          opacity: '87%',
        },
        ...sx

      }}

    >
      {/* main button */}
      <Button
        onClick={onMainBtnClick}
        startIcon={startIcon}
        endIcon={endIcon}
        disabled={disabled ? true : mainBtnDisabled ? true :false}
        aria-label={
          typeof label === 'string' ? `${label} (primary action)` : 'Primary action'
        }
        sx={{
          color: labelColor || "black"
        }}
      >
        {label}
      </Button>

      {/* more action button section */}
      <Button
        onClick={onOpenMenu}
        onKeyDown={onKeyDownIcon}
        disabled={disabled ? true : moreActionDisabled ? true :false}
        aria-label="More actions"
        aria-controls={menuOpen ? 'ecp-split-menu' : undefined}
        aria-haspopup="menu"
        aria-expanded={menuOpen ? 'true' : undefined}
      >
        {iconName ? <ECPMuiIcon iconName={iconName} /> : <MoreVertIcon fontSize="small" />}
      </Button>

      <Menu
        id="ecp-split-menu"
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={onCloseMenu}
        anchorOrigin={menuAnchorOrigin}
        transformOrigin={menuTransformOrigin}
        slotProps={{
          list: {
            'aria-labelledby': 'ecp-split-menu-button'
          }
        }}

      >
        {actions.map((item) => {
          const content = (
            <MenuItem
              key={item.id}
              disabled={item.isDisabled}
              onClick={(e) => {
                onCloseMenu();
                item.onClick?.(e);
              }}
            >
              {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
              <ListItemText sx={{ color: item.itemListColor }}>{item.label}</ListItemText>
            </MenuItem>
          );

          return item.dividerBefore ? (
            <React.Fragment key={`divider-${item.id}`}>
              <Divider />
              {content}
            </React.Fragment>
          ) : (
            content
          );
        })}
      </Menu>
    </ButtonGroup>
  );
};

export default ECPSplitButtonV2;
