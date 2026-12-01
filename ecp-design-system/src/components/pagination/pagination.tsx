import { Pagination } from "@mui/material";
import "./pagination.scss"

interface PaginationProps extends Pick<PaginationProps, "showLastButton" | "showFirstButton" | "sx"> {
    totalCount?: number;
    perPage?: number;
    currentPage?: number;
    onPageChange: (page: number) => void;
    showFirstButton?: boolean
    showLastButton?: boolean
    sx?: object
    className?: string
}

const ECPPagination: React.FC<PaginationProps> = ({
    totalCount = 0,
    perPage = 1,
    currentPage = 1,
    onPageChange,
    showFirstButton = true,
    showLastButton = true,
    sx,
    className,
}) => {
    const pageCount = Math.ceil(totalCount / perPage) || 1;
    const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
        onPageChange(page);
    }
    return (
        <div className="Pagination-component">
            <Pagination
                page={currentPage}
                className='Container-pagination'
                count={pageCount}
                onChange={handlePageChange}
                showFirstButton={showFirstButton}
                showLastButton={showLastButton}
                size="medium"
                variant="outlined"
                color="primary"
                sx={sx}
            />


        </div>

    )

}

export default ECPPagination;

