import computeSlice from "ecp-compute/compute-slice";
import networkSlice from "ecp-network/compute-slice";
import storageSlice from "ecp-storage/compute-slice";
import tabInfoSlice from "./slices/tab-info-slice";
import tabManagerSlice from "./slices/tab-manager-slice";
import DashboardSlice from "./slices/dashboard-slice";
import flavorSlice from "ecp-compute/flavor-slice";
import computeGraphSummarySlice from "ecp-compute/compute-graph-summary-slice";
import availabilityZonesSlice from "ecp-compute/availability-zones-slice";
import loginSlice from "./slices/ecp-login-slice";
import logoutSlice from "./slices/ecp-logout-slice";
import permissionCheckSlice from "./slices/permission-check-slice";
import downloadRCFileSlice from "../src/slices/download-rc-file-slice";
import conputeAppTabControllerSlice from "ecp-compute/app-tab-controller-slice";
import networkAppTabControllerSlice from "ecp-network/app-tab-controller-slice";
import storageAppTabControllerSlice from "ecp-storage/app-tab-controller-slice";
import computeListSlice from "ecp-compute/compute-list-slice";
import volumeListSlice from "ecp-storage/volume-list-slice";
import volumeDetailsSlice from "ecp-storage/volume-details-slice";
import volumeSnapshotSlice from "ecp-storage/volume-snapshot-slice";
import computeInterfaceSlice from "ecp-compute/interface-slice";
import computeOverviewDetailSlice from "ecp-compute/overview-details-slice";
import computeActionLogSlice from "ecp-compute/action-log-slice";
import computeLogSlice from "ecp-compute/log-slice";
import computeConsoleSlice from "ecp-compute/console-slice";
import keyPairListSlice from "ecp-compute/key-pair-list-slice";
import computeServerGroupSlice from "ecp-compute/server-group-slice";

import containerListSlice from "ecp-storage/container-list-slice";
import ConatinerObjectSlice from "ecp-storage/container-object-slice";
import CreateObjectStoreSlice from "ecp-storage/volume-create-container-slice";
import DeleteObjectStoreSlice from "ecp-storage/volume-delete-container-slice";

import imageListSlice from "ecp-compute/image-list-slice";
import imageFormatSlice from "ecp-compute/image-format-slice";
import computeServerGroupDetailSlice from "ecp-compute/server-group-instance-slice";
import osNamesSlice from "ecp-compute/os-names-slice";
import kernelNamesSlice from "ecp-compute/kernel-names-slice";
import ramdiskNamesSlice from "ecp-compute/ramdisk-names-slice";
import launchInstanceSilce from "ecp-compute/launch-instance-silce";

import objectStoreCreateFolderSlice from "ecp-storage/object-store-create-folder-slice";
import objectStoreCopyFolderSlice from "ecp-storage/object-store-copy-folder-slice";
import objectStoreDeleteFolderSlice from "ecp-storage/object-store-delete-folder-slice";
import objectStoreUploadFolderSlice from "ecp-storage/object-store-upload-folder-slice";
import objectStoreEditFolderSlice from "ecp-storage/object-store-edit-folder-slice";
import objectStoreDownloadFolderSlice from "ecp-storage/object-store-download-folder-slice";

import clusterListSlice from "ecp-compute/cluster-list-slice";
import clusterTemplateListSlice from "ecp-compute/cluster-template-slice";
import volumeGroupListSlice from "ecp-storage/volume-group-list-slice";
import volumeGroupDetailsSlice from "ecp-storage/volume-group-details-slice";
import groupSnapshotSlice from "ecp-storage/group-snapshot-slice";
import securityServicesSlice from "ecp-storage/security-services-slice";

import networkListSlice from "ecp-network/network-list-slice";
import networkTopologySlice from "ecp-network/network-topology-slice";
import overviewDetailsSlice from "ecp-network/overview-details-slice";
import subnetsListSlice from "ecp-network/subnets-list-slice";
import networkRouterListSlice from "ecp-network/network-router-slice";
import networkRouterDetailsSlice from "ecp-network/network-overview-details-slice";
import networkRouterInterfaceDetailsSlice from "ecp-network/network-router-interface-details";
import portsListSlice from "ecp-network/ports-list-slice";
import networkPortDetailsSlice from "ecp-network/network-port-details-slice";
import loadBalancersListSlice from "ecp-network/load-balancers-list-slice";
import networkLoadbalancersListenersListSlice from "ecp-network/listeners-list-slice";
import listenerPoolsSlice from "ecp-network/loadbalancer-listener-details-slice";

