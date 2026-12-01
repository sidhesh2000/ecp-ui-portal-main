import { ListItemIcon } from "@mui/material";
import type { ListItemIconProps } from "@mui/material";

interface ECPListItemIconProps extends ListItemIconProps {
    children?: React.ReactNode;
}

const ECPListItemIcon: React.FC<ECPListItemIconProps> = ({ children, ...rest }) => {
    return (
        <ListItemIcon {...rest}>
            {children}
        </ListItemIcon>
    );
};

export default ECPListItemIcon;