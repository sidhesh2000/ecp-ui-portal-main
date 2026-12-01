import { ECPBackdrop, ECPBox, ECPButton, ECPGrid, ECPIcon, ECPMuiIcon, ECPPageHeader, ECPPagination, ECPPaper, ECPStack, ECPTableCommonSearch, ECPTooltip, ECPTypography } from 'ecp-design-system';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from 'ecp-store/store';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchUnlinkedNetworkList, 
    // resetUnlinkedNetworkList 
} from '../../slices/network-topology-slice';
import RouterTopologyModal from './dialog-modals/router-network-topology-dialog';

const UnlinkedNetworksView = React.memo(() => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [networkNodeList, setNetworkNodeList] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [searchText, setSearchText] = useState<string>("");
    const perPage = 24;
    const StartIndex = (page - 1) * perPage;
    const endIndex = StartIndex + perPage;

    const [selectedNetworkId, setSelectedNetworkId] = useState<string>("");
    const [showDialogModal, setShowDialogModal] = useState(false);

    const filteredRows = networkNodeList.filter((row: any) => {
        if (!searchText) return true;
        const lowerSearch = searchText.toLowerCase();
        return (
            row?.name?.toLowerCase().includes(lowerSearch)
        );
    });

    const paginatedRows = filteredRows.slice(StartIndex, endIndex)

    type RootState = ReturnType<typeof store.getState>;

    const networkNodeDetails = useSelector(
        (state: RootState) => state.networkTopologySliceReducer?.unlinkNetworks?.data
    );
    const networkNodeDetailsStatus = useSelector(
        (state: RootState) => state?.networkTopologySliceReducer?.unlinkedNetApiStatus
    );

    const breadcrumbList = useSelector((state: RootState) => state.breadcrumbList ?? [{ name: 'Network', path: 'network' }, { name: 'Network Topology', path: 'network-topology' }, { name: 'Unlinked Networks', path: 'unlinked-networks' }]);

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
        dispatch(fetchUnlinkedNetworkList({ refresh: true }));
    };

    const handleNodeClick = (selectedNode: any) => {
        setSelectedNetworkId(selectedNode.id);
        setShowDialogModal(true);
    };

    const handleModalClose = () => {
        setShowDialogModal(false);
        setSelectedNetworkId('')
    };

    useEffect(() => {
        if (networkNodeDetailsStatus === "idle") dispatch(fetchUnlinkedNetworkList({ refresh: false }));
        else if (networkNodeDetailsStatus === "succeeded") {
            setNetworkNodeList(networkNodeDetails || []);
        } else if (networkNodeDetailsStatus === 'failed') {
            // dispatch(resetUnlinkedNetworkList());
        }
    }, [networkNodeDetailsStatus]);

    return (
        <>
            <ECPGrid container size={12} rowSpacing='24px' columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>
                <ECPPageHeader
                    breadcrumbList={breadcrumbList}
                    pageHeadingName={'Unlinked Networks'}
                    onNavigate={(path: string) => navigate(path)}
                />
                <ECPBackdrop open={networkNodeDetailsStatus === 'loading' ? true : false} />
                <ECPGrid size={12} sx={{ height: '70px' }}>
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
                                sx={{width:"auto",  
                                   // color: "#003560"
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
                            <ECPPaper elevation={3} sx={{ background: '#F5F5F5' }} onClick={() => handleNodeClick(node)}>
                                <ECPBox sx={{ height: '90px' }}>
                                    <ECPStack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between', padding: '8px' }}>
                                        <ECPBox>
                                            <ECPTooltip title={node.status} arrow
                                                placement="top"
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
                                            ><ECPMuiIcon iconName='RadioButtonChecked' sx={{ color: setNodeStatus(node.status) }}></ECPMuiIcon>
                                            </ECPTooltip>
                                        </ECPBox>
                                        <ECPBox>
                                            <svg width="60" height="58" viewBox="0 0 60 58" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M52.2155 42.7203C50.5266 42.7243 48.9677 43.2832 47.7138 44.2222L47.7341 44.2079L41.0293 38.1149C42.6959 35.8854 43.6978 33.0767 43.6978 30.0322C43.6978 26.752 42.5353 23.7441 40.5985 21.3967L40.6168 21.4191L48.0227 14.0152C49.2096 14.8098 50.6688 15.2834 52.2378 15.2834C56.459 15.2834 59.8795 11.8629 59.8795 7.64168C59.8795 3.42047 56.459 0 52.2378 0C48.0166 0 44.5961 3.42047 44.5961 7.64168C44.5961 9.2127 45.0697 10.6719 45.8826 11.8853L45.8643 11.8568L38.4604 19.2607C36.1334 17.3421 33.1214 16.1776 29.8351 16.1776C27.9308 16.1776 26.1199 16.5678 24.4737 17.2751L24.5631 17.2405L22.4657 13.4319C24.0733 12.0336 25.0834 9.98703 25.0834 7.70265C25.0834 3.51599 21.6894 0.123974 17.5047 0.123974C13.3201 0.123974 9.92606 3.51802 9.92606 7.70265C9.92606 11.8893 13.3201 15.2813 17.5047 15.2813C17.519 15.2813 17.5352 15.2813 17.5494 15.2813C18.3583 15.2691 19.1286 15.133 19.8501 14.8871L19.7972 14.9033L21.9048 18.7302C18.3339 21.2565 16.0313 25.3659 16.0231 30.016V30.018C16.0435 31.4345 16.2772 32.7901 16.6938 34.0624L16.6674 33.9669L13.7754 35.1924C12.3913 33.219 10.1273 31.9467 7.56445 31.9467C3.38592 31.9467 0 35.3326 0 39.5112C0 43.6897 3.38592 47.0756 7.56445 47.0756C11.743 47.0756 15.1289 43.6897 15.1289 39.5112C15.1289 38.9746 15.074 38.4523 14.9683 37.9483L14.9765 37.997L17.8604 36.7736C20.2322 41.0273 24.7034 43.8563 29.8351 43.8563C33.3511 43.8563 36.5581 42.5272 38.9807 40.3444L38.9685 40.3546L45.6936 46.4659C45.0128 47.5715 44.6063 48.9068 44.5982 50.3396C44.5982 54.5486 48.0105 57.963 52.2195 57.963C56.4285 57.963 59.8409 54.5506 59.8409 50.3416C59.8409 46.1326 56.4285 42.7203 52.2195 42.7203H52.2155ZM12.9705 7.66201C12.9705 5.13578 15.0171 3.08919 17.5434 3.08919C20.0696 3.08919 22.1162 5.13578 22.1162 7.66201C22.1162 10.1882 20.0696 12.2348 17.5434 12.2348C15.0192 12.2308 12.9746 10.1862 12.9705 7.66201ZM7.50348 44.0819C4.97929 44.0799 2.93473 42.0353 2.93473 39.5112C2.93473 36.987 4.98132 34.9404 7.50551 34.9404C10.0297 34.9404 12.0743 36.9849 12.0763 39.5091C12.0722 42.0333 10.0277 44.0779 7.50348 44.0819ZM52.2155 3.08919C54.7417 3.08919 56.7883 5.13578 56.7883 7.66201C56.7883 10.1882 54.7417 12.2348 52.2155 12.2348C49.6892 12.2348 47.6426 10.1882 47.6426 7.66201C47.6467 5.13781 49.6913 3.09326 52.2155 3.08919ZM19.0676 30.018C19.0676 30.018 19.0676 30.018 19.0676 30.016C19.0676 24.0571 23.8985 19.2261 29.8574 19.2261C35.8163 19.2261 40.6472 24.0571 40.6472 30.016C40.6472 35.9748 35.8163 40.8058 29.8574 40.8058C23.9006 40.7997 19.0758 35.9728 19.0676 30.018ZM52.2155 54.9144C49.6892 54.9144 47.6426 52.8678 47.6426 50.3416C47.6426 47.8154 49.6892 45.7688 52.2155 45.7688C54.7417 45.7688 56.7883 47.8154 56.7883 50.3416C56.7842 52.8658 54.7396 54.9104 52.2155 54.9144Z" fill={setIconColor(idx)} />
                                            </svg>
                                        </ECPBox>
                                        <ECPBox sx={{ width: '40px' }}>
                                            <ECPStack direction='row' spacing='8px' sx={{ alignItems: 'flex-start', justifyContent: 'flex-end' }}>
                                                {node.shared &&
                                                    <ECPTooltip title='Shared Network' arrow
                                                        placement="top"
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
                                                        <ECPBox>
                                                            <svg width="15" height="18" viewBox="0 0 15 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path fill-rule="evenodd" clip-rule="evenodd" d="M12.0455 0C10.4137 0 9.09091 1.34314 9.09091 3C9.09091 3.18084 9.10664 3.35793 9.13691 3.52996L4.83628 6.58669C4.81443 6.60222 4.79375 6.61881 4.77425 6.63636C4.27266 6.23766 3.64094 6 2.95455 6C1.32279 6 0 7.34317 0 9C0 10.6568 1.32279 12 2.95455 12C3.64094 12 4.27266 11.7623 4.77425 11.3636C4.79375 11.3812 4.81443 11.3978 4.83628 11.4133L9.13691 14.4701C9.10664 14.642 9.09091 14.8192 9.09091 15C9.09091 16.6568 10.4137 18 12.0455 18C13.6772 18 15 16.6568 15 15C15 13.3432 13.6772 12 12.0455 12C11.0884 12 10.2375 12.4621 9.69764 13.1785L5.62551 10.2841C5.80735 9.89483 5.90909 9.45951 5.90909 9C5.90909 8.54049 5.80735 8.10517 5.62551 7.71591L9.69764 4.82151C10.2375 5.53793 11.0884 6 12.0455 6C13.6772 6 15 4.65686 15 3C15 1.34314 13.6772 0 12.0455 0ZM10.4545 3C10.4545 2.10785 11.1668 1.38462 12.0455 1.38462C12.9241 1.38462 13.6364 2.10785 13.6364 3C13.6364 3.89215 12.9241 4.61538 12.0455 4.61538C11.1668 4.61538 10.4545 3.89215 10.4545 3ZM2.95455 7.38462C2.07591 7.38462 1.36364 8.10785 1.36364 9C1.36364 9.89215 2.07591 10.6154 2.95455 10.6154C3.83318 10.6154 4.54545 9.89215 4.54545 9C4.54545 8.10785 3.83318 7.38462 2.95455 7.38462ZM12.0455 13.3846C11.1668 13.3846 10.4545 14.1078 10.4545 15C10.4545 15.8922 11.1668 16.6154 12.0455 16.6154C12.9241 16.6154 13.6364 15.8922 13.6364 15C13.6364 14.1078 12.9241 13.3846 12.0455 13.3846Z" fill="#003560" />
                                                            </svg>
                                                        </ECPBox>
                                                    </ECPTooltip>
                                                }
                                                {node.external &&
                                                    <ECPTooltip title='External Network' arrow
                                                        placement="top"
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
                                                        <ECPBox>
                                                            <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path fill-rule="evenodd" clip-rule="evenodd" d="M6.3997 14.5224C6.56072 14.8256 6.72197 15.0988 6.87611 15.3409C5.23848 14.971 3.81747 14.026 2.83417 12.7282C3.48313 12.3611 4.31431 11.9805 5.31355 11.702C5.59755 12.821 5.99821 13.7661 6.3997 14.5224ZM7.63838 13.8587C7.28958 13.2019 6.94003 12.3815 6.68819 11.4094C7.23034 11.3286 7.80908 11.2819 8.42292 11.2819C9.03666 11.2819 9.6154 11.3286 10.1575 11.4093C9.90562 12.3815 9.55607 13.2019 9.20727 13.8587C8.92763 14.3855 8.64902 14.8061 8.42282 15.1138C8.19662 14.8061 7.91802 14.3855 7.63838 13.8587ZM6.31712 8.46146C6.31712 9.01061 6.3539 9.53183 6.41875 10.0239C7.04419 9.92755 7.71287 9.8717 8.42292 9.8717C9.13287 9.8717 9.80155 9.92745 10.4269 10.0239C10.4918 9.53174 10.5285 9.01061 10.5285 8.46146C10.5285 7.91231 10.4918 7.39118 10.4269 6.899C9.80155 6.99537 9.13287 7.05122 8.42292 7.05122C7.71287 7.05122 7.04419 6.99537 6.41875 6.899C6.3539 7.39109 6.31712 7.91231 6.31712 8.46146ZM5.04142 6.60821C4.95989 7.19017 4.91331 7.80842 4.91331 8.46146C4.91331 9.1145 4.95989 9.73275 5.04142 10.3147C3.84959 10.6361 2.86266 11.0894 2.09938 11.5255C1.65366 10.599 1.4038 9.55957 1.4038 8.46146C1.4038 7.36335 1.65366 6.32395 2.09937 5.39736C2.86256 5.83344 3.84951 6.28673 5.04142 6.60821ZM6.68819 5.51354C7.23034 5.59436 7.80908 5.64097 8.42292 5.64097C9.03666 5.64097 9.6154 5.59437 10.1575 5.51355C9.90562 4.5415 9.55607 3.7211 9.20727 3.06418C8.92763 2.53744 8.64902 2.11683 8.42282 1.80917C8.19662 2.11683 7.91802 2.53744 7.63838 3.06416C7.28958 3.72108 6.94003 4.54148 6.68819 5.51354ZM11.8042 6.60831C11.8857 7.19027 11.9323 7.80852 11.9323 8.46146C11.9323 9.1145 11.8857 9.73265 11.8042 10.3146C12.996 10.6361 13.983 11.0894 14.7463 11.5255C15.192 10.5989 15.4418 9.55948 15.4418 8.46146C15.4418 7.36344 15.192 6.32397 14.7463 5.39741C13.9831 5.83349 12.9961 6.28677 11.8042 6.60831ZM14.0115 4.1948C13.3624 4.56196 12.5313 4.94248 11.5322 5.22098C11.2481 4.10197 10.8475 3.15677 10.446 2.40054C10.2849 2.09729 10.1237 1.82415 9.96954 1.58201C11.6072 1.95199 13.0282 2.89698 14.0115 4.1948ZM5.31354 5.22096C4.31437 4.94244 3.48321 4.56192 2.83418 4.19475C3.81747 2.89696 5.23848 1.95199 6.87602 1.58201C6.72198 1.82415 6.56072 2.09728 6.39969 2.40052C5.99821 3.15675 5.59755 4.10194 5.31354 5.22096ZM11.5322 11.7019C11.2481 12.821 10.8475 13.7661 10.446 14.5224C10.2849 14.8256 10.1237 15.0988 9.96954 15.3409C11.6072 14.971 13.0282 14.0259 14.0116 12.7281C13.3625 12.361 12.5314 11.9805 11.5322 11.7019ZM8.42282 16.9229C13.0747 16.9229 16.8456 13.1346 16.8456 8.46146C16.8456 3.78833 13.0747 0 8.42282 0C3.77103 0 0 3.78833 0 8.46146C0 13.1346 3.77103 16.9229 8.42282 16.9229Z" fill="#003560" />
                                                            </svg>
                                                        </ECPBox>
                                                    </ECPTooltip>
                                                }
                                            </ECPStack>
                                        </ECPBox>
                                    </ECPStack>
                                </ECPBox>
                                <ECPBox sx={{ height: '32px', margin: '0px 8px', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                                    <ECPTooltip title={node.name} arrow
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
                                        }}>{node.name}</ECPTypography>
                                    </ECPTooltip>
                                </ECPBox>
                            </ECPPaper>
                        </ECPGrid>
                    ))}
                </ECPGrid>
            </ECPGrid>
            <RouterTopologyModal selectedNetworkId={selectedNetworkId} showDialogModal={showDialogModal} selectedNodeType={'network'} handleCancel={handleModalClose}></RouterTopologyModal>
        </>
    )
})

export default UnlinkedNetworksView;