// @ts-nocheck
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import {
  ECPAlert,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPDivider,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  DetailTabPanel,
  ECPBox,
  ECPButton
} from 'ecp-design-system';
import {
  fetchBackupDetail,
  resetState,
} from '../../../slices/db-backup-slice';
import RestoreBackupModal from '../modals/RestoreBackupModal';

type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;

const DbBackupOverview = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const backupDetail = useSelector(
    (state: RootState) => state.dbBackupReducer?.items?.backupDetail?.data || state.dbBackupReducer?.items?.backupDetail
  );
  const backupDetailStatus = useSelector(
    (state: RootState) => state.dbBackupReducer?.status?.backupDetailStatus
  );

  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: undefined,
  });

  useEffect(() => {
    if (id) {
      dispatch(fetchBackupDetail(id));
    }
    return () => {
      dispatch(resetState());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (backupDetailStatus === 'failed') {
      showAlert('Unable to fetch backup detail.', 'error');
    }
  }, [backupDetailStatus]);

  const showAlert = (message: string, type: AlertType) => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: '', type: undefined }), 60000);
  };

  const handleMainChange = (_: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
  };
  const handleSubChange = (_: React.SyntheticEvent, newValue: number) => setSubTab(newValue);

  const displayValue = (val: any) => {
    if (val === null || val === undefined || val === '' || val === 'None') return '-';
    return val;
  };

  // Main tabs – backups only have an Overview section
  const mainTabs = ['OVERVIEW'];

  // Sub tab for Overview – label uppercase, mirrors ConfigurationGroupOverview
  const subTabConfig = [
    {
      label: 'DETAILS',
      render: () => (
        <DetailTabPanel
        columns={8}
        rows={[
  ['Name', displayValue(backupDetail?.name)],
  ['ID', displayValue(backupDetail?.id)],
  ['Description', displayValue(backupDetail?.description)],
  ['Status', displayValue(backupDetail?.status)],
  ['Datastore', displayValue(backupDetail?.datastore)],
  ['Datastore Version', displayValue(backupDetail?.datastore_version)],
  [
    'Instance',
    displayValue(
      backupDetail?.database_info?.name || backupDetail?.database_info?.id
    ),
  ],
  ['Instance Status', displayValue(backupDetail?.database_info?.status)],
  ['Initial Volume Size', displayValue(backupDetail?.initial_volume_size)],
  ['Backup Duration', displayValue(backupDetail?.backup_duration)],
  ['Backup File Location', displayValue(backupDetail?.backup_file_location)],
  ['Created', displayValue(backupDetail?.created)],
  ['Updated', displayValue(backupDetail?.updated)],
]}
        />
      ),
    },
  ];

  // TabPanel component – exact copy from ConfigurationGroupOverview
  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;
    return (
      <div
        style={{ height: '100%' }}
        role="tabpanel"
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index && (
          <ECPBox
            sx={{
              height: '100%',
              overflowY: 'auto',
            }}
          >
            {children}
          </ECPBox>
        )}
      </div>
    );
  }

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      'aria-controls': `tabpanel-${index}`,
    };
  }

  return (
    <>
      <ECPBackdrop
        statusText="Loading..."
        open={backupDetailStatus === 'loading'}
      />

      {alert.message && (
        <ECPGrid size={12} className="alert-grid">
          <ECPAlert severity={alert.type || 'info'} message={alert.message} showCloseButton={false} />
        </ECPGrid>
      )}

      {/* Breadcrumb & Actions */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <ECPBreadcrumb
            pathname={`/database/database-backups/${backupDetail?.name || 'details'}`}
            onNavigate={(path: any) => navigate('/database/database-backups')}
          />
         
        </ECPGrid>
        <ECPGrid size={12}>
          <ECPDivider variant="fullWidth" />
        </ECPGrid>
      </ECPGrid>

      {/* Main layout – exact same responsive grid as ConfigurationGroupOverview */}
      <ECPGrid
        size={12}
        sx={{
          alignItems: 'stretch',
          backgroundColor: '#f5f5f5',
          marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
          paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
          width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
          marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
          height: 'calc(100vh - 205px)',
          overflow: 'hidden',
          fontFamily: 'poppins',
        }}
      >
        <ECPGrid container columns={12} sx={{ alignItems: 'stretch', height: '100%' }}>
          {/* Left vertical main tabs */}
          <ECPGrid
            size={2}
            sx={{
              borderRight: 1,
              height: '100%',
              borderColor: 'divider',
              boxShadow: '2px 0 4px rgba(0,0,0,0.1)',
              paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
            }}
          >
            <ECPDynamicTabs value={mainTab} onChange={handleMainChange} orientation="vertical" sx={{ height: '100%' }}>
              {mainTabs.map((label, index) => (
                <ECPDynamicTab
                  key={index}
                  label={label}
                  {...primaryTabProps(index)}
                  sx={{
                    justifyContent: 'flex-start',
                    alignItems: 'stretch',
                    marginBottom: '4px',
                    borderRadius: '4px 0 0 4px',
                    textTransform: 'none',
                    textAlign: 'left',
                  }}
                />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>

          {/* Right content area */}
          <ECPGrid size={10} sx={{ backgroundColor: '#ffffff', height: '100%' }}>
            {/* Overview Tab */}
            <TabPanel value={mainTab} index={0}>
              <ECPGrid container columns={10} sx={{ alignItems: 'stretch', height: '100%' }}>
                {/* Sub tabs */}
                <ECPGrid
                  size={2}
                  sx={{
                    borderRight: 1,
                    height: '100%',
                    borderColor: 'divider',
                    paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
                  }}
                >
                  <ECPDynamicTabs value={subTab} onChange={handleSubChange} orientation="vertical" sx={{ height: '100%' }}>
                    {subTabConfig.map((tab, index) => (
                      <ECPDynamicTab
                        key={index}
                        label={tab.label}
                        sx={{
                          alignItems: 'stretch',
                          justifyContent: 'flex-start',
                          marginBottom: '4px',
                          borderRadius: '4px 0 0 4px',
                          textTransform: 'none',
                          textAlign: 'left',
                        }}
                      />
                    ))}
                  </ECPDynamicTabs>
                </ECPGrid>

                {/* Sub tab content */}
                <ECPGrid
                  size={8}
                  sx={{
                    paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
                  }}
                >
                  {subTabConfig.map((tab, index) => (
                    <TabPanel value={subTab} index={index} key={index}>
                      {tab.render()}
                    </TabPanel>
                  ))}
                </ECPGrid>
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      <RestoreBackupModal
        open={restoreModalOpen}
        onClose={() => setRestoreModalOpen(false)}
        backup={backupDetail}
        onSuccess={() => navigate('/database/db-instance-lists')}
      />
    </>
  );
};

export default DbBackupOverview;