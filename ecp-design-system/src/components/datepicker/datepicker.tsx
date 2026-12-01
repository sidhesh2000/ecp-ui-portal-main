import { TextField, TextFieldProps, IconButton, InputAdornment, Popover, Box } from "@mui/material";
import { CalendarToday } from "@mui/icons-material";
import { useState } from "react";

interface ECPDatePickerProps {
    value: Date | null;
    onChange: (date: Date | null) => void;
    label?: string;
    error?: boolean;
    helperText?: string;
    disabled?: boolean;
    readOnly?: boolean;
    placeholder?: string;
    className?: string;
    minDate?: Date;
    maxDate?: Date;
    format?: (date: Date) => string;
    parseDate?: (value: string) => Date | null;
}

const ECPDatePicker: React.FC<ECPDatePickerProps> = ({
    value,
    onChange,
    label,
    error = false,
    helperText,
    disabled = false,
    readOnly = false,
    placeholder,
    className,
    minDate,
    maxDate,
    format = (date) => date.toLocaleDateString(),
    parseDate = (value) => {
        const date = new Date(value);
        return isNaN(date.getTime()) ? null : date;
    },
    ...rest
}) => {
    const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
    const [inputValue, setInputValue] = useState<string>(
        value ? format(value) : ""
    );

    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!disabled && !readOnly) {
            setAnchorEl(event.currentTarget);
        }
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleDateSelect = (date: Date) => {
        if (minDate && date < minDate) return;
        if (maxDate && date > maxDate) return;
        onChange(date);
        setInputValue(format(date));
        handleClose();
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(event.target.value);
        const newDate = parseDate(event.target.value);
        if (newDate) {
            if (minDate && newDate < minDate) return;
            if (maxDate && newDate > maxDate) return;
            onChange(newDate);
        } else {
            onChange(null);
        }
    };

    // Generate calendar days
    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const days = [];
        
        // Add previous month days
        const startDay = firstDay.getDay();
        for (let i = startDay; i > 0; i--) {
            const prevDate = new Date(year, month, -i + 1);
            days.push({ date: prevDate, isCurrentMonth: false });
        }
        
        // Add current month days
        for (let i = 1; i <= lastDay.getDate(); i++) {
            days.push({ date: new Date(year, month, i), isCurrentMonth: true });
        }
        
        return days;
    };

    const [currentViewDate, setCurrentViewDate] = useState<Date>(value || new Date());
    const days = getDaysInMonth(currentViewDate);
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const isDateDisabled = (date: Date) => {
        if (minDate && date < minDate) return true;
        if (maxDate && date > maxDate) return true;
        return false;
    };

    const isDateSelected = (date: Date) => {
        return value && date.toDateString() === value.toDateString();
    };

    const changeMonth = (increment: number) => {
        const newDate = new Date(currentViewDate);
        newDate.setMonth(currentViewDate.getMonth() + increment);
        setCurrentViewDate(newDate);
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
                                <CalendarToday />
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
                    {/* Calendar Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <IconButton onClick={() => changeMonth(-1)} size="small">
                            ←
                        </IconButton>
                        <Box sx={{ fontWeight: 'bold' }}>
                            {currentViewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </Box>
                        <IconButton onClick={() => changeMonth(1)} size="small">
                            →
                        </IconButton>
                    </Box>
                    
                    {/* Week Days Header */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5, mb: 1 }}>
                        {weekDays.map(day => (
                            <Box key={day} sx={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                {day}
                            </Box>
                        ))}
                    </Box>
                    
                    {/* Calendar Days */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}>
                        {days.map((day, index) => (
                            <Box
                                key={index}
                                sx={{
                                    textAlign: 'center',
                                    p: 1,
                                    fontSize: '0.875rem',
                                    cursor: isDateDisabled(day.date) ? 'not-allowed' : 'pointer',
                                    backgroundColor: isDateSelected(day.date) ? 'primary.main' : 'transparent',
                                    color: isDateSelected(day.date) ? 'white' : 
                                           !day.isCurrentMonth ? 'text.disabled' : 'text.primary',
                                    borderRadius: 1,
                                    '&:hover': !isDateDisabled(day.date) && !isDateSelected(day.date) ? {
                                        backgroundColor: 'action.hover',
                                    } : {},
                                    opacity: day.isCurrentMonth ? 1 : 0.5,
                                }}
                                onClick={() => !isDateDisabled(day.date) && handleDateSelect(day.date)}
                            >
                                {day.date.getDate()}
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Popover>
        </>
    );
};

export default ECPDatePicker;