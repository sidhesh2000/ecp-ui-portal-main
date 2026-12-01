import React, { useState } from "react";
import {
  Box,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import "./ecp-table-search-client.scss";
 
export interface ColumnOption {
  id: string;
  label: string;
}
 
interface ECPTableFilterProps {
  columns: ColumnOption[];
  searchColumn: string;
  setSearchColumn: (col: string) => void;
  searchText: string;
  setSearchText: (text: string) => void;
  onFilter: (filteredData: any[] | null) => void;
  originalData: any[]; 
}
 
const ECPTableFilter: React.FC<ECPTableFilterProps> = ({
  columns,
  searchColumn,
  setSearchColumn,
  searchText,
  setSearchText,
  onFilter,
  originalData,
}) => {
  const [filters, setFilters] = useState<{ column: string; value: string }[]>([]);
  const [typedValue, setTypedValue] = useState("");
 
  // Helper for readable labels
  const getName = (str: string) =>
    str
      ?.split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
 

//Search result
const handleSearch = () => {
  const trimmed = typedValue.trim().toLowerCase();
  if (!trimmed) return;

  let filtered: any[] = [];

  if (searchColumn) {
    // Specific column search
    filtered = originalData.filter((item) => {
      const value = String(item[searchColumn] ?? "").toLowerCase();
      return value.includes(trimmed);
    });

    setFilters((prev) => {
      const updated = prev.filter((f) => f.column !== searchColumn);
      return [...updated, { column: searchColumn, value: typedValue.trim() }];
    });
  } else {
    // All columns search
    filtered = originalData.filter((item) =>
      Object.values(item)
        .join(" ")
        .toLowerCase()
        .includes(trimmed)
    );

    setFilters((prev) => {
      const updated = prev.filter((f) => f.column !== "all");
      return [...updated, { column: "all", value: typedValue.trim() }];
    });
  }

  onFilter(filtered);

  setTypedValue("");
};



  // When deleting a chip — reset to full list
  const handleDeleteChip = (columnToRemove: string) => {
  setFilters((prev) => {
    const remaining = prev.filter((f) => f.column !== columnToRemove);

    // Reapply filters
    let result = [...originalData];
    remaining.forEach((filter) => {
      if (filter.column === "all") {
        result = result.filter((item) =>
          Object.values(item)
            .join(" ")
            .toLowerCase()
            .includes(filter.value.toLowerCase())
        );
      } else {
        result = result.filter((item) =>
          String(item[filter.column] ?? "")
            .toLowerCase()
            .includes(filter.value.toLowerCase())
        );
      }
    });

    onFilter(remaining.length ? result : null);
    return remaining;
  });
};
 
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2, mt: 3 }}>
        {/* Column Dropdown using MUI Basic Select */}
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="ecp-table-search-client-select-label">Column</InputLabel>
          <Select
            labelId="ecp-table-search-client-select-label"
            id="ecp-table-search-client-select"
            value={searchColumn}
            label="Column"
            onChange={(e) => setSearchColumn(e.target.value)}
            sx={{
              borderRadius: "4px 0 0 4px",
              width: "160px",
            }}
            className="ecp-multiple-select__select"
            variant="standard"
          >
            {columns
              .filter((col) => col.id !== "action" && col.id !== "select")
              .map((col) => (
                <MenuItem key={col.id} value={col.id}>
                  {col.label}
                </MenuItem>
              ))}
          </Select>
        </FormControl>
 
        {/* Search Field */}
        <TextField
          className="ecp-multiple-select__search"
          sx={{ width: 250 }}
          label="Search"
          variant="outlined"
          size="small"
          value={typedValue}
          onChange={(e) => setTypedValue(e.target.value)}
          placeholder={
            searchColumn
              ? `Enter ${getName(searchColumn)}`
              : "Search by column..."
          }
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleSearch}>
                    <SearchOutlinedIcon />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
        />
      </Box>
 
      {/* Active Filter Chips */}
      {filters.length > 0 && (
    
        <Box className="ecp-multiple-select-chips-section">
  {filters.map((filter, index) => (
  <Chip
    key={`${filter.column}-${index}`}
    label={
  filter.column === "all"
    ? `All = "${filter.value}"`
    : `${getName(filter.column)} = "${filter.value}"`
      }
    onDelete={() => handleDeleteChip(filter.column)}
    size="small"
    className="ecp-multiple-select__chip"
    variant="outlined"
  />
))}

        </Box>
      )}
    </Box>
  );
};
 
export default ECPTableFilter;