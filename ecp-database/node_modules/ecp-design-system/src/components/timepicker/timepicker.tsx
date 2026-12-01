import { TextField, IconButton, InputAdornment, Popover, Box, Typography } from "@mui/material";
import { AccessTime } from "@mui/icons-material";
import { useState } from "react";

interface ECPTimePickerProps {
    value: Date | null;
    onChange: (time: Date | null) => void;
    label?: string;
    error?: boolean;
    helperText?: string;
    disabled?: boolean;
    readOnly?: boolean;
    placeholder?: string;
    className?: string;
    minutesStep?: number;
    ampm?: boolean;
    format?: (time: Date) => string;
    parseTime?: (value: string) => Date | null;
}

const ECPTimePicker: React.FC<ECPTimePickerProps> = ({
    value,
    onChange,
    label,
    error = false,
    helperText,
    disabled = false,
    readOnly = false,
    placeholder,
    className,
    minutesStep = 5,
    ampm = false,
    format = (time) => {
        let hours = time.getHours();
        const minutes = time.getMinutes().toString().padStart(2, '0');
        if (ampm) {
            const period = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12;
            return `${hours}:${minutes} ${period}`;
        }
        return `${hours.toString().padStart(2, '0')}:${minutes}`;
    },
    parseTime = (value) => {
        const timeRegex = ampm 
            ? /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
            : /^(\d{1,2}):(\d{2})$/;
        const match = value.match(timeRegex);
        if (match) {
            let hours = parseInt(match[1]);
            const minutes = parseInt(match[2]);
            if (ampm) {
                const period = match[3].toUpperCase();
                if (period === 'PM' && hours !== 12) hours += 12;
                if (period === 'AM' && hours === 12) hours = 0;
            }
            const date = new Date();
            date.setHours(hours, minutes, 0, 0);
            return date;
        }
        return null;
    },
    ...rest
}) => {
    const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
    const [inputValue, setInputValue] = useState<string>(
        value ? format(value) : ""
    );
    const [selectedHour, setSelectedHour] = useState<number | null>(
        value ? value.getHours() : null
    );
    const [selectedMinute, setSelectedMinute] = useState<number | null>(
        value ? value.getMinutes() : null
    );

    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!disabled && !readOnly) {
            setAnchorEl(event.currentTarget);
        }
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleTimeSelect = (hours: number, minutes: number) => {
        const newTime = new Date();
        newTime.setHours(hours, minutes, 0, 0);
        onChange(newTime);
        setInputValue(format(newTime));
        setSelectedHour(hours);
        setSelectedMinute(minutes);
        handleClose();
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(event.target.value);
        const newTime = parseTime(event.target.value);
        if (newTime) {
            onChange(newTime);
            setSelectedHour(newTime.getHours());
            setSelectedMinute(newTime.getMinutes());
        } else {
            onChange(null);
            setSelectedHour(null);
            setSelectedMinute(null);
        }
    };

    const hours = Array.from({ length: 12 }, (_, i) => i + 1);
    const minutes = Array.from({ length: 60 / minutesStep }, (_, i) => i * minutesStep);
    const periods = ['AM', 'PM'];

    const getDisplayHour = (hour: number) => {
        if (ampm) {
            const displayHour = hour % 12 || 12;
            return displayHour.toString();
        }
        return hour.toString().padStart(2, '0');
    };

    const open = Boolean(anchorEl);

    return (
        <>
            <TextField
                label={label}
                value={inputValue}
                onChange={handleInputChange}
                error={error}
                helperText={helperText}
                disabled={disabled}
                placeholder={placeholder}
                className={className}
                InputProps={{
                    readOnly,
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton
                                onClick={handleClick as any}
                                disabled={disabled}
                                edge="end"
                                size="small"
                            >
                                <AccessTime />
                            </IconButton>
                        </InputAdornment>
                    ),
                }}
                fullWidth
                {...rest}
            />
            
            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
            >
                <Box sx={{ p: 2, minWidth: 280 }}>
                    {ampm ? (
                        // AM/PM Layout
                        <Box>
                            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                                {/* Hours Column */}
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="caption" sx={{ display: 'block', mb: 1, textAlign: 'center' }}>
                                        Hour
                                    </Typography>
                                    <Box sx={{ maxHeight: 200, overflowY: 'auto' }}>
                                        {hours.map(hour => (
                                            <Box
                                                key={hour}
                                                sx={{
                                                    p: 1,
                                                    textAlign: 'center',
                                                    cursor: 'pointer',
                                                    borderRadius: 1,
                                                    backgroundColor: selectedHour !== null && (selectedHour % 12 || 12) === hour ? 'primary.main' : 'transparent',
                                                    color: selectedHour !== null && (selectedHour % 12 || 12) === hour ? 'white' : 'text.primary',
                                                    '&:hover': {
                                                        backgroundColor: 'action.hover',
                                                    },
                                                }}
                                                onClick={() => {
                                                    const newHour = selectedHour !== null && selectedHour >= 12 ? 
                                                        (hour === 12 ? 12 : hour + 12) : 
                                                        (hour === 12 ? 0 : hour);
                                                    setSelectedHour(newHour);
                                                }}
                                            >
                                                {hour}
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                                
                                {/* Minutes Column */}
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="caption" sx={{ display: 'block', mb: 1, textAlign: 'center' }}>
                                        Minute
                                    </Typography>
                                    <Box sx={{ maxHeight: 200, overflowY: 'auto' }}>
                                        {minutes.map(minute => (
                                            <Box
                                                key={minute}
                                                sx={{
                                                    p: 1,
                                                    textAlign: 'center',
                                                    cursor: 'pointer',
                                                    borderRadius: 1,
                                                    backgroundColor: selectedMinute === minute ? 'primary.main' : 'transparent',
                                                    color: selectedMinute === minute ? 'white' : 'text.primary',
                                                    '&:hover': {
                                                        backgroundColor: 'action.hover',
                                                    },
                                                }}
                                                onClick={() => setSelectedMinute(minute)}
                                            >
                                                {minute.toString().padStart(2, '0')}
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                                
                                {/* Period Column */}
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="caption" sx={{ display: 'block', mb: 1, textAlign: 'center' }}>
                                        Period
                                    </Typography>
                                    <Box>
                                        {periods.map(period => (
                                            <Box
                                                key={period}
                                                sx={{
                                                    p: 1,
                                                    textAlign: 'center',
                                                    cursor: 'pointer',
                                                    borderRadius: 1,
                                                    backgroundColor: selectedHour !== null && 
                                                        ((period === 'AM' && selectedHour < 12) || (period === 'PM' && selectedHour >= 12)) 
                                                            ? 'primary.main' : 'transparent',
                                                    color: selectedHour !== null && 
                                                        ((period === 'AM' && selectedHour < 12) || (period === 'PM' && selectedHour >= 12))
                                                            ? 'white' : 'text.primary',
                                                    '&:hover': {
                                                        backgroundColor: 'action.hover',
                                                    },
                                                }}
                                                onClick={() => {
                                                    if (selectedHour !== null) {
                                                        const newHour = period === 'AM' 
                                                            ? (selectedHour % 12) 
                                                            : (selectedHour % 12) + 12;
                                                        setSelectedHour(newHour);
                                                    }
                                                }}
                                            >
                                                {period}
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    ) : (
                        // 24-hour Layout
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            {/* Hours Column */}
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="caption" sx={{ display: 'block', mb: 1, textAlign: 'center' }}>
                                    Hour
                                </Typography>
                                <Box sx={{ maxHeight: 200, overflowY: 'auto' }}>
                                    {Array.from({ length: 24 }, (_, i) => i).map(hour => (
                                        <Box
                                            key={hour}
                                            sx={{
                                                p: 1,
                                                textAlign: 'center',
                                                cursor: 'pointer',
                                                borderRadius: 1,
                                                backgroundColor: selectedHour === hour ? 'primary.main' : 'transparent',
                                                color: selectedHour === hour ? 'white' : 'text.primary',
                                                '&:hover': {
                                                    backgroundColor: 'action.hover',
                                                },
                                            }}
                                            onClick={() => setSelectedHour(hour)}
                                        >
                                            {hour.toString().padStart(2, '0')}
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                            
                            {/* Minutes Column */}
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="caption" sx={{ display: 'block', mb: 1, textAlign: 'center' }}>
                                    Minute
                                </Typography>
                                <Box sx={{ maxHeight: 200, overflowY: 'auto' }}>
                                    {minutes.map(minute => (
                                        <Box
                                            key={minute}
                                            sx={{
                                                p: 1,
                                                textAlign: 'center',
                                                cursor: 'pointer',
                                                borderRadius: 1,
                                                backgroundColor: selectedMinute === minute ? 'primary.main' : 'transparent',
                                                color: selectedMinute === minute ? 'white' : 'text.primary',
                                                '&:hover': {
                                                    backgroundColor: 'action.hover',
                                                },
                                            }}
                                            onClick={() => setSelectedMinute(minute)}
                                        >
                                            {minute.toString().padStart(2, '0')}
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        </Box>
                    )}
                    
                    {/* Action Buttons */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
                        <IconButton 
                            size="small" 
                            onClick={handleClose}
                            sx={{ fontSize: '0.75rem' }}
                        >
                            Cancel
                        </IconButton>
                        <IconButton 
                            size="small" 
                            color="primary"
                            onClick={() => {
                                if (selectedHour !== null && selectedMinute !== null) {
                                    handleTimeSelect(selectedHour, selectedMinute);
                                }
                            }}
                            disabled={selectedHour === null || selectedMinute === null}
                            sx={{ fontSize: '0.75rem' }}
                        >
                            OK
                        </IconButton>
                    </Box>
                </Box>
            </Popover>
        </>
    );
};

export default ECPTimePicker;