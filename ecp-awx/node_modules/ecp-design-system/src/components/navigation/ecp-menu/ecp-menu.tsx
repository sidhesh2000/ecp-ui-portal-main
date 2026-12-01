import { Menu } from "@mui/material";
import type { MenuProps } from "@mui/material";

interface ECPMenuProps extends MenuProps {
    children?: React.ReactNode;
}

const ECPMenu: React.FC<ECPMenuProps> = ({ children, ...rest }) => {
    return (
        <Menu {...rest}>
            {children}
        </Menu>
    );
};

export default ECPMenu;