import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { useDispatch } from "ecp-store/AppProvider";
import { setTabItems } from "../slices/app-tab-controller-slice";

import DbConfigurationGroupsList from "../pages/database/list/DbConfigurationGroups";
import DbBackupsList from "../pages/database/list/dbBackupslist";
import BackupStrategiesList from "../pages/database/list/backupStrategiesList";
import DbInstancesList from "../pages/database/list/instance-list-db";
import ConfigurationGroupOverview from "../pages/database/details/ConfigurationGroupDetails";
import InstanceOverview from "../pages/database/details/db-instance-details";
import ManageRootAccess from "../pages/database/details/ManageRootAccess";
import ManageUserAccessView from "../pages/database/details/ManageUserAccessView";
import DbBackupOverview from "../pages/database/details/db-backup-overview";
import LogViewer from "../pages/database/details/LogViewer";
import DatabaseMonitoring from "../pages/database/monitoring/DatabaseMonitoring";

const Router = () => {
  const location = useLocation();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(
      setTabItems({ url: location.pathname, item: {}, isStateChange: false })
    );
  }, [location]);

  return (
    <Routes>
      {/* Database Routes */}
      <Route path="/instance-lists/:id" element={<InstanceOverview />} />
      <Route path="/instance-lists/:id/logs/:logName" element={<LogViewer />} />
      <Route path="/instances/root-access/:id" element={<ManageRootAccess />} />
      <Route path="/instances/user-access/:id/:userName" element={<ManageUserAccessView />} />
      <Route path="/config-groups" element={<DbConfigurationGroupsList />} />
      <Route path="/config-group" element={<DbConfigurationGroupsList />} />
      <Route path="/database-backups" element={<DbBackupsList />} />
      <Route path="/database-backup" element={<DbBackupsList />} />
      <Route path="/database-backups/:id" element={<DbBackupOverview />} />
      <Route path="/backup-strategies" element={<BackupStrategiesList />} />
      <Route path="/backup-strategy" element={<BackupStrategiesList />} />
      <Route path="/db-monitoring" element={<DatabaseMonitoring />} />
      <Route path="/instance-lists" element={<DbInstancesList />} />
      <Route path="/instance-list" element={<DbInstancesList />} />
      <Route path="/config-groups/:id" element={<ConfigurationGroupOverview />} />
    </Routes>
  );
};

export default Router;
