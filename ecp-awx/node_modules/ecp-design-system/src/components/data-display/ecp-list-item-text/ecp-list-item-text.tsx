import { ListItemText } from "@mui/material";
import type { ListItemTextProps } from "@mui/material";

interface ECPListItemTextProps extends ListItemTextProps {
    primary?: React.ReactNode;
    secondary?: React.ReactNode;
}

const ECPListItemText: React.FC<ECPListItemTextProps> = ({ primary, secondary, ...rest }) => {
    return (
        <ListItemText 
            primary={primary}
            secondary={secondary}
            {...rest}
        />
    );
};

export default ECPListItemText;