// import networkSecurityGroupListSlice from "ecp-network/network-security-group-slice";
import networkSecurityGroupListSlice from "ecp-network/security-groups-list";
import networkSecurityGroupRuleList from "ecp-network/network-security-group-rule-slice";
import networkLoadbalancersPoolsListSlice from "ecp-network/pools-list-slice";
import orchestrationResourceTypeListSlice from "ecp-network/network-orchestration-resource-type-slice";
import resourceTypeDetailSlice from "ecp-network/network-orchestration-resource-type-details-slice";
import stackListSlice from "ecp-network/stack-list-slice";
import stackDetailsSlice from "ecp-network/stack-details-slice";
import stackResourceListSlice from "ecp-network/stack-resource-list-slice";
import stackEventsListSlice from "ecp-network/stack-events-list-slice";
import stackTemplateSlice from "ecp-network/stack-template-slice";
import stackResourceDetailSlice from "ecp-network/stack-resource-detail-slice";
import PreviewStackSlice from "ecp-network/preview-stack-slice";
import LaunchStackSlice from "ecp-network/launch-stack-slice";

import floatingIpsListSlice from "ecp-network/floating-ips-list-slice";
import orchestrationTemplateVersionListSlice from "ecp-network/orchestration-template-version-list-slice";
import detailTemplateVersionSlice from "ecp-network/network-template-version-detail-slice";
import shareNetworksReducer from "ecp-storage/share-network-slice";
import shareNetworkActionsSlice from "ecp-storage/share-network-actions-slice";
import sharesListSlice from "ecp-storage/shares-list-slice";
import sharesActionSlice from "ecp-storage/shares-action-slice";
import sharesDetailsSlice from "ecp-storage/shares-details.slice";
import shareSnapshotSlice from "ecp-storage/share-snapshot-list-slice";
import accordianFormVolumeListSlice from "ecp-storage/accordian-volume-list-dropdown-slice";
import glanceSlice from "ecp-store/glance-slice";
import unsavedChangesReducer from 'ecp-store/unsaved-changes-slice'
import shareSnapshotActionsSlice from "ecp-storage/share-snapshot-actions-slice";
import shareGroupSnapshotListSlice from "ecp-storage/share-group-snapshot-list";
import suspendStackSlice from "ecp-network/stack-suspend-slice";
import shareTypesSlice from "ecp-storage/share-types-slice";
import shareGroupCreateSlice from "ecp-storage/share-group-create-slice";
import shareGroupTypesSlice from "ecp-storage/share-group-types-slice";
import shareGroupDeleteSlice from "ecp-storage/share-group-delete-slice";
import shareGroupSnapshotCreateSlice from "ecp-storage/share-group-snapshot-create-slice";

import neutronSlice from "ecp-store/neutron-slice";
import portAllowedListSlice from "ecp-network/port-allowed-slice";
import createVolumeSlice from "ecp-storage/create-volume-slice";
import volumeActionsSlice from "ecp-storage/volume-action-slice";
import instanceActionSlice from "ecp-compute/instance-action-slice";

//Identity
import projectListSlice from "./slices/project-list-slice";
import apiAccessSlice from "./slices/api-access-slice";
import downloadYamlFileSlice from "./slices/download-yaml-file-slice";
import resetPasswordSlice from "./slices/reset-pwd-setting-slice";

//Identity-admin
import usersListSlice from "./slices/users-list-slice" 
import userDetailsSlice from "./slices/user-details-slice" 
import createUserSlice from "./slices/create-user-slice" 


import groupsSlice from "./slices/groups-list-slice";
//workload
import workloadListSlice from "ecp-storage/workload-list-slice";
import workLoadsDetailsSlice from "ecp-storage/workloads-details-slice";
import workLoadsRestoreSlice from "ecp-storage/workload-restore-details-slice";
import workLoadsFileSearchSlice from "ecp-storage/workloads-file-search-slice";
import iframeTokenSlice from './slices/Iframe-token-slice';
import dbInstanceSlice from "ecp-database/db-instance-slice";
import dbInstanceDetailsSlice from "ecp-database/db-instance-details-slice";
import dbBackupSlice from "ecp-database/db-backup-slice";
import backupStrategiesSlice from "ecp-database/backup-strategies-slice";
import dbConfigGroupSlice from "ecp-database/db-config-group-slice";
import dbDashboardSlice from "./slices/db-dashboard-slice";
import configGroupSlice from "ecp-database/config-group-slice";
import dataStoreSlice from "ecp-database/data-store-slice";
import dbConfigGroupDetailSlice from "ecp-database/dbConfigGroupDetailSlice";
import awxDashboardSlice from "ecp-awx/awx-dashboard-slice";
import awxInventorySlice from "ecp-awx/awx-inventory-slice";
import awxCredentialSlice from "ecp-awx/awx-credential-slice";
import awxSourceHostSlice from "ecp-awx/awx-source-host-slice";
import awxScmProjectsSlice from "ecp-awx/awx-scm-projects-slice";
import awxJobTemplatesSlice from "ecp-awx/awx-job-templates-slice";
import awxJobHistorySlice from "ecp-awx/awx-job-history-slice";
import databaseAppTabControllerSlice from "ecp-database/app-tab-controller-slice";

