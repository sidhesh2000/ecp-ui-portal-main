import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { setTabItems } from "../slices/app-tab-controller-slice";
import NetworkList from "../pages/networks/list/network-list";
import OverviewDetails from "../pages/networks/details/network-overview";
import RouterList from "../pages/router/list/routerList";
import RouterDetails from "../pages/router/details/router-details";
import StackList from "../pages/stack/list/stack-list";
import StackDetails from "../pages/stack/stack-details/stack-details";
import PortDetails from "../pages/networks/ports/details/port-details";
import LoadBalancersList from "../pages/load-balancers/list/load-balancers-list";
import LoadBalancerOverviewDetails from "../pages/load-balancers/details/overview-details";
import SecurityGroups from "../pages/security-groups/security-group-list";
import SecurityGroupsViewRules from "../pages/security-groups/view-rules/view-rules";
import LoadBalancerListenerDetails from "../pages/loadBalancerListener/Details/loadBalancerListenerDetails";
import PoolDetails from "../pages/loadBalancerPools/details/PoolDetails";
import L7PolicyDetails from "../pages/L7Policy/details/L7PolicyDetails";
import ResourceTypes from "../pages/resource-type/list/resource-type";
import ResourceTypeDetails from "../pages/resource-type/details/resource-type-details";
import TemplateVersion from "../pages/template-version/list/template-version";
import TemplateVersionDetails from "../pages/template-version/details/version-detail-template";
import FloatingIpsList from "../pages/floating-ips/list/floating-IPs-list";
import StackResourceDetails from "../pages/stack/stack-details/stack-detail-resource-details";
import CreateStackComponent from "../pages/stack/create-stack/create-stack";
import PreviewStack from "../pages/stack/preview-stack/preview-stack";
import RouterListView from "../pages/network-topology/router-list-view";
import UnlinkedNetworksView from "../pages/network-topology/unlinked-networks-view";
import RouterNetworkTopologyView from "../pages/network-topology/router-network-topology-view";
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
  type RootState = ReturnType<typeof store.getState>;

  const heatPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.heatPermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'heat');
  const permissionList = heatPermissionList ? heatPermissionList : userPermissionData;

  //const stackPermission = false; //permissionList?.allowed_rules?.includes("os_compute_api:servers:index");

  //stack
  const isCreateStack = permissionList?.allowed_rules.includes("stacks:create");
  const isPreviewStack = permissionList?.allowed_rules?.includes("stacks:preview");
  const isDetailStack = permissionList?.allowed_rules.includes("stacks:detail");
  const isStackList = permissionList?.allowed_rules?.includes("stacks:index");
  const stackPermission = permissionList?.allowed_rules?.includes("stacks:template");

  const templatePermission = true  //permissionList?.allowed_rules?.includes("stacks:template");
  const templatePermissionDetail = true; //permissionList?.allowed_rules?.includes("stacks:template");

  //Resource
  const resourceListPermission = permissionList?.allowed_rules?.includes("stacks:list_resource_types");
  const resourceTypePermission = true  //permissionList?.allowed_rules.includes("stacks:list_resource_types"); 



  //permission-checklist network
  const networkPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
  const neutronPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
  const neutronPermissionList = networkPermissionList ? networkPermissionList : neutronPermissionData;

  const isNetworkList = neutronPermissionList?.allowed_rules?.includes("get_network");
  const isNetworkDetail = true;
  const isFloatingIpList = neutronPermissionList?.allowed_rules?.includes("get_floatingip");
  const isTopologyList = neutronPermissionList?.allowed_rules?.includes("get_network");
  const isRouterList = neutronPermissionList?.allowed_rules?.includes("get_router");
  const isRouterDetail = true // neutronPermissionList?.allowed_rules?.includes("get_router");
  const isSecurityGroupList = neutronPermissionList?.allowed_rules?.includes("get_security_group");
  const isSecurityGroupRule = true;
  const isTopologyDetails = true;
  const isNetworkTopologyUnlink = true;
  const isNetworkPortDetail = true;
  const isLoadBalancerList = true;
  const isLoadBalancerDetail = true;
  const isLoadBalancerListenerDetail = true;
  const isLoadBalancerPoolDetail = true;
  const isLoadBalancerPolicyDetail = true;

  useEffect(() => {
    dispatch(
      setTabItems({ url: location.pathname, item: {}, isStateChange: false })
    );
  }, [location]);

  return (
    <Routes>
      <Route path="/networks" element={isNetworkList ? <NetworkList /> : unauthorizedPage} />
      <Route path="/networks/:id" element={isNetworkDetail ? <OverviewDetails /> : unauthorizedPage} />
      <Route path="/router" element={isRouterList ? <RouterList /> : unauthorizedPage} />
      <Route path="/router/details/:id" element={isRouterDetail ? <RouterDetails /> : unauthorizedPage} />



      <Route path="/stack" element={stackPermission ? <StackList /> : unauthorizedPage} />
      <Route path="/stack/details/:id" element={isDetailStack ? <StackDetails /> : unauthorizedPage} />
      <Route path="/preview-stack" element={isPreviewStack ? <PreviewStack /> : unauthorizedPage} />
      <Route path="/stack/create-stack" element={isCreateStack ? <CreateStackComponent /> : unauthorizedPage} />

      {/* Load Balancer */}
      <Route path="/networks/ports/details/:id" element={isNetworkPortDetail ? <PortDetails /> : unauthorizedPage} />
      <Route path="/load-balancers" element={isLoadBalancerList ? <LoadBalancersList /> : unauthorizedPage} />
      <Route
        path="/load-balancers/:id"
        element={isLoadBalancerDetail ? <LoadBalancerOverviewDetails /> : unauthorizedPage}
      />

      <Route
        path="/load-balancers/:loadbalancerId/:listenerId"
        element={isLoadBalancerListenerDetail ? <LoadBalancerListenerDetails /> : unauthorizedPage}
      />
      <Route
        path="/load-balancers/:id/:loadbalancerId?/pools/:poolId"
        element={isLoadBalancerPoolDetail ? <PoolDetails /> : unauthorizedPage}
      />
      <Route
        path="/load-balancers/:loadbalancerId/L7Policies/:policyId"
        element={isLoadBalancerPolicyDetail ? <L7PolicyDetails /> : unauthorizedPage}
      />
      <Route
        path="/load-balancers/details/:id"
        element={isLoadBalancerDetail ? <LoadBalancerOverviewDetails /> : unauthorizedPage}
      />

      <Route path="/security-groups" element={isSecurityGroupList ? <SecurityGroups /> : unauthorizedPage} />
      <Route
        path="/security-groups/:id/rules/:name"
        element={isSecurityGroupRule ? <SecurityGroupsViewRules /> : unauthorizedPage}
      />

      {/* Resource type */}
      <Route path="/resource-type" element={resourceListPermission ? <ResourceTypes /> : unauthorizedPage} />
      <Route
        path="/resource-type/details/:type_name"
        element={resourceTypePermission ? <ResourceTypeDetails /> : unauthorizedPage}
      />

      {/* Template version */}
      <Route path="/template-version" element={templatePermission ? <TemplateVersion /> : unauthorizedPage} />
      <Route
        path="/template-version/details/:id"
        element={templatePermissionDetail ? <TemplateVersionDetails /> : unauthorizedPage}
      />

      {/* Floating IP */}
      <Route path="/floating-ips" element={isFloatingIpList ? <FloatingIpsList /> : unauthorizedPage} />
      <Route
        path="/stack/:stackId/resource/:resourceName"
        element={isStackList ? <StackResourceDetails /> : unauthorizedPage}
      />

      <Route path="/network-topology" element={isTopologyList ? <RouterListView /> : unauthorizedPage} />
      <Route path="/network-topology/unlinked-networks" element={isNetworkTopologyUnlink ? <UnlinkedNetworksView /> : unauthorizedPage} />
      <Route path="/network-topology/:routerId" element={isTopologyDetails ? <RouterNetworkTopologyView /> : unauthorizedPage} />

    </Routes>
  );
};

export default Router;
