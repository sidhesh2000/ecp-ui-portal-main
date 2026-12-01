
import { useEffect, useState } from 'react';
import { ECPTable, ECPGrid, ECPTableSearch, ECPBackdrop, ECPBox } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { fetchSubnetsList, fetchSubnetsDetails } from '../../../slices/subnets-list-slice';
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import './subnet-list.scss';

type Props = {
  networkId: string;
}
const SubnetsList = ({ networkId }: Props) => {
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;
  const storeData = useSelector((state: RootState) => state.networkSubnetsReducer?.items?.data);
  const expandedRowDetails = useSelector((state: RootState) => state?.networkSubnetsReducer?.subnetsDetails);
  const status = useSelector((state: RootState) => state?.networkSubnetsReducer?.status);
  const [allTableData, setAllTableData] = useState<any>([]);
  const [subnetsList, setSubnetsList] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [loadingOperation, setLoadingOperation] = useState('');


  const columns: any[] = [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('network.subnets.name'),

    },
    {
      id: 'network_address',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('network.subnets.networkAddress'),
    },
    {
      id: 'ip_version',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('network.subnets.IPVersion'),
    },
    {
      id: 'gateway_ip',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('network.subnets.gateWayIP'),

    }
  ];

  const expandableFields = [
    {
      label: 'ID',
      value: 'id'
    },
    {
      label: 'Project Id',
      value: 'project_id'
    },
    {
      label: 'Network Name',
      value: 'network_name'
    },
    {
      label: 'Network ID',
      value: 'network_id'
    },
    {
      label: 'Subnet Pool',
      value: 'subnet_pool'
    },
    {
      label: 'IP Allocation Pools',
      value: 'ip_allocation_pools'
    },
    {
      label: 'DHCP Enabled',
      value: 'dhcp_enabled'
    },
    {
      label: 'Additional Routers',
      value: 'additional_routes'
    },
    {
      label: 'DNS Name servers',
      value: 'dns_name_servers'
    }
  ];

  useEffect(() => {
    if (status === 'idle') {
      setLoadingOperation('Loading...');
      dispatch(fetchSubnetsList({ networkId }));
    }
    else if (status === 'succeeded') {
      setLoadingOperation(''); // Clear loading operation when succeeded
      const dataList = storeData?.map((list: any) => {
        return {
          id: list?.id,
          name: list?.name,
          network_address: list?.network_address,
          ip_version: list?.ip_version,
          gateway_ip: list?.gateway_ip,
        }
      });
      setAllTableData(dataList);
      // Set initial page data
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setSubnetsList(dataList.slice(start, end));
    }
  }, [networkId, status, storeData]); // Depend on networkId, status, and storeData

  // Auto-expand accordion for highlighted subnet
  // useEffect(() => {
  //   if (highlightSubnetId && allTableData.length > 0) {
  //     // Find the subnet in the data
  //     const subnetExists = allTableData.find((subnet: any) => subnet?.id === highlightSubnetId);
  //     if (subnetExists) {
  //       // Find which page the subnet is on
  //       const subnetIndex = allTableData.findIndex((subnet: any) => subnet?.id === highlightSubnetId);
  //       const targetPage = Math.floor(subnetIndex / rowsPerPage) + 1;

  //       // If subnet is not on current page, navigate to the correct page
  //       if (targetPage !== pageNumber) {
  //         setPageNumber(targetPage);
  //       }

  //       // Add a small delay to ensure the page has updated and the row is visible
  //       setTimeout(() => {
  //         handleRowExpand(highlightSubnetId);
  //       }, 500);
  //     }
  //   }
  // }, [highlightSubnetId, allTableData, rowsPerPage]);

  // Handle page number change
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setSubnetsList(allTableData.slice(start, end));
  }, [pageNumber, rowsPerPage, allTableData]);

  //Sorting and Pagination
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
      setSubnetsList(paginated);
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

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    setSubnetsList(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  // Handle row expansion to fetch subnet details
  const handleRowExpand = async (rowId: string | number) => {
    if (!rowId) {
      return;
    }
    const id = String(rowId);
    try {
      setLoadingOperation('Loading...');
      const resultAction = await dispatch(fetchSubnetsDetails(id));
      if (fetchSubnetsDetails?.fulfilled.match(resultAction)) {
        setLoadingOperation('');
        return resultAction?.payload;
      } else if (fetchSubnetsDetails?.rejected.match(resultAction)) {
        console.error("Failed to fetch subnet details:", resultAction.error?.message || resultAction.error);
        setLoadingOperation('');
      }

    } catch (error) {
      console.error("Unexpected error fetching subnet details:", error);
      setLoadingOperation('Loading...');
    }
  };

  const doRefresh = () => {
    setLoadingOperation('Loading...');
    dispatch(fetchSubnetsList({ networkId }));
  }

  return (
    <>
      <ECPGrid size={12}>
        <ECPBox sx={{ p: 2 }}>
          <ECPGrid size={12}>
            <ECPTableSearch
              columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
              data={subnetsList}
              label='Columns'
              allowEmpty={false}
              onFilter={(item: any) => getSearchDetail(item)}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPBackdrop
              statusText={loadingOperation || 'Loading...'}
              open={status === 'loading' || loadingOperation !== '' ? true : false}
            />
            <ECPTable
              columns={columns}
              rows={subnetsList}
              showCheckBox={false}
              showRefreshButton={true}
              doRefresh={doRefresh}
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={pageNumber}
              perPage={rowsPerPage}
              totalItem={filteredData?.length > 0 ? filteredData?.length : storeData?.length}
              pageSize={Utils?.constants?.pageSize}
              expandableFields={expandableFields}
              expandedDetails={expandedRowDetails?.data}
              showExpandableRow={true}
              onRowExpand={handleRowExpand}
            />
          </ECPGrid>
        </ECPBox>
      </ECPGrid>
    </>
  )

}

export default SubnetsList;