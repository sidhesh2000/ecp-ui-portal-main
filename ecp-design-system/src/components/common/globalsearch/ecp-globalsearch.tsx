import React from "react";
import { useState, useEffect } from "react";

interface Column {
    [key: string]: any;
    label: string; // Only label is required, rest can be anything
}

interface filter {
    column: string;
    value: string;
}


interface GlobalSearchProps {
    columns: Column[];
    label?: React.ReactNode;
    className?: string;
    searchable?: boolean
    data: any[];
    onFilter: (filteredData: any[]) => void
    placeholder?: string;
    allowEmpty?: boolean;
}


const GlobalSearch: React.FC<GlobalSearchProps> = ({ columns, label, searchable = true, data, onFilter, placeholder, allowEmpty = true }) => {

    const [searchTerm, setSearchTerm] = useState<string>('');
    const [filters, setFilters] = useState<filter[]>([]);
    const [selectedColumn, setSelectedColumn] = useState<string | null>(null);

    useEffect(() => {
        const filtered = filters.length === 0
            ? data
            : data.filter(item =>
                filters.every(filter =>
                    String(item[filter.column]).toLowerCase().includes(searchTerm.toLowerCase())
                )
            );

        onFilter(filtered);
    }, [filters, searchTerm, data, onFilter]);

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
    };

    const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedColumn(event.target.value);
    };
    const handleSearchKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && searchTerm.trim() && selectedColumn) {
            setFilters((prev) => [...prev, { column: selectedColumn, value: searchTerm.trim() }]);
            setSearchTerm('');
        }
    }
    const handleDeleteChip = (index: number) => {
        setFilters(prev => prev.filter((_, i) => i !== index));
    }
    return (
        <div>
            <select value={selectedColumn || ""} onChange={handleSelectChange}>
                <option value="" disabled={!allowEmpty}>{placeholder || 'Select Column'}</option>
                {columns.map((column) => (
                    <option key={column.label} value={column.label}>
                        {column.label}
                    </option>
                ))}
            </select>
            <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyPress}
                placeholder={selectedColumn ? `Enter value for ${selectedColumn}` : 'Search'}
                disabled={!selectedColumn}
            />

            <div>
                {filters.map((filter, index) => (
                    <div key={index}>
                        {`${filter.column} = "${filter.value}"`}
                        <span onClick={() => handleDeleteChip(index)}> x </span>
                    </div>
                ))}


            </div>
        </div>
    )

}


export default GlobalSearch










// import * as React from 'react';
// import { Theme, useTheme } from '@mui/material/styles';
// import OutlinedInput from '@mui/material/OutlinedInput';
// import InputLabel from '@mui/material/InputLabel';
// import MenuItem from '@mui/material/MenuItem';
// import FormControl from '@mui/material/FormControl';
// import Select, { SelectChangeEvent, SelectProps } from '@mui/material/Select';
// import { InputAdornment, TextField, Chip, Box, Typography } from '@mui/material';
// import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
// import './ecp-multiple-select.scss';

// const ITEM_HEIGHT = 48;
// const ITEM_PADDING_TOP = 8;
// const MenuProps = {
//     PaperProps: {
//         style: {
//             maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
//             width: 250,
//         },
//     },
// };

// // Dynamic interface to handle any column structure
// interface Column {
//     [key: string]: any;
//     label: string; // Only label is required, rest can be anything
// }

// interface MultipleSelectProps extends Omit<SelectProps, 'children' | "onChange"> {
//     columns: Column[];
//     label?: React.ReactNode;
//     className?: string;
//     placeholder?: string;
//     allowEmpty?: boolean;
//     onChange?: (event: SelectChangeEvent<string>) => void;
// }

// function getStyles(name: string, selectedName: string, theme: Theme) {
//     return {
//         fontWeight: name === selectedName
//             ? theme.typography.fontWeightMedium
//             : theme.typography.fontWeightRegular,
//     };
// }

