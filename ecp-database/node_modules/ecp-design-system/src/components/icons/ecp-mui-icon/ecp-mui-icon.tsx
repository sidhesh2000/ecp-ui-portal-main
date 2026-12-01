import './ecp-mui-icon.scss';
import * as MuiIcons from '@mui/icons-material';

interface IconProps {
    iconName: string;
    sx?: {}
    className?: string;
    onClick?: () => void;
}

const ECPMuiIcon = ({ iconName, sx = {}, className, onClick, ...props }: IconProps) => {
    // Accept flexible icon name formats and normalize to MUI export key, e.g.:
    // 'help-outline', 'helpOutlineIcon', 'HelpOutlineIcon' -> 'HelpOutline'
    const normalize = (name: string) => {
        if (!name) return name;
        // kebab-case to camelCase: 'help-outline' -> 'helpOutline'
        let s = name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        // Remove common 'Icon' suffix if present: 'helpOutlineIcon' -> 'helpOutline'
        s = s.replace(/Icon$/, '');
        // Uppercase first char: 'helpOutline' -> 'HelpOutline'
        s = s.charAt(0).toUpperCase() + s.slice(1);
        return s;
    };

    const muiIconName = normalize(iconName);
    const IconComponent = (MuiIcons as any)[muiIconName];
    return IconComponent ? <IconComponent sx={sx} className={className} onClick={onClick} {...props} /> : null;
};

export default ECPMuiIcon;
