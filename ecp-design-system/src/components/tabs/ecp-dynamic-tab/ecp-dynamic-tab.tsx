import { Tab, TabProps } from "@mui/material";

interface ECPDynamicTabProps extends TabProps {
    // Tab-specific props are already included in TabProps
}

const ECPDynamicTab: React.FC<ECPDynamicTabProps> = (props) => {
    return (
        <Tab {...props} />
    );
};

export default ECPDynamicTab;