// export default function ECPMultipleSelect({
//     columns,
//     label,
//     placeholder,
//     allowEmpty = true,
//     className,
//     ...props
// }: MultipleSelectProps) {
//     const theme = useTheme();
//     const [personName, setPersonName] = React.useState<string[]>([]);
//     const [searchTerm, setSearchTerm] = React.useState<string>('');
//     const [latestSelected, setLatestSelected] = React.useState<string>('');
//     const [filters, setFilters] = React.useState<{ column: string, value: string }[]>([]);

//     // Dynamically extract labels from columns prop
//     const names = React.useMemo(() => {
//         return columns
//             .filter(column => column.label) // Only include columns that have a label
//             .map(column => column.label);
//     }, [columns]);

//     const handleChange = (event: SelectChangeEvent<string>) => {
//         const {
//             target: { value },
//         } = event;

//         // Since we're only selecting one column at a time, value should be a string
//         const selectedValue = typeof value === 'string' ? value : '';

//         if (selectedValue && !personName.includes(selectedValue)) {
//             setPersonName(prev => [...prev, selectedValue]);
//         }

//         setLatestSelected(selectedValue);
//     };

//     const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//         setSearchTerm(event.target.value);
//     };

//     const handleSearchKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
//         if (event.key === 'Enter' && searchTerm.trim() !== '' && latestSelected) {
//             // Create column=value pair
//             const newFilter = {
//                 column: latestSelected,
//                 value: searchTerm.trim()
//             };

//             // Check if this column=value combination already exists
//             const exists = filters.some(filter =>
//                 filter.column === newFilter.column && filter.value === newFilter.value
//             );

//             if (!exists) {
//                 setFilters(prev => [...prev, newFilter]);
//             }

//             // Clear the search term
//             setSearchTerm('');
//         }
//     };

//     const handleDeleteChip = (chipToDelete: string) => {
//         setPersonName((prev) => {
//             const filtered = prev.filter((chip) => chip !== chipToDelete);
//             // If we removed the latest selected, update it to the last remaining one
//             if (chipToDelete === latestSelected) {
//                 setLatestSelected(filtered.length > 0 ? filtered[filtered.length - 1] : '');
//             }
//             return filtered;
//         });
//     };

//     const handleDeleteFilter = (index: number) => {
//         setFilters(prev => prev.filter((_, i) => i !== index));
//     };

//     const resetAllFilters = () => {
//         setFilters([]);
//         setPersonName([]);
//         setLatestSelected('');
//         setSearchTerm('');
//     };

//     return (
//         <div className={`ecp-multiple-select ${className || ''}`}>
//             <div className="ecp-multiple-select__controls">
//                 <FormControl className="ecp-multiple-select__form-control" size="small">
//                     <InputLabel id="demo-multiple-name-label">
//                         {label || 'Columns'}
//                     </InputLabel>
//                     <Select
//                         labelId="demo-multiple-name-label"
//                         id="demo-multiple-name"
//                         displayEmpty
//                         value={latestSelected}
//                         onChange={handleChange as any}
//                         input={<OutlinedInput label={label || 'Columns'} />}
//                         renderValue={(selected) => {
//                             const value = selected as string;
//                             if (!value || value.length === 0) {
//                                 return <span className="ecp-multiple-select__placeholder">Select Columns</span>;
//                             }
//                             return selected as string;
//                         }}
//                         MenuProps={MenuProps}
//                         className="ecp-multiple-select__select"
//                         {...props}
//                     >
//                         {placeholder && (
//                             <MenuItem value="" disabled={!allowEmpty}>
//                                 <em>{placeholder}</em>
//                             </MenuItem>
//                         )}
//                         {names.map((name) => (
//                             <MenuItem
//                                 key={name}
//                                 value={name}
//                                 style={getStyles(name, latestSelected, theme)}
//                             >
//                                 {name}
//                             </MenuItem>
//                         ))}
//                     </Select>
//                 </FormControl>

