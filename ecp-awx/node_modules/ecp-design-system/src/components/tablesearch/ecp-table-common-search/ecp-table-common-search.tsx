import React, { useEffect, useState } from "react";
import { Box, IconButton, InputAdornment, TextField , SxProps, Theme} from "@mui/material";
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { CloseOutlined } from "@mui/icons-material";

interface ECPCommonSearchProps {
    searchText: string;
    setSearchText: (text: string) => void;
    onClear?: () => void;
    sx?: SxProps<Theme>;
    [key: string]: any; 
}

const ECPTableCommonSearch: React.FC<ECPCommonSearchProps> = ({
    searchText,
    setSearchText,
    

    onClear,
    sx,
    ...rest
}) => {
    const [search, setSearch] = useState(searchText || "")

    useEffect(() => {
        setSearch(searchText)
    }, [searchText])
    const handlesearch = () => {
        setSearchText(search)


    }
    const handleclear = () => {
        setSearch("")
        setSearchText("")
    }
    return (
        <Box sx={{ display: "flex", alignItems: "center", mb: 0.5, mt: 1, width: '200px' }}>
            <TextField className="search-button"
                sx={{
                    width: 350, borderRadius: "0 4px 4px 0 !important",
                    '& .MuiInputBase-root': {
                        width: '300px'
                    },
                    ...sx
                }}
                label="Search"
                variant="outlined"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                {...rest}

                slotProps={{
                    input: {
                        endAdornment: (
                            <InputAdornment position="end">
                                {search && (
                                    <IconButton onClick={handleclear}><CloseOutlined /></IconButton>
                                )}
                                <IconButton onClick={handlesearch}><SearchOutlinedIcon /></IconButton>
                            </InputAdornment>
                        )
                    }
                }}

            />
            {/* Optional Clear Button */}

        </Box>
    );
};

export default ECPTableCommonSearch;
