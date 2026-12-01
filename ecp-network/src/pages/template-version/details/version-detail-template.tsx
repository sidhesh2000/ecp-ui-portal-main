

import { useNavigate } from "react-router-dom";
import { useEffect, useState } from 'react';
import { store } from 'ecp-store/store';
import { ECPBreadcrumb, ECPTable, ECPTableSearch, ECPGrid, ECPBackdrop, ECPDivider } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchTemplateVersionDetails } from "../../../slices/template-version-detail-slice";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";

import { useParams } from 'react-router-dom';
export default function TemplateVersionDetails() {

    const { id } = useParams<{ id: any }>();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const templateVersionDetailData = useSelector(
        (state: RootState) =>
            state.detailTemplateVersionReducer.items?.data.functions || []
    );


    const templateVersionDetailStatus = useSelector(
        (state: RootState) => state.detailTemplateVersionReducer.status
    );

    const templateVersionDetailError = useSelector(
        (state: RootState) => state.detailTemplateVersionReducer.error
    );

    const [tableRows, setTableRows] = useState<any[]>([]);
    //Sorting and Pagination
    const [allTableData, setAllTableData] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [activeFilters, setActiveFilters] = useState([]);


    type RootState = ReturnType<typeof store.getState>;

    const columns: any[] = [
        {
            id: 'function',
            type: 'text',
            disablePadding: true,
            label: Utils.translate('orchestration.templateVersionListData.function'),
            isLink: false,
        },
        {
            id: 'description',
            type: 'text',
            disablePadding: true,
            label: Utils.translate('orchestration.templateVersionListData.description'),
            isLink: false,
        },
    ];


    //Fetch Temp version list
    useEffect(() => {
        if (templateVersionDetailStatus === "idle" && id) {
            dispatch(fetchTemplateVersionDetails({ version: id }));
        }
    }, [templateVersionDetailStatus, id, dispatch]);

    useEffect(() => {
        if (templateVersionDetailStatus === "succeeded" && templateVersionDetailData.length) {
            const formattedRows = templateVersionDetailData.map((item: any) => ({
                id: item?.function,
                function: item?.function,
                description: item?.description,
            }));

            setAllTableData(formattedRows);

            const start = (pageNumber - 1) * rowsPerPage;
            const end = start + rowsPerPage;
            setTableRows(formattedRows.slice(start, end));
        }
    }, [templateVersionDetailStatus, templateVersionDetailData, pageNumber, rowsPerPage]);



    //Pagination
    useEffect(() => {
        // Slice data for current page
        const start = (pageNumber - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        setTableRows(allTableData?.slice(start, end));
    }, [pageNumber, rowsPerPage]);


    const doClickCellLink = (rowInfo: any, columnInfo: any) => {
        if (!columnInfo.isLink || !columnInfo.link) return;
        let finalPath = columnInfo.link;

        // Default fallback
        navigate(`${finalPath}/${rowInfo?.id}`);
    };


    if (templateVersionDetailStatus === 'failed') return <div>Error: {templateVersionDetailError}</div>;

    // Refresh
    const doRefresh = () => {
        if (id) {
            dispatch(fetchTemplateVersionDetails({ version: id, refresh: true }));
        }
    };




    //===pagination page Change===//
    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            const sorted = sortTableData(allTableData, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setTableRows(paginated);
            return setAllTableData(sorted);
        }
    };

    const getSearchDetail = (data: any) => {
        if (!data || data.length === 0) {
            // Clear all filters
            setActiveFilters([]);
            setPageNumber(1);
            return;
        }
        // Convert search data to filter format
        const newFilters = data.map((item: any) => ({
            id: Date.now() + Math.random(), // Unique ID
            column: item.column,
            value: item.value
        }));
        // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
        setActiveFilters(newFilters);
        setPageNumber(1);
    }

    useEffect(() => {
        const filtered = applyClientSideFilters(allTableData, activeFilters);
        setFilteredData(filtered);
        // setPageNumber(pageNumber);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setTableRows(paginated);
    }, [allTableData, activeFilters, pageNumber, rowsPerPage]);



    return (

        <>
            {/* Header */}
            <ECPGrid size={12}>
                <div style={{ backgroundColor: "white" }}>
                    <ECPBreadcrumb
                        pathname={`/orchestration/template-version/${id}`}
                        onNavigate={(path: any) => navigate(path)} />
                </div>
                <ECPDivider variant="fullWidth" />
            </ECPGrid>


            {/* Filters & Table */}

            <ECPGrid size={12}>
                <div>
                    <ECPTableSearch
                        columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                        data={tableRows}
                        label='Columns'
                        allowEmpty={false}
                        onFilter={getSearchDetail}
                    />
                </div>
            </ECPGrid>

            <ECPGrid size={12}>
                <ECPBackdrop open={templateVersionDetailStatus === 'loading'} />
                <ECPTable
                    columns={columns}
                    rows={tableRows}
                    showRefreshButton={true}
                    showActionButton={false}
                    showDeleteButton={false}
                    doRefresh={doRefresh}
                    doClickCellLink={doClickCellLink}
                    doPaginationAndSorting={handleSortingAndPagination}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : templateVersionDetailData?.length}
                    pageSize={Utils?.constants?.pageSize}
                />
            </ECPGrid>
        </>
    );
}
