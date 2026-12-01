

//import {Box} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from 'react';
//import './volume-snapshots.scss';
import { store } from 'ecp-store/store';
import { useParams } from 'react-router-dom';
import { ECPBreadcrumb, ECPTable,  ECPGrid ,ECPBackdrop,ECPDivider} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchSecurityGroupRules, resetVolumeSecurityGroupRule } from "../../../slices/security-groups-view-rule";
import { Utils ,sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";

export default function SecurityGroupsViewRules() {

  const { id, name } = useParams<{ id: string; name: string }>();

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const securityGroupViewRulesData = useSelector((state: RootState) => 
      state.networkSecurityGroupRulesReducer.items?.data);

      const securityGroupViewRulesStatus = useSelector(
    (state: RootState) => state?.networkSecurityGroupRulesReducer.status
  );

  const securityGroupViewRuleError = useSelector((state: RootState) => state.networkSecurityGroupRulesReducer.error);
  
  const [tableRows, setTableRows] =useState<any[]>([]);
  //Sorting and Pagination
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState([]); 

  console.log(setActiveFilters)

  type RootState = ReturnType<typeof store.getState>;
  
 const columns: any[] = [
        {
            id: 'direction',
            type: 'text',
            disablePadding: true,
            label: Utils.translate('network.securityGroupsViewRulesData.securityGroupRuleDirection'),
            isLink: false,
        },
        {
            id: 'ether-type',
            type: 'text',
            disablePadding: false,
            label: Utils.translate('network.securityGroupsViewRulesData.securityGroupEtherType'),
        },
        {
            id: 'ip-protocol',
            type: 'text',
            disablePadding: false,
            label:Utils.translate('network.securityGroupsViewRulesData.securityGroupIP_Protocol'),
        },
        
        {
            id: 'port-range',
            type: 'text',
            disablePadding: false,
            label:Utils.translate('network.securityGroupsViewRulesData.securityGroupPortRange'),
        },
        
        {
            id: 'remote-ip-prefix',
            type: 'text',
            disablePadding: false,
            label:Utils.translate('network.securityGroupsViewRulesData.securityGroupRemoteIpPrefix'),
        },
        
        {
            id: 'remote-security',
            type: 'text',
            disablePadding: false,
            label:Utils.translate('network.securityGroupsViewRulesData.securityGroupRemoteSecurity'),
        },
        
        {
            id: 'description',
            type: 'text',
            disablePadding: false,
            label:Utils.translate('network.securityGroupsViewRulesData.securityGroupRuleDescrition'),
        },
    ];
    

        //Fetch volumeSnap list
        useEffect(() =>{
            if(securityGroupViewRulesStatus ==="idle"){
              if (id) {
                    dispatch(fetchSecurityGroupRules(id));  // Use sg_id from URL
                  }
            } else if (securityGroupViewRulesStatus === "succeeded" &&  securityGroupViewRulesData){

              const formattedRows = securityGroupViewRulesData?.map((item: { direction: any; ether_type: any; ip_protocol: any; port_range: any; remote_ip_prefix: any; remote_security_group: any; description: any; }) => ({
                direction: item.direction,
                "ether-type": item.ether_type,
                "ip-protocol": item.ip_protocol,
                "port-range": item.port_range,
                "remote-ip-prefix": item.remote_ip_prefix,
                "remote-security": item.remote_security_group,
                description: item.description,
              }));
                
				
                //setTableRows(formattedRows);
                 const start = (pageNumber - 1) * rowsPerPage;
                const end = start + rowsPerPage;
                setAllTableData(formattedRows)
                setTableRows(formattedRows?.slice(start, end));
            }
        },[id,securityGroupViewRulesStatus,securityGroupViewRulesData,dispatch])

        //Pagination
          useEffect(() => {
          // Slice data for current page
          const start = (pageNumber - 1) * rowsPerPage;
          const end = start + rowsPerPage;
          setTableRows(allTableData?.slice(start, end));
        }, [pageNumber, rowsPerPage]); 

            //Column click
             const getComputeItem = (rowInfo: any) => {
              console.log("ComputeItemDetails",rowInfo)
              }

                const doClickCellLink = (rowInfo: any, columnInfo: any) => {
                    if (!columnInfo.isLink || !columnInfo.link) return;
                    let finalPath = columnInfo.link;
                    navigate(`${finalPath}/${rowInfo?.id}`);
                  };
             
            
    

        //reset
        useEffect(() => {
            return (
                () => {
                    dispatch(resetVolumeSecurityGroupRule());
                }
            )
        }, []);

      if (securityGroupViewRulesStatus === 'failed') return <div>Error: {securityGroupViewRuleError}</div>;
      

        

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


    useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    // setPageNumber(pageNumber);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    setTableRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

      

  return (
    //<Box className="volume-snapshot-listing-container">
    <>
      {/* Header */}
         <ECPGrid size={12}>
         <div
          style={{
            backgroundColor: "white",
          }}>
        <ECPBreadcrumb
          pathname={`/network/Security-Groups/View-Rules: ${name}`}
          onNavigate={(path: any) => navigate(path)} 
          />
      </div>
      <ECPDivider variant="fullWidth" />
      </ECPGrid>

       <ECPGrid size={12}>
          <ECPBackdrop open={securityGroupViewRulesStatus === 'loading'} />
          <ECPTable
            columns={columns}
            rows={tableRows}
            showRefreshButton={false}
            showActionButton={true}
            showDeleteButton={false}
            deleteButtonLabel=""
            showCheckBox={false}
            //doRowAction={doRowAction}
            getRowData={getComputeItem}
            doClickCellLink={doClickCellLink}
            actionType=""
            rowBtnLabel=""
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={filteredData?.length > 0 ? filteredData?.length :securityGroupViewRulesData?.length}
            pageSize={Utils?.constants?.pageSize}
          />
        </ECPGrid>
        </>
  );
}
