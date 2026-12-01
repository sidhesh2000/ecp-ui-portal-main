import {
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPDivider,
  ECPGrid,
  ECPMuiIcon,
  ECPSnackbar,
  ECPTable,
  ECPTableSearch,
} from "ecp-design-system";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./api-access.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchApiAccess } from "../../../slices/api-access-slice";

// import { downloadRCFile } from "../../../slices/download-rc-file-slice";
// import { downloadYamlFile } from "../../../slices/download-yaml-file-slice";

type RootState = ReturnType<typeof store.getState>;

const ApiAccess = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const apiAccessEndPoints = useSelector(
    (state: RootState) => state?.apiAccessReducer.items?.data?.endpoints
  );
  const apiAccessStatus = useSelector(
    (state: RootState) => state?.apiAccessReducer.status
  );

  // const downloadRcFileStatus = useSelector(
  //   (state: RootState) => state.downloadRCFileReducer.status
  // );

  // const downloadYamlFileStatus = useSelector(
  //   (state: RootState) => state.downloadYamlFileReducer.status
  // );

  const [tableRows, setTableRows] = useState<any[]>([]);
  //Sorting and Pagination
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState([]);
  const [snackbarProps, setSnackbarProps] = useState<{ open: boolean; severity: string; title: string }>({ open: false, severity: '', title: '' });

  // Helper function to convert string to proper case (raghu_ram -> Raghu Ram, sun-il -> Sun Il)
  const toProperCase = (str: string): string => {
    if (!str) return str;
    return str
      .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const columns: any[] = [
    {
      id: "type",
      type: "text",
      disablePadding: true,
      label: Utils.translate("designSystem.header.service"),
      isLink: false,
    },
    {
      id: "service_endpoints",
      type: "text",
      disablePadding: true,
      label: Utils.translate("designSystem.header.endpoints"),
      isLink: false,
    },
    {
      id: "actionButton",
      type: "actionButton",
      isLink: false,
      disablePadding: true,
      textalign: "center",
    },
  ];

  const loadingStatus = apiAccessStatus === "loading" ;



  useEffect(() => {
    if (apiAccessStatus === "idle") {
      dispatch(fetchApiAccess());
    } else if (apiAccessStatus === "succeeded" && apiAccessEndPoints) {
      const seen = new Map<string, number>();
      const formattedRows = apiAccessEndPoints?.map((item: any) => {

        const baseId = [
          item?.service ?? "",
          item?.type ?? "",
          item?.endpoint ?? "",
        ].join("|");

        // Disambiguate duplicates deterministically
        const count = seen.get(baseId) ?? 0;
        seen.set(baseId, count + 1);
        const id = count === 0 ? baseId : `${baseId}#${count}`;

        return {
          id,
          service: item?.service,
          service_endpoints: item?.endpoint,
          type: toProperCase(item?.type),
          actionButton: (<ECPMuiIcon iconName="ContentCopy" className="copy-icon" onClick={() => handleCopyEndpoint(item?.endpoint)} />)
        };
      });
      const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
      const end = Number(start) + Number(rowsPerPage);

      setAllTableData(formattedRows);
      setTableRows(formattedRows?.slice(start, end));
    }
  }, [apiAccessStatus, dispatch, apiAccessEndPoints]);

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
    const end = start + rowsPerPage;
    setTableRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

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

  //Client search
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

  // const handleDownloadAlphaRCFile = async () => {
  //   await dispatch(downloadRCFile());
  // }

  // const handleDownloadAlphaYamlFile = async () => {
  //   await dispatch(downloadYamlFile());
  // }

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    // setPageNumber(pageNumber);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    setTableRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);


  const handleCopyEndpoint = async (endpoint: string) => {
    try {
      await navigator.clipboard.writeText(endpoint);
      setSnackbarProps({
        open: true,
        severity: 'success',
        title: 'Service endpoint copied to clipboard'
      });
    } catch (error) {
      setSnackbarProps({
        open: true,
        severity: 'error',
        title: 'Failed to copy service endpoint'
      });
    }
  };

  const handleSnakbarClose = () => {
    setSnackbarProps({ ...snackbarProps, open: false });
  };


  return (
    <>
      <ECPSnackbar
        open={snackbarProps.open}
        autoHideDuration={5000}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        onClose={handleSnakbarClose}
      >
        <ECPAlert
          onClose={handleSnakbarClose}
          severity={snackbarProps.severity === "success" ? 'success' : 'error'}
          variant="filled"
          title={snackbarProps.title}
        />
      </ECPSnackbar>
      <ECPBox
        sx={{
          marginLeft: {
            laptop: "16px",
            desktop: "24px",
            monitorL: "24px",
            monitorXL: "32px",
          },
          marginRight: {
            laptop: "16px",
            desktop: "24px",
            monitorL: "24px",
            monitorXL: "32px",
          },
        }}
      >
        <ECPGrid
          container
          columns={12}
          rowSpacing={{
            laptop: "16px",
            desktop: "16px",
            monitorL: "24px",
            monitorXL: "24px",
          }}
          columnSpacing={{
            laptop: "16px",
            desktop: "16px",
            monitorL: "24px",
            monitorXL: "24px",
          }}
        >

          <ECPGrid size={12}>
            <ECPGrid container size={12} columns={12}>
              <ECPGrid
                container
                size={8}
                columns={8}
                sx={{ justifyContent: "flex-start" }}
              >
                <ECPBreadcrumb
                  pathname={`/Identity & Access/API ACCESS`}
                   onNavigate={(path: any) => navigate(path)}
                />
              </ECPGrid>

              {/* <ECPGrid
                container
                size={4}
                columns={4}
                sx={{
                  justifyContent: "flex-end",
                  alignItems: "baseline",
                  marginTop:'8px !important'
                }}
              >

                <ECPSplitButtonV2
                  label="Download Alpha RC File"
                  onMainBtnClick={handleDownloadAlphaRCFile}
                  variant="outlined"
                  labelColor="#0B6FE2"
                  btnColor='#fff'
                  actions={[
                    {
                      id: "download_yaml",
                      label: "Alpha clouds.yaml File",
                      icon: <ECPMuiIcon iconName="Download" />,
                      onClick: handleDownloadAlphaYamlFile
                    },
                  ]}
                  sx={{
                    '& .MuiButtonGroup-middleButton':{
                      color:"#0B6FE2",
                      borderRight: "1px solid rgb(11 111 226 / 50%)",
                      borderRadius: "0px 3px 3px 0px"
                    
                    },
                    
                  }}
                  startIcon={<ECPMuiIcon iconName="Download" sx={{color: "#0B6FE2"}} />}
                
                />
                
              </ECPGrid> */}

              <ECPGrid size={12}>
                <ECPDivider variant="fullWidth" />
              </ECPGrid>
            </ECPGrid>
          </ECPGrid>

          <ECPBackdrop
            open={loadingStatus ? true : false}
          />
          <ECPGrid size={12}>
            <ECPTableSearch
              columns={columns.filter(
                (col) =>
                  col.id !== "actionButton" &&
                  col.id !== "select" &&
                  col.type !== "actionButton"
              )}
              data={tableRows}
              label="Columns"
              allowEmpty={false}
              onFilter={getSearchDetail}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTable
              columns={columns}
              rows={tableRows || []}
              showRefreshButton={false}
              showActionButton={false}
              showDeleteButton={false}
              showCheckBox={false}
              doRefresh={() => { }}
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={pageNumber}
              perPage={rowsPerPage}
              totalItem={filteredData?.length > 0 ? filteredData?.length : apiAccessEndPoints?.length}
              pageSize={Utils?.constants?.pageSize}
            />
          </ECPGrid>
        </ECPGrid>
      </ECPBox>
    </>
  );
};

export default ApiAccess;
