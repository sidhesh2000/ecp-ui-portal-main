import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { setTabItems } from "../slices/app-tab-controller-slice";
import ComputeDetails from "../pages/instances/details/instance-details";
import ComputeCreate from "../pages/instances/create/instance-create";
import ComputeList from "../pages/instances/list/instance-list";
import KeypairListing from "../pages/keypair/key-pair-lists/key-pair-listing";
import OverviewDetails from "../pages/instances/overview-detail/overview-details";
import FullLog from "../pages/instances/log/viewfulllog";
import ViewFullConsole from "../pages/instances/console/viewfullconsole";
import ServerGroups from "../pages/servergroups/server-groups";
import ImageListing from "../pages/images/list/image-listing";
import ImageDetails from "../pages/images/details/image-details";
import ServerGroupDetails from "../pages/servergroups/serverGroupDetails/server-group-details";
import ClusterList from "../pages/clusters/list/cluster-list";
import ClusterDetails from "../pages/clusters/details/cluster-details";
import ComputeClusterTemplateDetails from "../pages/clusterTemplates/details/cluster-template-details";
import ClusterTemplateList from "../pages/clusterTemplates/list/cluster-template-list";
import CreateCluster from "../pages/clusters/create-cluster/create-cluster";
import CreateClusterTemplate from "../pages/clusterTemplates/create-cluster-template/create-cluster-template";
import CreateImage from "../pages/images/list/create-image/create-image";
import LaunchInstance from "../pages/instances/launch-instance/launch-instance";
import type { RootState } from "../pages/images/type/types";
import NotFound from "../common/not-found-page/not-found-page";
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

    //permission-checklist
    //launch instance
    const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
    const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
    const permissionList = computePermissionList ? computePermissionList : userPermissionData;

    const isLaunchInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:create");
    const instancePermission = permissionList?.allowed_rules?.includes("os_compute_api:servers:index");
    const isInstanceDetails = permissionList?.allowed_rules?.includes("os_compute_api:servers:detail");
    const isConsoleTab = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-console-output");

    //key-pair
    const isKeyPairList = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-keypairs:index");

    //server-group
    const serverGroupPermission = permissionList?.allowed_rules?.includes("os_compute_api:os-server-groups:index");
    const isServerGrpDetails=permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-server-groups:show");
    
    //cluster
    const clusterPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.magnumPermissionList);
    const magnumPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'magnum');
    const cluserPermissionList = clusterPermissionList ? clusterPermissionList : magnumPermissionData;

    const isClusterList = cluserPermissionList?.allowed_rules_grouped?.cluster?.includes("get_all");
    const isDetail = cluserPermissionList?.allowed_rules_grouped?.cluster?.includes("get");
    const isCreateCluster = cluserPermissionList?.allowed_rules_grouped?.cluster?.includes("create");
    const isClusterTemplateList = cluserPermissionList?.allowed_rules_grouped?.clustertemplate?.includes("get_all")
    const isClusterTemplateDetails = cluserPermissionList?.allowed_rules_grouped?.clustertemplate?.includes("detail");
    const isCreateClusterTemplate= cluserPermissionList?.allowed_rules_grouped?.clustertemplate?.includes("create");
    const isUpdateClusterTemplate=cluserPermissionList?.allowed_rules_grouped?.clustertemplate?.includes("update");

    
    //create-image
    const imagePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.glancePermissionList);
    const userGlancePermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'glance');
    const glancePermissionList = imagePermissionList ? imagePermissionList : userGlancePermissionData;

    const isImgList= glancePermissionList?.allowed_rules?.includes("get_images");
    const isImgDetails=glancePermissionList?.allowed_rules?.includes("get_image");
    const isCreateImg = glancePermissionList?.allowed_rules?.includes("add_image");
    const isEditImg = glancePermissionList?.allowed_rules?.includes("modify_image");


    useEffect(() => {
        dispatch(setTabItems({ url: location.pathname, item: {}, isStateChange: false }));
    }, [location])

    return (
        <Routes>
            <Route path="/instance" element={instancePermission ? <ComputeList /> : unauthorizedPage} />
            {isLaunchInstance && <Route path="/instance/launch" element={<LaunchInstance />} />}
            <Route path="/create" element={<ComputeCreate />} />
            <Route path="/details/:id" element={<ComputeDetails />} />
            <Route path="/images" element={ isImgList ? <ImageListing /> : unauthorizedPage } />
            {isCreateImg && <Route path="/images/create" element={<CreateImage />} />}
            {isEditImg && <Route path="/images/edit/:imgId" element={<CreateImage />} />}
            <Route path="/images/details/:id" element={isImgDetails ? <ImageDetails /> : unauthorizedPage} />
            <Route path="/key-pair" element={isKeyPairList ? <KeypairListing /> : unauthorizedPage} />
            <Route path="/key-pair/:type" element={<KeypairListing />} />
            <Route path="/server-group" element={serverGroupPermission ? <ServerGroups /> : unauthorizedPage} />
            <Route path="/instance/overview/:id" element={isInstanceDetails ? <OverviewDetails /> : unauthorizedPage} />
            <Route path="/full-log/:id" element={isConsoleTab ? <FullLog /> : unauthorizedPage} />
            <Route path="/full-console/:id" element={isConsoleTab ? <ViewFullConsole /> : unauthorizedPage} />
            <Route path="/server-group/server-group-details/:id" element={isServerGrpDetails ? <ServerGroupDetails /> : unauthorizedPage} />
            <Route path="/clusters" element={isClusterList ? <ClusterList /> : unauthorizedPage} />
            <Route path="/clusters/create" element={isCreateCluster ? <CreateCluster /> : unauthorizedPage} />
            <Route path="/clusters/details/:id" element={isDetail ? <ClusterDetails /> : unauthorizedPage} />
            <Route path="/cluster-templates" element={isClusterTemplateList ? <ClusterTemplateList /> : unauthorizedPage} /> 
            <Route path="/cluster-templates/create" element={isCreateClusterTemplate ? <CreateClusterTemplate /> : unauthorizedPage} />
            <Route path="/cluster-templates/edit/:id" element={isUpdateClusterTemplate ? <CreateClusterTemplate /> : unauthorizedPage} />
            <Route path="/cluster-templates/details/:id" element={isClusterTemplateDetails ? <ComputeClusterTemplateDetails /> : unauthorizedPage} />
            <Route path="/*" element={<NotFound />} />


        </Routes>
    );
}

export default Router;