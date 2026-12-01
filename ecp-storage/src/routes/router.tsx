import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import type { RootState } from "../pages/common/Types/commonTypes"; 
import { setTabItems } from "../slices/app-tab-controller-slice";
import VolumeList from "../pages/volumes/list/volume-list";
import VolumeCreate from "../pages/volumes/create/volume-create";
import VolumeDetails from "../pages/volumes/details/volume-details";
import VolumeSnapshots from "../pages/volumes/snapshots/volume-snapshots";
import VolumeSnapshotDetails from "../pages/volumes/snapshots/volume-snapshot-details/volume-snapshot-details";
import ContainerDetails from "../pages/containers/details/container-details";
import ContainerList from "../pages/containers/list/container-list";
import VolumeGroupList from "../pages/volume-groups/list/volume-group-list";
import VolumeGroupDetails from "../pages/volume-groups/details/volume-group-details";
import VolumeGroupCreate from "../pages/volume-groups/create/volume-group-create";
import GroupSnapshots from "../pages/group-snapshot/group-snapshot";
import GroupSnapshotDetails from "../pages/group-snapshot/group-snapshot-details/group-snapshot-details";
import SharesList from "../pages/shares/list/share-list";
import SharesDetailsOverviewDetails from "../pages/shares/details/shares-details";
import ManageRules from "../pages/shares/manage-rules";
import ShareSnapshotListing from "../pages/share-snapshot/list/share-snapshot";
import ShareNetworkList from "../pages/share-networks/list/ShareNetworkList";
import ShareNetworkOverview from "../pages/share-networks/details/ShareNetworkDetails";
import ShareGroupList from "../pages/share-group/list/ShareGroupList";
import ShareGroupOverview from "../pages/share-group/details/ShareGroupOverview";
import SecurityServicesList from "../pages/security-services/list/security-services-list";
import ShareGroupSnapshotListing from "../pages/share-group-snapshot/list/share-group-snapshot";
import WorkloadList from "../pages/workloads/list/workload-list";
import WorkloadsOverviewDetails from "../pages/workloads/details/overview-details";
import Details from "../pages/workloads/details/snapshot-details/details";
import SnapshotRestoreDetails from "../pages/workloads/details/snapshot-details/restore-details/snapshot-restore-details";
import CreateBackups from "../pages/backup/createbackupstepper";
import { UnauthorizedPage } from "ecp-design-system";