//                 <TextField
//                     value={searchTerm}
//                     onChange={handleSearchChange}
//                     onKeyDown={handleSearchKeyPress}
//                     slotProps={{
//                         input: {
//                             endAdornment: (
//                                 <InputAdornment position="end">
//                                     <SearchOutlinedIcon />
//                                 </InputAdornment>
//                             )
//                         }
//                     }}
//                     className="ecp-multiple-select__search"
//                     size="small"
//                     placeholder={latestSelected ? `Enter value for ${latestSelected}` : "Select a column first"}
//                     disabled={!latestSelected}
//                 />
//             </div>

//             {/* Selected Filters Display */}
//             {filters.length > 0 && (
//                 <Box className="ecp-multiple-select__filters">
//                     <Box className="ecp-multiple-select__filters-header">
//                         <Typography variant="subtitle2">Selected Filters:</Typography>
//                         <Typography
//                             variant="caption"
//                             className="ecp-multiple-select__clear-all"
//                             onClick={resetAllFilters}
//                         >
//                             Clear All
//                         </Typography>
//                     </Box>
//                     <Box className="ecp-multiple-select__chips">
//                         {filters.map((filter, index) => (
//                             <Chip
//                                 key={`${filter.column}-${filter.value}-${index}`}
//                                 label={`${filter.column} = "${filter.value}"`}
//                                 onDelete={() => handleDeleteFilter(index)}
//                                 size="small"
//                                 className="ecp-multiple-select__chip"
//                                 variant="outlined"
//                                 color="primary"
//                             />
//                         ))}
//                     </Box>
//                 </Box>
//             )}
//         </div>
//     );
// }





























// import * as React from 'react';
// import { Theme, useTheme } from '@mui/material/styles';
// import OutlinedInput from '@mui/material/OutlinedInput';
// import InputLabel from '@mui/material/InputLabel';
// import MenuItem from '@mui/material/MenuItem';
// import FormControl from '@mui/material/FormControl';
// import Select, { SelectChangeEvent, SelectProps } from '@mui/material/Select';
// import { InputAdornment, TextField, Chip, Box, Typography } from '@mui/material';
// import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
// import './ecp-multiple-select.scss';

// const ITEM_HEIGHT = 48;
// const ITEM_PADDING_TOP = 8;
// const MenuProps = {
//     PaperProps: {
//         style: {
//             maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
//             width: 250,
//         },
//     },
// };

// // Dynamic interface to handle any column structure
// interface Column {
//     [key: string]: any;
//     label: string; // Only label is required, rest can be anything
// }

// interface MultipleSelectProps extends Omit<SelectProps, 'children'> {
//     columns: Column[];
//     label?: React.ReactNode;
//     className?: string;
//     placeholder?: string;
//     allowEmpty?: boolean;

// }

// function getStyles(name: string, selectedName: string, theme: Theme) {
//     return {
//         fontWeight: name === selectedName
//             ? theme.typography.fontWeightMedium
//             : theme.typography.fontWeightRegular,
//     };
// }

// export default function ECPMultipleSelect({ columns, label, placeholder, allowEmpty = true, ...props }: MultipleSelectProps) {
//     const theme = useTheme();
//     const [personName, setPersonName] = React.useState<string[]>([]);
//     const [searchTerm, setSearchTerm] = React.useState<string>('');
//     const [latestSelected, setLatestSelected] = React.useState<string>('');
//     const [filters, setFilters] = React.useState<{ column: string, value: string }[]>([]);

//     const selectRef = React.useRef<HTMLInputElement>(null);

//     // Dynamically extract labels from columns prop
//     const names = React.useMemo(() => {
//         return columns
//             .filter(column => column.label) // Only include columns that have a label
//             .map(column => column.label);
//     }, [columns]);

//     const handleChange = (event: SelectChangeEvent<string>) => {
//         const {
//             target: { value },
//         } = event;

//         // Since we're only selecting one column at a time, value should be a string
//         const selectedValue = typeof value === 'string' ? value : '';

