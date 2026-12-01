

import { useNavigate } from "react-router-dom";
import { useEffect, useState } from 'react';
import { store } from 'ecp-store/store';
import { ECPBreadcrumb, ECPTable,  ECPTableSearch, ECPGrid ,ECPBackdrop,ECPDivider,ECPBox} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";

import { fetchProjectList } from "../../../../slices/project-list-slice";
import { Utils ,sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";

export default function ProjectList() {
  
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const projectListData = useSelector((state: RootState) => 
      state.projectListReducer.items?.data[0]?.projects);

      const projectListStatus = useSelector(
    (state: RootState) => state?.projectListReducer.status
  );

  const projectListError =  useSelector((state: RootState) => state.projectListReducer.error);
  
  const [tableRows, setTableRows] =useState<any[]>([]);
  //Sorting and Pagination
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState([]); 


  type RootState = ReturnType<typeof store.getState>;


  const storeData = useSelector((state: RootState) => state);
  const authData = storeData?.loginReducer?.items;
  const localAuthData = JSON.parse(localStorage.getItem("userAuthData") as any)

  const doaminName = authData?.domain_name || localAuthData?.domain_name;

 const columns: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: true,
            label: "Name",
            isLink: false,
        },
        {
            id: 'description',
            type: 'text',
            disablePadding: true,
            label: "Description",
            isLink: false,
        },
        {
            id: 'project_id',
            type: 'text',
            disablePadding: true,
            label: "Project ID",
            isLink: false,
        },
        {
            id: 'domain_name',
            type: 'text',
            disablePadding: true,
            label: "Domain Name",
            isLink: false,
        },
        {
            id: 'enabled',
            type: 'text',
            disablePadding: true,
            label: "Enabled",
            isLink: false,
        },
        // {
        //     id: "actionButton",
        //     type: 'actionButton', 
        //     disablePadding: true,
        //     label: "Action",
        //     isLink: false,
        // },
    ];

    
    
// const requestParam = {
//         page: 1,
//         refresh:true
//     }

        //Fetch resource list
        useEffect(() =>{
            if(projectListStatus ==="idle"){
                dispatch(fetchProjectList());
            } else if (projectListStatus === "succeeded" &&  projectListData){
              // Get selected project name from localStorage
                // const storedData = localStorage.getItem('userAuthData'); 
                // let selectedProjectName = 'N/A';
                
                // try {
                //     if (storedData) {
                //         const parsedData = JSON.parse(storedData);
                //         selectedProjectName = parsedData?.selected_project?.name || 'N/A';
                //     }
                // } catch (error) {
                //     console.error('Error parsing localStorage data:', error);
                // }
                const formattedRows = projectListData?.map((item: any) => ({
                    id:item?.id,
                    name:item?.name,
                    project_id:item?.id,
                    description:item?.description,
                    domain_name: doaminName,
                     enabled: String(item?.enabled) 
                }));
                
                //setTableRows(formattedRows);
                 const start = (pageNumber - 1) * rowsPerPage;
                const end = start + rowsPerPage;
                setAllTableData(formattedRows)
                setTableRows(formattedRows?.slice(start, end));
            }
        },[projectListStatus,projectListData,dispatch])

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
        console.log("rowInfor",rowInfo)

        // Default fallback
        navigate(`${finalPath}/${rowInfo?.id}`);
        };
          
      //Refresh
        const doRefresh = () => {
                dispatch(fetchProjectList());
            }
        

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

  if (projectListStatus === 'failed') return <div>Error: {projectListError}</div>;
      

  return (
   
    <>
    <ECPBox sx={{
        marginLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        marginRight: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
      }}>
        <ECPGrid container columns={12}
          rowSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
          columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>
          
      {/* Header */}
         <ECPGrid size={12}>
       <div style={{ backgroundColor: "white" }}>
        <ECPBreadcrumb
          pathname='/Identity & Access/Projects'
          onNavigate={(path: any) => navigate(path)} />
      </div>
      <ECPDivider variant="fullWidth" />
      </ECPGrid>


        {/* Filters & Table */}

        <ECPGrid size={12}>
          <div style={{ marginTop: "16px" }}>
        <ECPTableSearch
          columns={columns.filter(col => col.id !== 'actionButton' && col.id !== 'select' && col.type !== 'actionButton')}
          data={tableRows}
          label='Columns'
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
        </div>
      </ECPGrid>

       <ECPGrid size={12}>
          <ECPBackdrop open={projectListData === 'loading'} />
          <ECPTable
            columns={columns}
            rows={tableRows}
            showRefreshButton={true}
            showActionButton={false}
            showDeleteButton={false}
            showCheckBox={false}
            doRefresh={doRefresh}
            doClickCellLink={doClickCellLink}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={filteredData?.length > 0 ? filteredData?.length :projectListData?.length}
            pageSize={Utils?.constants?.pageSize}
          />
        </ECPGrid>
        
        </ECPGrid>
      </ECPBox>
        </>
  );
}