export const RootReducer = {
  awxDashboardReducer: awxDashboardSlice,
  awxInventoryReducer: awxInventorySlice,
  awxCredentialReducer: awxCredentialSlice,
  awxSourceHostReducer: awxSourceHostSlice,
  awxScmProjectsReducer: awxScmProjectsSlice,
  awxJobTemplatesReducer: awxJobTemplatesSlice,
  awxJobHistoryReducer: awxJobHistorySlice,
  databaseAppTabControllerReducer: databaseAppTabControllerSlice,
  dbInstanceReducer: dbInstanceSlice,
  dbInstanceDetailReducer: dbInstanceDetailsSlice,
  dbInstanceDetailsReducer: dbInstanceDetailsSlice,
  dbBackupReducer: dbBackupSlice,
  backupStrategiesReducer: backupStrategiesSlice,
  dbConfigGroupReducer: dbConfigGroupSlice,
  dbDashboardReducer: dbDashboardSlice,
  configGroupReducer: configGroupSlice,
  datastoreReducer: dataStoreSlice,
  dbConfigGroupDetail: dbConfigGroupDetailSlice,
  dbConfigGroupDetailReducer: dbConfigGroupDetailSlice,
  unsavedChangesReducer: unsavedChangesReducer,
  computeReducer: computeSlice,
  loginReducer: loginSlice,
  logoutReducer: logoutSlice,
  permissionCheckReducer:permissionCheckSlice,
  downloadRCFileReducer: downloadRCFileSlice,
  networkReducer: networkSlice,
  storageReducer: storageSlice,
  tabInfoReducer: tabInfoSlice,
  tabManagerReducer: tabManagerSlice,
  dashboardReducer: DashboardSlice,
  availabilityZonesReducer: availabilityZonesSlice,
  flavorReducer: flavorSlice,
  computeGraphSummaryReducer: computeGraphSummarySlice,
  computeAppTabControllerReducer: conputeAppTabControllerSlice,
  networkAppTabControllerReducer: networkAppTabControllerSlice,
  storageAppTabControllerReducer: storageAppTabControllerSlice,
  computeListReducer: computeListSlice,
  volumeListReducer: volumeListSlice,
  volumeDetailsReducer: volumeDetailsSlice,
  computeInterfaceReducer: computeInterfaceSlice,
  computeOverviewDetialsReducer: computeOverviewDetailSlice,
  computeActionLogReducer: computeActionLogSlice,
  computeLogReducer: computeLogSlice,
  computeConsoleReducer: computeConsoleSlice,
  keyPairListReducer: keyPairListSlice,
  volumeSnapshotReducer: volumeSnapshotSlice,
  computeServerGroupListReducer: computeServerGroupSlice,
  imageListReducer: imageListSlice,
  imageFormatReducer: imageFormatSlice,
  osNamesReducer: osNamesSlice,
  kernelNamesReducer: kernelNamesSlice,
  ramdiskNamesReducer: ramdiskNamesSlice,
  launchInstanceReducer: launchInstanceSilce,
  serverGroupDetailReducer: computeServerGroupDetailSlice,
  storagecontainerListReducer: containerListSlice,
  storageConatinerObjectReducer: ConatinerObjectSlice,
  storageObjectStoreCreateReducer: CreateObjectStoreSlice,
  storageObjectStoreDeleteFolderReducer: DeleteObjectStoreSlice,
  ObjectStoreCreateFolderReducer: objectStoreCreateFolderSlice,
  objectStoreUploadFolderReducer: objectStoreUploadFolderSlice,
  volumeGroupListReducer: volumeGroupListSlice,
  volumeGroupDetailsReducer: volumeGroupDetailsSlice,
  groupSnapshotReducer: groupSnapshotSlice,
  securityServicesReducer: securityServicesSlice,
  clusterListReducer: clusterListSlice,
  clusterTemplateListReducer: clusterTemplateListSlice,
  objectStoreCopyFolderReducer: objectStoreCopyFolderSlice,
  objectStoreDeleteFolderReducer: objectStoreDeleteFolderSlice,
  objectStoreDownloadFolderReducer: objectStoreDownloadFolderSlice,
  objectStoreEditFolderReducer: objectStoreEditFolderSlice,
  //network reducer}
  
  networkListReducer: networkListSlice,
  networkTopologySliceReducer : networkTopologySlice,
  networkOverviewDetailsReducer: overviewDetailsSlice,
  networkSubnetsReducer: subnetsListSlice,
  networkRouterListSliceReducer: networkRouterListSlice,
  networkRouterLDetailsReducer: networkRouterDetailsSlice,
  networkRouterInterfaceDetailsReducer: networkRouterInterfaceDetailsSlice,
  networkPortsReducer: portsListSlice,
  networkPortDetailsReducer: networkPortDetailsSlice,
  loadBalancersListReducer: loadBalancersListSlice,
  networkSecurityGroupReducer: networkSecurityGroupListSlice,
  networkSecurityGroupRulesReducer: networkSecurityGroupRuleList,
  networkLoadbalancersListenersListReducer:
    networkLoadbalancersListenersListSlice,
  listenerPoolsReducer: listenerPoolsSlice,
  networkLoadbalancersPoolsListReducer: networkLoadbalancersPoolsListSlice,
  orchestrationResourceTypeListReducer: orchestrationResourceTypeListSlice,
  resourceTypeDetailReducer: resourceTypeDetailSlice,
  stackListReducer: stackListSlice,
  stackDetailsReducer: stackDetailsSlice,
  stackResourceListReducer: stackResourceListSlice,
  stackEventsListReducer: stackEventsListSlice,
  stackTemplateReducer: stackTemplateSlice,
  stackResourceDetailReducer: stackResourceDetailSlice,
  PreviewStackReducer: PreviewStackSlice,
  LaunchStackReducer: LaunchStackSlice,
  floatingIpsListReducer: floatingIpsListSlice,
  networkOrchTemplateVersionReducer: orchestrationTemplateVersionListSlice,
  detailTemplateVersionReducer: detailTemplateVersionSlice,
  ShareNetworkReducer: shareNetworksReducer,
  shareNetworkActionsReducer: shareNetworkActionsSlice,
  sharesListReducer: sharesListSlice,
  sharesActionReducer: sharesActionSlice,
  sharesDetailsReducer: sharesDetailsSlice,
  shareSnapshotReducer: shareSnapshotSlice,
  accordianFormVolumeListReducer: accordianFormVolumeListSlice,
  shareSnapshotActionsReducer: shareSnapshotActionsSlice,
  shareGroupSnapshotReducer: shareGroupSnapshotListSlice,
  suspendStackReducer: suspendStackSlice,
  shareTypesReducer: shareTypesSlice,
  shareGroupCreateReducer: shareGroupCreateSlice,
  shareGroupTypesReducer: shareGroupTypesSlice,
  shareGroupDeleteReducer: shareGroupDeleteSlice,
  shareGroupSnapshotCreateReducer: shareGroupSnapshotCreateSlice,
  // store slices shared across MFEs.
  neutronSliceReducer: neutronSlice,
  glanceSliceReducer: glanceSlice,
  networkPortAllowedReducer: portAllowedListSlice,
  createVolumeReducer: createVolumeSlice,
  volumeActionsReducer: volumeActionsSlice,
  instanceActionReducer: instanceActionSlice,
  //identity
  projectListReducer: projectListSlice,
  apiAccessReducer: apiAccessSlice,
  downloadYamlFileReducer: downloadYamlFileSlice,
  resetPasswordReducer: resetPasswordSlice,
  //identity-admin
  usersListReducer: usersListSlice,
  userDetailsReducer: userDetailsSlice,
  createUserReducer: createUserSlice,

  groupsInfo: groupsSlice,
  //workload
  workloadListReducer: workloadListSlice,
  workLoadsDetailsReducer: workLoadsDetailsSlice,
  workLoadsRestoreReducer:workLoadsRestoreSlice,
  workLoadsFileSearchReducer: workLoadsFileSearchSlice,
  iframeTokenReducer: iframeTokenSlice,
};