//         if (selectedValue && !personName.includes(selectedValue)) {
//             setPersonName(prev => [...prev, selectedValue]);
//         }

//         setLatestSelected(selectedValue);
//         if (selectRef.current) selectRef.current.blur();
//     };

//     const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
//         setSearchTerm(event.target.value);
//     };

//     const handleSearchKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
//         if (event.key === 'Enter' && searchTerm.trim() !== '' && latestSelected) {
//             // Create column=value pair
//             const newFilter = {
//                 column: latestSelected,
//                 value: searchTerm.trim()
//             };

//             // Check if this column=value combination already exists
//             const exists = filters.some(filter =>
//                 filter.column === newFilter.column && filter.value === newFilter.value
//             );

//             if (!exists) {
//                 setFilters(prev => [...prev, newFilter]);
//             }

//             // Clear the search term
//             setSearchTerm('');
//         }
//     };

//     const handleDeleteChip = (chipToDelete: string) => {
//         setPersonName((prev) => {
//             const filtered = prev.filter((chip) => chip !== chipToDelete);
//             // If we removed the latest selected, update it to the last remaining one
//             if (chipToDelete === latestSelected) {
//                 setLatestSelected(filtered.length > 0 ? filtered[filtered.length - 1] : '');
//             }
//             return filtered;
//         });
//     };

//     const handleDeleteFilter = (index: number) => {
//         setFilters(prev => prev.filter((_, i) => i !== index));
//     };

//     return (
//         <div className="ecp-multiple-select">
//             <div className="ecp-multiple-select__controls">
//                 <FormControl className="ecp-multiple-select__form-control">
//                     {label && <InputLabel>{label}</InputLabel>}
//                     <InputLabel id="demo-multiple-name-label">Columns</InputLabel>
//                     <Select
//                         labelId="demo-multiple-name-label"
//                         id="demo-multiple-name"
//                         displayEmpty
//                         inputRef={selectRef}
//                         value={latestSelected}
//                         onChange={handleChange}
//                         size='small'
//                         input={<OutlinedInput />}
//                         renderValue={(selected) => {
//                             if (!selected || selected.length === 0) {
//                                 return <span className="ecp-multiple-select__placeholder">Select Columns</span>;
//                             }
//                             return selected;
//                         }}
//                         MenuProps={MenuProps}
//                         className="ecp-multiple-select__select"
//                     >{placeholder && (
//                         <MenuItem value="" disabled={!allowEmpty}>
//                             <em>{placeholder}</em>
//                         </MenuItem>
//                     )}
//                         {names.map((name) => (
//                             <MenuItem
//                                 key={name}
//                                 value={name}
//                                 style={getStyles(name, latestSelected, theme)}
//                             >
//                                 {name}
//                             </MenuItem>
//                         ))}
//                     </Select>
//                 </FormControl>

//                 <TextField
//                     value={searchTerm}
//                     onChange={handleSearchChange}
//                     onKeyDown={handleSearchKeyPress}
//                     slotProps={{
//                         input: {
//                             endAdornment: (
//                                 <InputAdornment position="end">
//                                     <SearchOutlinedIcon />
//                                 </InputAdornment>
//                             )
//                         }
//                     }}
//                     className="ecp-multiple-select__search"
//                     fullWidth
//                     placeholder={latestSelected ? `Enter value for ${latestSelected}` : "Select a column first"}
//                     disabled={!latestSelected}
//                 />
//             </div>

//             {/* Chips Container - This is the key fix */}
//             {filters.length > 0 && (
//                 <Box className="ecp-multiple-select__chips">
//                     {filters.map((filter, index) => (
//                         <Chip
//                             key={`${filter.column}-${filter.value}-${index}`}
//                             label={`${filter.column} = "${filter.value}"`}
//                             onDelete={() => handleDeleteFilter(index)}
//                             size='small'
//                             className="ecp-multiple-select__chip"
//                             variant="outlined"
//                         />
//                     ))}
//                 </Box>
//             )}
//         </div>
//     );
// }