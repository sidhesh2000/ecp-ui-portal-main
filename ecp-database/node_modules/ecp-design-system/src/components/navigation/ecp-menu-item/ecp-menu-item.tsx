import { MenuItem } from "@mui/material";
import type { MenuItemProps } from "@mui/material";

interface ECPMenuItemProps extends MenuItemProps {
    children?: React.ReactNode;
}

const ECPMenuItem: React.FC<ECPMenuItemProps> = ({ children, ...rest }) => {
    return (
        <MenuItem {...rest}>
            {children}
        </MenuItem>
    );
};

export default ECPMenuItem;