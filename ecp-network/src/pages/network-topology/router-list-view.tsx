import { ECPBackdrop, ECPBox, ECPButton, ECPChip, ECPGrid, ECPIcon, ECPPageHeader, ECPPagination, ECPPaper, ECPStack, ECPTableCommonSearch, ECPTooltip, ECPTypography } from 'ecp-design-system';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from 'ecp-store/store';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchNeutronRouterList, 
    // resetNetworkRouterList 
} from '../../slices/network-topology-slice';

const RouterListView = React.memo(() => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [routerNodeList, setRouterNodeList] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [searchText, setSearchText] = useState<string>("");
    const perPage = 24;
    const StartIndex = (page - 1) * perPage;
    const endIndex = StartIndex + perPage;

    const filteredRows = routerNodeList.filter((row: any) => {
        if (!searchText) return true;
        const lowerSearch = searchText.toLowerCase();
        return (
            row?.router_name?.toLowerCase().includes(lowerSearch)
        );
    });

    const paginatedRows = filteredRows.slice(StartIndex, endIndex)

    const routerNodeDetails = useSelector(
        (state: RootState) => state.networkTopologySliceReducer?.routers?.data
    );
    const routerNodeDetailsStatus = useSelector(
        (state: RootState) => state?.networkTopologySliceReducer?.routerApiStatus
    );

    type RootState = ReturnType<typeof store.getState>;


  //permission-checklist
  const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
  const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;

  const isTopologyList = permissionList?.allowed_rules?.includes("get_network");




    const breadcrumbList = useSelector((state: RootState) => state.breadcrumbList ?? [{ name: 'Network', path: 'network' }, { name: 'Network Topology', path: 'network-topology' }]);
    const headerActions = [
        { id: 'unlink', label: 'Unlinked Networks', onClick: () => navigate('/network/network-topology/unlinked-networks'), variant: 'contained' },
    ].filter(Boolean) as any;

    const setNodeStatus = (status: string) => {
        switch (status.toUpperCase()) {
            case "ACTIVE":
                return '#069B53';
            case "ERROR":
                return '#D81C35';
            default:
                return '#D81C35';
        }
    };

    const setIconColor = (index: number) => {
        switch (index % 12) {
            case 0:
                return '#E63946';
            case 1:
                return '#FF9F1C';
            case 2:
                return '#F4D35E';
            case 3:
                return '#90BE6D';
            case 4:
                return '#43AA8B';
            case 5:
                return '#4ECDC4';
            case 6:
                return '#3A86FF';
            case 7:
                return '#8338EC';
            case 8:
                return '#FF006E';
            case 9:
                return '#FB5607';
            case 10:
                return '#6A4C93';
            case 11:
                return '#8AC926';
        }
    };

    const doRefresh = () => {
        dispatch(fetchNeutronRouterList({ refresh: true }));
    };

    const handleNodeClick = (selectedNode: any) => {
        navigate(`/network/network-topology/${selectedNode.router_id}`, {
            state: { selectedNode }
        });
    };

    useEffect(() => {
        if (routerNodeDetailsStatus === "idle" && isTopologyList) dispatch(fetchNeutronRouterList({ refresh: true }));
        else if (routerNodeDetailsStatus === "succeeded") {
            setRouterNodeList(routerNodeDetails || []);
        } else if (routerNodeDetailsStatus === 'failed') {
            // dispatch(resetNetworkRouterList());
        }
    }, [routerNodeDetailsStatus]);

    return (
        <>
            <ECPGrid container size={12} rowSpacing='24px' columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>
                <ECPPageHeader
                    breadcrumbList={breadcrumbList}
                    pageHeadingName={'Network Topology'}
                    onNavigate={(path: string) => navigate(path)}
                    actions={headerActions}
                />
                <ECPBackdrop open={routerNodeDetailsStatus === 'loading' ? true : false} />
                <ECPGrid size={12} sx={{ height: '60px' }}>
                    <ECPStack
                        direction="row"
                        spacing={2}
                        sx={{
                            width: '100%',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.5rem'
                        }}
                    >
                        <ECPStack sx={{ flex: 1 }}>
                            <ECPTableCommonSearch
                                searchText={searchText}
                                setSearchText={setSearchText}
                            />
                        </ECPStack>

                        <ECPStack
                            direction="row"
                            spacing={2}
                            className='normalPagination'
                            sx={{
                                position: 'relative',
                                alignItems: 'center'
                            }}
                        >
                            <ECPPagination
                                totalCount={filteredRows?.length || 0}
                                perPage={perPage}
                                currentPage={page}
                                onPageChange={(p: any) => setPage(p)}
                                showFirstButton
                                showLastButton
                                className='Container-pagination'
                                sx={{
                                    position: 'unset',
                                    height: 'unset',
                                    background: 'unset',
                                    p: '0 1rem'
                                }}
                            />
                            <ECPButton
                                label='REFRESH'
                                sx={{ width:"auto", 
                                  //  color: "#003560" 
                                }}
                                variant="outlined"
                                startIcon={<ECPIcon iconName='rotate' />}
                                size="small"
                                onClick={doRefresh}
                            />
                        </ECPStack>
                    </ECPStack>
                </ECPGrid>
                <ECPGrid container size={12} columns={12} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
                    rowSpacing='24px' sx={{ height: 'auto', marginBottom: '32px' }}>
                    {paginatedRows?.map((node: any, idx: number) => (
                        <ECPGrid size={2}>
                            <ECPPaper elevation={3} sx={{ background: '#F5F5F5', padding: '8px' }} onClick={() => handleNodeClick(node)}>
                                <ECPBox sx={{ height: '62px' }}>
                                    <ECPStack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                        <ECPBox>
                                            <svg width="36" height="40" viewBox="0 0 36 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M18 12C21.3138 12 24 14.6863 24 18C24 20.7958 22.0878 23.145 19.5 23.811V28H30C33.3138 28 36 30.6862 36 34C36 37.3138 33.3138 40 30 40H6C2.6863 40 0 37.3138 0 34C0 30.6862 2.6863 28 6 28H16.5V23.811C13.9122 23.145 12 20.7958 12 18C12 14.6863 14.6862 12 18 12ZM18 0C27.9412 0 36 8.05888 36 18V18.5C36 19.3284 35.3284 20 34.5 20C33.6716 20 33 19.3284 33 18.5V18C33 9.71572 26.2842 3 18 3C9.71572 3 3 9.71572 3 18V18.5C3 19.3284 2.32842 20 1.5 20C0.67158 20 0 19.3284 0 18.5V18C0 8.05888 8.05888 0 18 0ZM18 6C24.6274 6 30 11.3726 30 18V18.5C30 19.3284 29.3284 20 28.5 20C27.6716 20 27 19.3284 27 18.5V18C27 13.0294 22.9706 9 18 9C13.0294 9 9 13.0294 9 18V18.5C9 19.3284 8.32842 20 7.5 20C6.67158 20 6 19.3284 6 18.5V18C6 11.3726 11.3726 6 18 6Z" fill={setIconColor(idx)} />
                                            </svg>
                                        </ECPBox>
                                        <ECPStack direction='row' spacing='4px' sx={{ alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                                            <ECPBox sx={{ width: '40px', height: '18px', padding: '4px 8px', border: '1px solid #0B6FE2', borderRadius: '8px' }}>
                                                <ECPTooltip title='Interfaces' arrow placement="top">
                                                    <ECPStack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                                        <ECPTypography sx={{
                                                            color: '#0B6FE2',
                                                            fontFamily: 'Poppins',
                                                            fontWeight: 400,
                                                            fontStyle: 'Regular',
                                                            fontSize: '13px',
                                                            lineHeight: '18px',
                                                            letterSpacing: '0.16px',
                                                        }}>{node.interfaces_attached}</ECPTypography>
                                                        <ECPBox>
                                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path d="M14.0502 10.2857C13.5914 10.2857 13.19 10.4571 12.8459 10.6857L11.5842 9.82857C11.871 9.31429 12.043 8.68571 12.043 8.05714C12.043 7.42857 11.871 6.85714 11.6416 6.34286L12.2724 5.94286C12.6165 6.17143 13.0179 6.34286 13.4767 6.34286C14.5663 6.34286 15.4839 5.42857 15.4839 4.34286C15.4839 3.25714 14.5663 2.28571 13.4767 2.28571C12.3871 2.28571 11.4695 3.2 11.4695 4.28571C11.4695 4.51429 11.5269 4.74286 11.5842 4.97143L11.0108 5.37143C10.2652 4.51429 9.23298 4 8.02867 4C7.11111 4 6.30824 4.28571 5.62007 4.8L3.78495 2.97143C3.89964 2.68571 4.01434 2.34286 4.01434 2C4.01434 0.914286 3.09677 0 2.00717 0C0.917563 0 0 0.914286 0 2C0 3.08571 0.917563 4 2.00717 4C2.35125 4 2.69534 3.88571 2.98208 3.77143L4.8172 5.6C4.30108 6.28571 4.01434 7.08571 4.01434 8C4.01434 9.02857 4.41577 10 5.10394 10.7429L3.95699 12.1714C3.7276 12.0571 3.44086 12 3.15412 12C2.06452 12 1.14695 12.9143 1.14695 14C1.14695 15.0857 2.06452 16 3.15412 16C4.24373 16 5.16129 15.0857 5.16129 14C5.16129 13.6 5.0466 13.2 4.8172 12.9143L5.96416 11.4857C6.53763 11.8286 7.22581 12.0571 7.97133 12.0571C9.11828 12.0571 10.1505 11.5429 10.8961 10.8L12.1004 11.6571C12.043 11.8857 11.9857 12.1143 11.9857 12.3429C11.9857 13.4286 12.9032 14.3429 13.9928 14.3429C15.0824 14.3429 16 13.4286 16 12.3429C16 11.2571 15.1398 10.2857 14.0502 10.2857Z" fill="#0B6FE2" />
                                                            </svg>
                                                        </ECPBox>
                                                    </ECPStack>
                                                </ECPTooltip>
                                            </ECPBox>
                                            <ECPChip size="small" variant='outlined' sx={{ color: setNodeStatus(node.status), border: '2px solid ' + setNodeStatus(node.status) }} label={node.status}></ECPChip>
                                        </ECPStack>
                                    </ECPStack>
                                </ECPBox>
                                <ECPBox sx={{ height: '24px', overflow: 'hidden', alignContent: 'center' }}>
                                    <ECPTooltip title={node.router_name} arrow
                                        placement="bottom"
                                        slotProps={{
                                            popper: {
                                                modifiers: [
                                                    {
                                                        name: 'offset',
                                                        options: {
                                                            offset: [0, -10],
                                                        },
                                                    },
                                                ],
                                            },
                                        }}
                                    >
                                        <ECPTypography sx={{
                                            fontFamily: 'Poppins',
                                            fontWeight: 400,
                                            fontStyle: 'Regular',
                                            fontSize: '16px',
                                            lineHeight: '100%',
                                            letterSpacing: '0.15%',
                                          
                                            overflow: 'hidden',
                                            whiteSpace: 'nowrap',
                                            textOverflow: 'ellipsis',
                                        }}>{node.router_name}</ECPTypography>
                                    </ECPTooltip>

                                </ECPBox>
                            </ECPPaper>
                        </ECPGrid>
                    ))}
                </ECPGrid>
            </ECPGrid>
        </>
    )
})

export default RouterListView;