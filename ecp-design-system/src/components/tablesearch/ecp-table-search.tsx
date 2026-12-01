import './ecp-table-search.scss'
import { Chip, FormControl, IconButton, InputAdornment, InputLabel, MenuItem, OutlinedInput, Select, Stack, TextField } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import { useState, useEffect } from "react";
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 250,
        },
    },
};

interface Column {
    [key: string]: any;
    id: string;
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
    isAPISearch?: boolean;
    showColumnSelect?: boolean;
}

const ServerSearch: React.FC<GlobalSearchProps> = ({ columns, label, searchable = true, data, onFilter, placeholder, allowEmpty = true, isAPISearch = false, showColumnSelect = true }) => {
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [filters, setFilters] = useState<filter[]>([]);
    const [selectedColumn, setSelectedColumn] = useState<string | null>(null);

        useEffect(() => {
        if (!selectedColumn && columns?.length === 1) {
            setSelectedColumn(columns[0].id);
        }
        }, [columns, selectedColumn]);

    useEffect(() => {
        // if (filters?.length > 0) {
        onFilter(filters);
        // }
    }, [filters]);

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
    };


    const handleSearch = () => {
        if (selectedColumn && searchTerm) {
            setFilters(prev => {
                const exists = prev?.find(f => f?.column === selectedColumn);
                if (exists) {
                    // Update the value for the existing column
                    return prev?.map(f =>
                        f.column === selectedColumn
                            ? { ...f, value: searchTerm.trim() }
                            : f
                    );
                } else {
                    // Add new filter
                    return [...prev, { column: selectedColumn, value: searchTerm.trim() }];
                }
            });
            setSearchTerm(''); setSelectedColumn('')
        } else {
            setFilters((prev) => {
                const updated = prev.filter((f) => f.column !== "all");
                return [...updated, { column: "all", value: searchTerm.trim() }];
            });
            setSearchTerm(''); setSelectedColumn('')
        }
    }
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    }

    const handleDeleteChip = (index: number) => {
        setFilters(prev => prev.filter((_, i) => i !== index));
    }

    const getName = (str: any) => {
        if (str?.length) {
            const result = str
                .split('_')
                .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');

            return result;
        }
    }

    return (
        <div className="ecp-table-search-container-with-chip">
            <div className="ecp-table-search-container-without-chip">
                {showColumnSelect && (<FormControl className="ecp-multiple-select__form-control" 
                size="small" sx={{ minWidth: 160,   
                width: 'auto', }}   >
                    <InputLabel id="ecp-table-search-select-label">Columns</InputLabel>
                    <Select
                        autoWidth
                        className='formlabel-name'
                        labelId="ecp-table-search-select-label"
                        id="ecp-table-search-select"
                        value={selectedColumn ?? ""}
                        label="Columns"
                        onChange={(e) => setSelectedColumn(e.target.value as string)}
                        MenuProps={{
                            PaperProps: {
                                style: {
                                    maxHeight: 240,
                                    minWidth:160,
                                    overflowY: 'auto',
                                },
                            },
                            anchorOrigin: {
                                vertical: 'bottom',
                                horizontal: 'left',
                            },
                            transformOrigin: {
                                vertical: 'top',
                                horizontal: 'left',
                            },
                        }}
                    >
                        {allowEmpty && (
                            <MenuItem value="" disabled={!allowEmpty}>
                                <em>{placeholder}</em>
                            </MenuItem>
                        )}
                        {columns
                            ?.filter((column) => column.id !== 'select' && column.id !== 'action')
                            .map((column) => (
                                <MenuItem
                                    key={column?.id}
                                    value={column?.id}
                                >
                                    {column?.label}
                                </MenuItem>
                            ))}
                    </Select>
                </FormControl>)}
                <TextField
                    value={searchTerm}
                    onKeyDown={handleKeyDown}
                    disabled={!selectedColumn && isAPISearch ? true : false}
                    onChange={handleSearchChange}
                    sx={{
                        '& .MuiFormLabel-root': {
                            top: '-12%'

                        },
                        '& .MuiInputLabel-shrink': {
                            top: '0 !important'
                        },
                    }}
                    slotProps={{
                        input: {
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={handleSearch}
                                        disabled={searchTerm ? false : true}
                                    ><SearchOutlinedIcon /></IconButton>
                                </InputAdornment>
                            )
                        }
                    }}

                    className="ecp-multiple-select__search"
                    size="small"
                    placeholder={selectedColumn ? `Enter value for ${getName(selectedColumn)}` : "Search"}
                />
            </div>
            {
                filters?.length > 0 && (
                    <div className="ecp-multiple-select-chips-section" >
                        {filters?.map((filter, index) => (
                            <Chip
                                key={`${filter?.column}-${filter?.value}-${index}`}
                                label={`${getName(filter?.column)} = "${filter?.value}"`}
                                onDelete={() => handleDeleteChip(index)}
                                size='small'
                                className="ecp-multiple-select__chip"
                                variant="outlined"
                            />
                        ))}
                    </div>
                )
            }
        </div>
    )
}
export default ServerSearch;




