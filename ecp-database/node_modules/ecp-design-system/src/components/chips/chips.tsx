import { Chip, ChipProps } from "@mui/material"

interface ECPChipProps extends Omit<ChipProps, "label" | "Icon" | "onDelete"> {
    className?: string;
    label?: string;
    color?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    size?: 'small' | 'medium';
    icon?: React.ReactElement;
    onDelete?: () => void;

}

const ECPChip: React.FC<ECPChipProps> = ({ className, label, icon, size, color, onDelete, ...muiProps }) => {
    return (
        <Chip
            className={className}
            label={label}
            icon={icon}
            size={size}
            color={color}
            onDelete={onDelete}
            {...muiProps}
        />
    )
}

export default ECPChip;