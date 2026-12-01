export const sortTableData = (data: any[], order: string, orderBy: string) => {
    if (!data || !orderBy) return data || [];
    const sortedData = [...data].sort((a, b) => {
        const aVal = a[orderBy];
        const bVal = b[orderBy];
        if (aVal == null || bVal == null) return 0;
        if (typeof aVal === 'string' && typeof bVal === 'string') {
            return order === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        if (typeof aVal === 'number' && typeof bVal === 'number') {
            return order === 'asc' ? aVal - bVal : bVal - aVal;
        }
        return 0;
    });
    return sortedData;
};

export const applyClientSideFilters = (data: any[], filters: any[]) => {
    if (!filters || filters.length === 0) {
        return data;
    }
    // AND logic: row must match ALL provided filters
    return data.filter((row: any) => {
        return filters.every((filter: any) => {
            const { column, value } = filter;
            if (!value?.trim()) return true;
            const searchValue = value.toString().trim().toLowerCase();

            if (column && column !== 'all') {
                const fieldValue = row[column];
                if (fieldValue == null) return false;
                // // Exact match (case-insensitive, trimmed) for other columns
                // return fieldValue.toString().trim().toLowerCase() === searchValue;
                return fieldValue.toString().trim().toLowerCase().includes(searchValue);
            } else {
                // 'all' filter: require at least one field to exactly match
                return Object.values(row).some((val) =>
                    val?.toString().toLowerCase().includes(searchValue)
                );
            }
        });
    });
};

export const applyPagination = (data: any[], page: number, perPage: number) => {
    const start = (page - 1) * perPage;
    const end = start + perPage;
    return data.slice(start, end);
};
			export const convertSizeToBytes = (sizeStr: string): number => {
    if (!sizeStr) return 0;
    const parts = sizeStr.trim().split(' ');
    const value = parseFloat(parts[0]);
    const unit = parts[1]?.toUpperCase() || 'B';
    const multipliers: { [key: string]: number } = {
        'B': 1,
        'KB': 1024,
        'MB': 1024 * 1024,
        'GB': 1024 * 1024 * 1024,
        'TB': 1024 * 1024 * 1024 * 1024,
    };
    return value * (multipliers[unit] || 1);
};
