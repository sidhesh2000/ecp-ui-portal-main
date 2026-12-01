import * as React from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

export interface ECPDateTimePickerProps {
    /**
     * The current value of the picker
     */
    value: Dayjs | null;
    /**
     * Callback fired when the value changes
     */
    onChange: (newValue: Dayjs | null) => void;
    /**
     * Label for the picker
     * @default "Select Date & Time"
     */
    label?: string;
    /**
     * Whether the picker is disabled
     * @default false
     */
    disabled?: boolean;
    /**
     * Whether the picker is read-only
     * @default false
     */
    readOnly?: boolean;
    /**
     * Minimum selectable date
     */
    minDate?: Dayjs;
    /**
     * Maximum selectable date
     */
    maxDate?: Dayjs;
    /**
     * Display format for the date time
     * @default "YYYY-MM-DD HH:mm"
     */
    format?: string;
    /**
     * Show error state
     * @default false
     */
    error?: boolean;
    /**
     * Helper text to display below picker
     */
    helperText?: string;
    /**
     * Custom styling for the text field
     */
    sx?: any;
    /**
     * Whether to use full width
     * @default true
     */
    fullWidth?: boolean;
}

/**
 * ECPDateTimePicker - A controlled date and time picker component
 * 
 * @example
 * ```tsx
 * const [date, setDate] = React.useState<Dayjs | null>(dayjs());
 * 
 * <ECPDateTimePicker
 *   value={date}
 *   onChange={setDate}
 *   label="Select Date & Time"
 * />
 * ```
 */
const ECPDateTimePicker: React.FC<ECPDateTimePickerProps> = ({
    value,
    onChange,
    label = 'Select Date & Time',
    disabled = false,
    readOnly = false,
    minDate,
    maxDate,
    format = 'YYYY-MM-DD HH:mm',
    error = false,
    helperText,
    sx,
    fullWidth = true,
}) => {
    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
                label={label}
                value={value}
                onChange={onChange}
                disabled={disabled}
                readOnly={readOnly}
                minDate={minDate}
                maxDate={maxDate}
                format={format}
                slotProps={{
                    textField: {
                        fullWidth: fullWidth,
                        error: error,
                        helperText: helperText,
                        sx: sx,
                    },
                }}
            />
        </LocalizationProvider>
    );
};

export default ECPDateTimePicker;