const Router = () => {
    const location = useLocation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const handleGoToDashboard = () => {    
        navigate("/dashboard");
    };


    const unauthorizedPage = (
      <UnauthorizedPage
        onGoToDashboard={handleGoToDashboard}
      />
    );

  const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
  const cinderPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'cinder');
  const cinderPermissionList = volumePermissionList ? volumePermissionList : cinderPermissionData;
  const isVolumeListPermission = cinderPermissionList?.allowed_rules_grouped?.volume?.includes("get_all");
  const isVolumeDetailsPermission = cinderPermissionList?.allowed_rules_grouped?.volume?.includes("get");
  const isVolumeSnapshotList = cinderPermissionList?.allowed_rules_grouped?.volume?.includes("get_all_snapshots");
  const isVolumeSnapshotDetails = cinderPermissionList?.allowed_rules_grouped?.volume?.includes("get_snapshot");
  const isGroupSnapshotList = cinderPermissionList?.allowed_rules_grouped?.group?.includes("get_all_group_snapshots");
  const isGroupSnapshotDetails = cinderPermissionList?.allowed_rules_grouped?.group?.includes("get_group_snapshot");
  const isVolumeGroupList = cinderPermissionList?.allowed_rules_grouped?.group?.includes("get_all");
  const isVolumeGroupDetails = cinderPermissionList?.allowed_rules_grouped?.group?.includes("get");

  const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
  const userPermissionData =JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='manila');
  const permissionList = manilaPermissionList ? manilaPermissionList : userPermissionData;
  const isShareNetworkList = permissionList?.allowed_rules_grouped?.share_network?.includes("show");
  const isDetailLink = permissionList?.allowed_rules_grouped?.share_network?.includes("detail");
  const isShareGroupList = permissionList?.allowed_rules_grouped?.share_group?.includes("get_all");
  const isShareGroupDetail = permissionList?.allowed_rules_grouped?.share_group?.includes("get");
  const isShareList = permissionList?.allowed_rules_grouped?.share?.includes("get_all");
  const isShareDetail = permissionList?.allowed_rules_grouped?.share?.includes("get");
  const isShareSnapshotList = permissionList?.allowed_rules_grouped?.share_snapshot?.includes("get_all_snapshots");
  const isSecurityServicesList = permissionList?.allowed_rules_grouped?.security_service?.includes("show");
  const isShareGroupListsnapshot = permissionList?.allowed_rules_grouped?.share_group_snapshot?.includes("get_all");

    useEffect(() => {
        dispatch(setTabItems({ url: location.pathname, item: {}, isStateChange: false }));
    }, [location])

    return (
        <Routes>

            <Route path="/" element={<VolumeList />} />
            <Route path="/alpha-block-storage/volumes" element={isVolumeListPermission ? <VolumeList /> : unauthorizedPage } />
            <Route path="/alpha-block-storage/volumes/create" element={<VolumeCreate />} />
            <Route path="/alpha-block-storage/volumes/details/:id" element={isVolumeDetailsPermission ? <VolumeDetails /> : unauthorizedPage} />
            <Route path="/alpha-block-storage/snapshots" element={isVolumeSnapshotList ? <VolumeSnapshots /> : unauthorizedPage} />
            <Route path="/alpha-block-storage/snapshots/snapshot-details/:id" element={isVolumeSnapshotDetails ? <VolumeSnapshotDetails /> : unauthorizedPage} />
            <Route path="/alpha-block-storage/group-snapshot" element={isGroupSnapshotList ? <GroupSnapshots /> : unauthorizedPage} />
            <Route path="/alpha-block-storage/volume-groups" element={isVolumeGroupList ? <VolumeGroupList /> : unauthorizedPage} />
            <Route path="/alpha-block-storage/volume-groups/create" element={<VolumeGroupCreate />} />
            <Route path="/alpha-block-storage/volume-groups/details/:id" element={isVolumeGroupDetails ? <VolumeGroupDetails /> : unauthorizedPage} />
            <Route path="/alpha-block-storage/group-snapshot/details/:id" element={isGroupSnapshotDetails ? <GroupSnapshotDetails /> : unauthorizedPage} />
            <Route path="/alpha-file-storage/share-network" element={isShareNetworkList ? <ShareNetworkList /> : unauthorizedPage} />
            <Route path="/alpha-file-storage/share-network/:id" element={isDetailLink ? <ShareNetworkOverview /> : unauthorizedPage} />
            <Route path="/alpha-file-storage/share-group" element={isShareGroupList ? <ShareGroupList />  : unauthorizedPage} />
            <Route path="/alpha-file-storage/share-group/:id" element={isShareGroupDetail ? <ShareGroupOverview />  : unauthorizedPage} />
            <Route path="/alpha-object-store/Buckets" element={<ContainerList />} />
            <Route path="/alpha-object-store/Buckets/:containerName/*" element={<ContainerDetails />} />
            <Route path="/alpha-file-storage/shares" element={isShareList ? <SharesList /> : unauthorizedPage} />
            <Route path="/alpha-file-storage/backups" element={<CreateBackups />} />
            <Route path="/alpha-file-storage/shares/details/:id" element={isShareDetail ? <SharesDetailsOverviewDetails /> : unauthorizedPage} />
            <Route path="/alpha-file-storage/shares/manage-rules/:id" element={<ManageRules />} />


            <Route path="/alpha-file-storage/share-snapshot" element={isShareSnapshotList ? <ShareSnapshotListing /> : unauthorizedPage} />
            <Route path="/alpha-file-storage/security-services" element={isSecurityServicesList ? <SecurityServicesList /> : unauthorizedPage} />
            <Route path="/alpha-file-storage/share-snapshot" element={isShareSnapshotList ? <ShareSnapshotListing />  : unauthorizedPage} />
            <Route path="/alpha-file-storage/share-group-snapshot" element={isShareGroupListsnapshot ? <ShareGroupSnapshotListing /> : unauthorizedPage} />
            <Route path="/workloads" element={<WorkloadList />} />
            <Route path="/workloads/details/:id" element={<WorkloadsOverviewDetails />} />
            <Route path="/workloads/snapshot/details" element={<Details />} />
            <Route path="/workloads/snapshots/details/:snapshotid" element={<SnapshotRestoreDetails/>} />
        </Routes>
    );
}

export default Router;