import { Tabs, TabsProps } from "@mui/material";

interface ECPDynamicTabsProps extends TabsProps {
    children?: React.ReactNode;
}

const ECPDynamicTabs: React.FC<ECPDynamicTabsProps> = ({ children, ...rest }) => {
    return (
        <Tabs {...rest}>
            {children}
        </Tabs>
    );
};

export default ECPDynamicTabs;