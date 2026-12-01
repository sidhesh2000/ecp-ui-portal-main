import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ECPDialog, ECPTypography, ECPMuiIcon, ECPGrid, ECPDynamicTabs, ECPDynamicTab, ECPTooltip, ECPSwitch, ECPAlert, ECPButton } from "ecp-design-system";
import "./header-menu-template.scss";
// Compute submenu icons
import InstanceIcon from "../../../public/headerIcon/instance.svg";
import ComputeImageIcon from "../../../public/headerIcon/compute-image.svg";
import KeyPairIcon from "../../../public/headerIcon/key-pair.svg";
import ServerGroupIcon from "../../../public/headerIcon/server-group.svg";
import VolumeIcon from "../../../public/headerIcon/volume.svg";
import SnapshotIcon from "../../../public/headerIcon/snapshot.svg";
import GroupsIcon from "../../../public/headerIcon/groups.svg";
import GroupSnapshotIcon from "../../../public/headerIcon/group-snapshot.svg";
import BucketsIcon from "../../../public/headerIcon/buckets.svg";
import ShareIcon from "../../../public/headerIcon/share.svg";
import ShareSnapshotIcon from "../../../public/headerIcon/share-snapshot.svg";
import ShareNetworkIcon from "../../../public/headerIcon/share-network.svg";
import SecurityServiceIcon from "../../../public/headerIcon/security-service.svg";
import ShareGroupIcon from "../../../public/headerIcon/share-group.svg";
import ShareGroupSnapshotIcon from "../../../public/headerIcon/share-group-snapshot.svg";
// Infrastructure submenu icons
import ClusterIcon from "../../../public/headerIcon/cluster.svg";
import ClusterTemplateIcon from "../../../public/headerIcon/cluster-template.svg";
// Network submenu icons
import NetworksIcon from "../../../public/headerIcon/networks.svg";
import NetworkTopology from "../../../public/headerIcon/network-topology.svg";
import RouterIcon from "../../../public/headerIcon/router.svg";
import SecurityGroupIcon from "../../../public/headerIcon/security-group.svg";
import LoadBalanceIcon from "../../../public/headerIcon/load-balance.svg";
import FloatingIpsIcon from "../../../public/headerIcon/floating-ips.svg";
// Orchestration submenu icons
import StackIcon from "../../../public/headerIcon/stack.svg";
import ResourceTypeIcon from "../../../public/headerIcon/resource-type.svg";
import TemplateVersionIcon from "../../../public/headerIcon/template-version.svg";
// Identity & Access submenu icons
import ProjectIcon from "../../../public/headerIcon/project.svg";
import ApiAccessIcon from "../../../public/headerIcon/api-access.svg";

import hypervisorIcon from "../../../public/headerIcon/hypervisor.svg";
import HostAggrigates from '../../../public/headerIcon/host-aggregates.svg';
import FlavorsIcon from '../../../public/headerIcon/admin-flavor.svg';
import AdminInstanceIcon from '../../../public/headerIcon/admin-instance.svg';
import AdminImageIcon from '../../../public/headerIcon/admin-Image.svg';
import AdminVolumeIcon from '../../../public/headerIcon/admin-Volume.svg';
import AdminVolumeSnapshotIcon from '../../../public/headerIcon/admin-Volume-Snapshot.svg';
import AdminVolumeGroupSnapshotIcon from '../../../public/headerIcon/admin-Volume-Group-Snapshot.svg';
import AdminGroupsIcon from '../../../public/headerIcon/admin-Groups.svg';
import AdminShareIcon from '../../../public/headerIcon/admin-share.svg';
import AdminShareGroupIcon from '../../../public/headerIcon/admin-share-group.svg';
import AdminShareGroupSnapShotIcon from '../../../public/headerIcon/admin-share-group-snapshot.svg';
import AdminShareNetworkIcon from '../../../public/headerIcon/admin-share-network.svg';
import AdminShareSnapshotIcon from '../../../public/headerIcon/admin-share-snapshot.svg';
import AdminSecurityservicesIcon from '../../../public/headerIcon/admin-security-services.svg';
import AdminVolumeTypeIcon from '../../../public/headerIcon/admin-volume-type.svg';
import AdminVolumeGroupTypesIcon from '../../../public/headerIcon/admin-volume-group-types.svg';
import AdminShareInfrastructureIcon from '../../../public/headerIcon/admin-share-infrastructure.svg';
import AdminShareGroupTypesIcon from '../../../public/headerIcon/admin-share-groups-types.svg';
import AdminShareTypesIcon from '../../../public/headerIcon/admin-share-types.svg';
import QuotaIcon from '../../../public/headerIcon/Quotas.svg';
import AdminUserMessageIcon from '../../../public/headerIcon/admin-user-messages.svg'
import UserMessagesIcon from '../../../public/headerIcon/User Messages - Member.svg'
import AdminSystemInformationIcon from '../../../public/headerIcon/admin-system-informations.svg';
import DefaultIcon from '../../../public/headerIcon/admin-defaults.svg';
import AdminMetaDataDefinitions from '../../../public/headerIcon/admin-metadata-definations.svg'

import AdminDomainIcon from '../../../public/headerIcon/admin-domain.svg';
import AdminProjectsIcon from '../../../public/headerIcon/admin-project.svg';
import AdminUsersIcon from '../../../public/headerIcon/admin-users.svg'
import AdminIGroupsIcon from '../../../public/headerIcon/admin-Igroups.svg'
import AdminApplicationCredsIcon from '../../../public/headerIcon/admin-application-credentials.svg';
import AdminRolesIcon from '../../../public/headerIcon/admin-roles.svg'
import WorkLoadsIcon from '../../../public/headerIcon/Workloads.svg'
import AlphaIcon from '../../../public/headerIcon/Alpha.svg'
import SegmentsIcon from '../../../public/headerIcon/Segements.svg'
import HostIcon from '../../../public/headerIcon/Host.svg'
import VMovesIcon from '../../../public/headerIcon/V-moves.svg'
import NotificationIcon from '../../../public/headerIcon/Notifications.svg'

import AdvancedNetworking from '../../../public/headerIcon/Advance Networking.svg'
export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  description?: string;
  url: string;
  isAdmin?: boolean; // true = admin section, false/undefined = normal section
  newTab?: boolean; // true = open in new browser tab
}

export interface SubTab {
  id: string;
  label: string;
  items: MenuItem[];
}

export interface MainTab {
  id: string;
  label: string;
  icon: string;
  hasSubTabs: boolean;
  url?: string;
  newTab?: boolean;
  subTabs?: SubTab[];
  items?: MenuItem[];
}

interface AdminMenuProps {
  open: boolean;
  onClose: () => void;
}

export const mainTabs: MainTab[] = [
  {
    id: 'favourites',
    label: 'Favourites',
    icon: 'Star',
    hasSubTabs: false,
    items: [], // Will be populated with favorited items
  },
  {
    id: 'compute',
    label: 'Compute',
    icon: 'Computer',
    hasSubTabs: false,
    items: [
      { id: 'instances', label: 'Instances', icon: 'Dns', url: '/compute/instance', isAdmin: false, description: 'Virtual machine providing compute resources.' },
      { id: 'images', label: 'Images', icon: 'Image', url: '/compute/images', isAdmin: false, description: 'OS template to launch instances.' },
      { id: 'keypairs', label: 'Key Pairs', icon: 'VpnKey', url: '/compute/key-pair', isAdmin: false, description: 'Cryptographic keys for secure access.' },
      { id: 'servergroups', label: 'Server Groups', icon: 'GroupWork', url: '/compute/server-group', isAdmin: false, description: 'Placement policy grouping for instances.' },
      { id: 'hypervisors', label: 'Hypervisors', icon: 'hypervisors', url: '', isAdmin: true, description: 'Manage physical compute hosts.' },
      { id: 'hostaggregates', label: 'Host Aggregates', icon: 'HostAggrigates', url: '', isAdmin: true, description: 'Logical grouping of compute hosts.' },
      { id: 'admininstances', label: 'Instances', icon: 'AdminInstanceIcon', url: '', isAdmin: true, description: 'Admin view of all instances.' },
      { id: 'adminflavors', label: 'Flavors', icon: 'FlavorsIcon', url: '', isAdmin: true, description: 'Define VM resource configurations.' },
      { id: 'adminimages', label: 'Images', icon: 'AlphaIcon', url: '', isAdmin: true, description: 'Admin view of all images.' },
    ],
  },
  {
    id: 'storage',
    label: 'Storage',
    icon: 'Storage',
    hasSubTabs: true,
    subTabs: [
      {
        id: 'alphablockstorage',
        label: 'Alpha Block Storage',
        items: [
          { id: 'volumes', label: 'Volumes', icon: 'Storage', url: '/storage/alpha-block-storage/volumes', isAdmin: false, description: 'Block storage for persistent VM data.' },
          { id: 'snapshots', label: 'Snapshot', icon: 'CameraAlt', url: '/storage/alpha-block-storage/snapshots', isAdmin: false, description: 'Point-in-time copy of a block volume.' },
          { id: 'groups', label: 'Groups', icon: 'Folder', url: '/storage/alpha-block-storage/volume-groups', isAdmin: false, description: 'Logical grouping of multiple volumes.' },
          { id: 'groupsnapshots', label: 'Group Snapshots', icon: 'PhotoLibrary', url: '/storage/alpha-block-storage/group-snapshot', isAdmin: false, description: 'Atomic snapshot across grouped volumes.' },
          { id: 'adminvolumes', label: 'Volumes', icon: 'Storage', url: '', isAdmin: true, description: 'Admin view of all volumes.' },
          { id: 'adminsnapshots', label: 'Snapshot', icon: 'CameraAlt', url: '', isAdmin: true, description: 'Admin view of all snapshots.' },
          { id: 'volumetypes', label: 'Volume Types', icon: 'Category', url: '', isAdmin: true, description: 'Define storage backend and features.' },
          { id: 'admingroups', label: 'Groups', icon: 'Folder', url: '', isAdmin: true, description: 'Admin view of volume groups.' },
          { id: 'admingroupsnapshots', label: 'Group Snapshots', icon: 'Category', url: '', isAdmin: true, description: 'Admin view of group snapshots.' },
          { id: 'grouptypes', label: 'Group Types', icon: 'Folder', url: '', isAdmin: true, description: 'Define volume group policies.' },
        ],
      },
      {
        id: 'alphaobjectstore',
        label: 'Alpha Object Store',
        items: [
          { id: 'buckets', label: 'Buckets', icon: 'GroupWork', url: '/storage/Alpha-object-store/Buckets', isAdmin: false, description: 'Object storage bucket for file data.' },
        ],
      },
      {
        id: 'alphafilestorage',
        label: 'Alpha File Storage',
        items: [
          { id: 'shares', label: 'Shares', icon: 'FolderShared', url: '/storage/alpha-file-storage/shares', isAdmin: false, description: 'Network file system for multi-client access.' },
          { id: 'sharesnapshots', label: 'Share Snapshots', icon: 'CameraAlt', url: '/storage/alpha-file-storage/share-snapshot', isAdmin: false, description: 'Read-only backup of shared file system.' },
          { id: 'sharenetworks', label: 'Share Networks', icon: 'DeviceHub', url: '/storage/alpha-file-storage/share-network', isAdmin: false, description: 'Network configuration for shares.' },
          { id: 'securityservices', label: 'Security Services', icon: 'Security', url: '/storage/alpha-file-storage/security-services', isAdmin: false, description: 'Authentication and access services.' },
          { id: 'sharegroups', label: 'Share Groups', icon: 'Folder', url: '/storage/alpha-file-storage/share-group', isAdmin: false, description: 'Grouped file share management.' },
          { id: 'sharegroupsnapshots', label: 'Share Group Snapshots', icon: 'PhotoLibrary', url: '/storage/alpha-file-storage/share-group-snapshot', isAdmin: false, description: 'Snapshot of share groups.' },
          { id: 'usermessages', label: 'User Messages', icon: 'usermessages', url: '', isAdmin: false, description: 'User notifications and messages.' },
          { id: 'adminshares', label: 'Shares', icon: 'FolderShared', url: '', isAdmin: true, description: 'Admin view of all shares.' },
          { id: 'adminsharesnapshots', label: 'Share Snapshots', icon: 'CameraAlt', url: '', isAdmin: true, description: 'Admin view of share snapshots.' },
          { id: 'sharetypes', label: 'Share Types', icon: 'Category', url: '', isAdmin: true, description: 'Define share backend and features.' },
          { id: 'adminsharenetworks', label: 'Share Networks', icon: 'DeviceHub', url: '', isAdmin: true, description: 'Admin view of share networks.' },
          { id: 'adminsecurityservices', label: 'Security Services', icon: 'Security', url: '', isAdmin: true, description: 'Admin view of security services.' },
          { id: 'shareinfrastructure', label: 'Share Infrastructure', icon: 'Security', url: '', isAdmin: true, description: 'Share infrastructure for instances and servers.' },
          { id: 'adminsharegroups', label: 'Share Groups', icon: 'Category', url: '', isAdmin: true, description: 'Admin view of share groups.' },
          { id: 'adminsharegroupsnapshots', label: 'Share Group Snapshots', icon: 'PhotoLibrary', url: '', isAdmin: true, description: 'Admin view of share group snapshots.' },
          { id: 'sharegrouptypes', label: 'Share Group Types', icon: 'Category', url: '', isAdmin: true, description: 'Define shared volume group policies.' },
          { id: 'adminusermessages', label: 'User Messages', icon: 'PhotoLibrary', url: '', isAdmin: true, description: 'Admin view of user messages.' },
        ],
      },
    ],
  },
  {
    id: 'containerinfra',
    label: 'Container Infra',
    icon: 'AccountTree',
    hasSubTabs: false,
    items: [
      { id: 'clusters', label: 'Clusters', icon: 'GroupWork', url: '/infra/clusters', isAdmin: false, description: 'Virtual machine providing compute resources.' },
      { id: 'clustertemplates', label: 'Cluster Templates', icon: 'Description', url: '/infra/cluster-templates', isAdmin: false, description: 'OS template to launch instances.' },
      { id: 'quotas', label: 'Quotas', icon: 'Category', url: '', isAdmin: true, description: 'Manage resource quotas.' },
    ],
  },
  {
    id: 'network',
    label: 'Network',
    icon: 'Cloud',
    hasSubTabs: false,
    items: [
      { id: 'networktopology', label: 'Network Topology', icon: 'AccountTree', url: '/network/network-topology', isAdmin: false, description: 'Visualize tenant network architecture.' },
      { id: 'network', label: 'Network', icon: 'CloudQueue', url: '/network/networks', isAdmin: false, description: 'Create and manage virtual networks.' },
      { id: 'routers', label: 'Routers', icon: 'Router', url: '/network/router', isAdmin: false, description: 'Enable inter-network and external routing.' },
      { id: 'securitygroups', label: 'Security Groups', icon: 'Security', url: '/network/security-groups', isAdmin: false, description: 'Apply instance-level firewall policies.' },
      { id: 'loadbalancers', label: 'Load Balancers', icon: 'Balance', url: '/network/load-balancers', isAdmin: false, description: 'Distribute traffic for high availability.' },
      { id: 'floatingips', label: 'Floating IPs', icon: 'Public', url: '/network/floating-ips', isAdmin: false, description: 'Map public IPs to private instances.' },
      { id: 'Qos', label: 'Network QoS', icon: 'AlphaIcon', url: '', isAdmin: false, description: 'Quality of service policies for networks.' },
      { id: 'advancenetworking', label: 'Advance Networking', icon: 'AdvancedNetworking', url: 'https://network.us-central-1.tcsecp.com/', newTab: true, isAdmin: false, description: 'Advanced networking functions.' },
    ],
  },
  {
    id: 'orchestration',
    label: 'Orchestration',
    icon: 'AccountTree',
    hasSubTabs: false,
    items: [
      { id: 'stacks', label: 'Stacks', icon: 'Layers', url: '/orchestration/stack', isAdmin: false, description: 'Manage resources with orchestration templates.' },
      { id: 'resourcetypes', label: 'Resource Types', icon: 'Layers', url: '/orchestration/resource-type', isAdmin: false, description: 'Define components used in orchestration stacks.' },
      { id: 'templateversions', label: 'Template Versions', icon: 'Layers', url: '/orchestration/template-version', isAdmin: false, description: 'Maintain version history of orchestration templates.' },
    ],
  },
  {
    id: 'backups',
    label: 'Backups',
    icon: 'Backup',
    hasSubTabs: false,
    items: [
      { id: 'workloads', label: 'Workloads', icon: 'workloads', url: '', isAdmin: false, description: 'Manage backup workloads and schedules.' },
      { id: 'triliovault', label: 'Trilio Vault', icon: 'Work', url: '', isAdmin: true, description: 'TrilioVault backup management.' },
      { id: 'backupTargets', label: 'Backup Targets', icon: 'Work', url: '', isAdmin: true, description: 'Configure backup target destinations.' },
    ],
  },
  {
    id: 'system',
    label: 'System',
    icon: 'Settings',
    hasSubTabs: false,
    items: [
      { id: 'defaults', label: 'Defaults', icon: 'Info', url: '', isAdmin: true, description: 'System default configurations.' },
      { id: 'systeminformations', label: 'System Informations', icon: 'Info', url: '', isAdmin: true, description: 'System information for instances.' },
    ],
  },
  {
    id: 'identity',
    label: 'Identity & Access',
    icon: 'People',
    hasSubTabs: false,
    items: [
      { id: 'project', label: 'Project', icon: 'Folder', url: '/identity/projects', isAdmin: false, description: 'Project listing within the same tenant.' },
      { id: 'apiaccess', label: 'API Access', icon: 'Folder', url: '/identity/api-access', isAdmin: false, description: 'View and download service API endpoints.' },
      { id: 'domain', label: 'Domain', icon: 'Folder', url: '', isAdmin: true, description: 'Manage identity domains.' },
      { id: 'projects', label: 'Projects', icon: 'Folder', url: '', isAdmin: true, description: 'Admin view of all projects.' },
      { id: 'users', label: 'Users', icon: 'Folder', url: '/identity/users', isAdmin: true, description: 'Manage user accounts.' },
      { id: 'identitygroups', label: 'Groups', icon: 'Notifications', url: '', isAdmin: true, description: 'Manage user groups.' },
      { id: 'roles', label: 'Roles', icon: 'Folder', url: '', isAdmin: true, description: 'Manage user roles and permissions.' },
      { id: 'applicationcredentials', label: 'Application Credentials', icon: 'Folder', url: '', isAdmin: true, description: 'Manage application credentials.' },
    ],
  },
  {
    id: 'instanceha',
    label: 'Instance-HA',
    icon: 'People',
    hasSubTabs: false,
    items: [
      { id: 'segments', label: 'Segments', icon: 'segments', url: '', isAdmin: true, description: 'Manage HA segments.' },
      { id: 'host', label: 'Hosts', icon: 'host', url: '', isAdmin: true, description: 'Manage HA hosts.' },
      { id: 'notification', label: 'Notification', icon: 'notification', url: '', isAdmin: true, description: 'HA notifications and alerts.' },
      { id: 'vmoves', label: 'V-Moves', icon: 'vmoves', url: '', isAdmin: true, description: 'Virtual machine migrations.' },
    ],
  },
  {
    id: 'metering',
    label: 'Metering',
    icon: 'People',
    hasSubTabs: false,
    url: 'https://showback.us-central-1.tcsecp.com/',
    newTab: true,
  }
];

const HeaderMenu: React.FC<AdminMenuProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const menuContentRef = useRef<HTMLDivElement>(null);
  const [selectedMainTab, setSelectedMainTab] = useState<number>(0);
  const [selectedSubTab, setSelectedSubTab] = useState<number>(0);
  const [memberFavourites, setMemberFavourites] = useState<string[]>([]);
  const [adminFavourites, setAdminFavourites] = useState<string[]>([]);
  const [favouriteAlert, setFavouriteAlert] = useState<string>('');
  const [selectAll, setSelectAll] = useState<boolean>(false);
  const isShowAdmin = (() => {
    try {
      const data = localStorage.getItem('userAuthData');
      return data ? JSON.parse(data)?.isAdmin === true : false;
    } catch {
      return false;
    }
  })();

  // Close menu when clicking outside the menu content
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const isMenuIconClick = target.closest('[aria-label="Open navigation menu"]');
      if (isMenuIconClick) return;
      if (menuContentRef.current && !menuContentRef.current.contains(target)) {
        onClose();
      }
    };

    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, onClose]);

  // Load favourites from localStorage on mount
  useEffect(() => {
    try {
      const storedMember = localStorage.getItem('adminMenuFavourites_member');
      const storedAdmin = localStorage.getItem('adminMenuFavourites_admin');
      if (storedMember) setMemberFavourites(JSON.parse(storedMember));
      if (storedAdmin) setAdminFavourites(JSON.parse(storedAdmin));
    } catch (e) {
      console.error('Failed to parse favourites from localStorage', e);
    }
  }, []);

  // Save favourites to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('adminMenuFavourites_member', JSON.stringify(memberFavourites));
  }, [memberFavourites]);

  useEffect(() => {
    localStorage.setItem('adminMenuFavourites_admin', JSON.stringify(adminFavourites));
  }, [adminFavourites]);

  // Filter system tab based on admin access
  const visibleMainTabs = isShowAdmin ? mainTabs : mainTabs.filter(tab => tab.id !== 'system' && tab.id !== 'instanceha' && tab.id !== 'metering');

  // Get current tab data
  const currentMainTab = visibleMainTabs[selectedMainTab];
  const currentSubTab = currentMainTab?.hasSubTabs && currentMainTab.subTabs
    ? currentMainTab.subTabs[selectedSubTab]
    : null;

  // Get items to display
  let displayItems = currentSubTab?.items || currentMainTab?.items || [];

  // If on Favourites tab, collect all favourite items from all tabs
  if (selectedMainTab === 0) {
    const favouriteItems: MenuItem[] = [];
    visibleMainTabs.forEach((tab) => {
      if (tab.hasSubTabs && tab.subTabs) {
        tab.subTabs.forEach((subTab) => {
          subTab.items.forEach((item) => {
            if ((item.isAdmin ? adminFavourites : memberFavourites).includes(item.id)) {
              favouriteItems.push(item);
            }
          });
        });
      } else if (tab.items) {
        tab.items.forEach((item) => {
          if ((item.isAdmin ? adminFavourites : memberFavourites).includes(item.id)) {
            favouriteItems.push(item);
          }
        });
      }
    });
    displayItems = favouriteItems;
  }

  // Handle main tab click
  const handleMainTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    const tab = visibleMainTabs[newValue];
    if (tab?.url) {
      if (tab.newTab) {
        window.open(tab.url, '_blank', 'noopener,noreferrer');
      } else {
        navigate(tab.url);
        onClose();
      }
      return;
    }
    setSelectedMainTab(newValue);
    setSelectedSubTab(0); // Reset sub tab when main tab changes
  };

  // Handle sub tab click
  const handleSubTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSelectedSubTab(newValue);
  };

  // Handle card click
  const handleCardClick = (url: string, newTab?: boolean) => {
    if (!url) return;
    if (newTab) {
      window.open(url, '_blank', 'noopener,noreferrer');
      onClose();
      return;
    }
    navigate(url);
    onClose();
  };

  // Toggle favourite
  const handleToggleFavourite = (e: React.MouseEvent, itemId: string, isAdmin?: boolean) => {
    e.stopPropagation(); // Prevent card click
    const current = isAdmin ? adminFavourites : memberFavourites;
    const setter = isAdmin ? setAdminFavourites : setMemberFavourites;
    const label = isAdmin ? 'admin' : 'member';
    if (current.includes(itemId)) {
      setter(current.filter((id) => id !== itemId));
      setFavouriteAlert('');
    } else if (current.length >= 10) {
      setFavouriteAlert(`You’ve Reached the limit of 10 ${label} Favourites.`);
    } else {
      setter([...current, itemId]);
      setFavouriteAlert('');
    }
  };

  // Map item IDs to SVG icons for submenu items
  const getSvgIconForItem = (itemId: string) => {
    const iconMap: { [key: string]: string } = {
      // Compute submenu icons
      'instances': InstanceIcon,
      'images': ComputeImageIcon,
      'keypairs': KeyPairIcon,
      'servergroups': ServerGroupIcon,
      'hypervisors': hypervisorIcon,
      'hostaggregates': HostAggrigates,
      'admininstances': AdminInstanceIcon,
      'adminflavors': FlavorsIcon,
      'adminimages': AdminImageIcon,
      // Storage - Block Storage icons
      'volumes': VolumeIcon,
      'snapshots': SnapshotIcon,
      'groups': GroupsIcon,
      'groupsnapshot': GroupSnapshotIcon,
      'groupsnapshots': GroupSnapshotIcon,
      'volumetypes': AdminVolumeTypeIcon,
      'grouptypes': AdminVolumeGroupTypesIcon,
      // Storage - Block Storage Admin icons
      'adminvolumes': AdminVolumeIcon,
      'adminsnapshots': AdminVolumeSnapshotIcon,
      'admingroups': AdminGroupsIcon,
      'admingroupsnapshots': AdminVolumeGroupSnapshotIcon,
      // Storage - Object Store icons
      'buckets': BucketsIcon,
      // Storage - File Storage icons
      'shares': ShareIcon,
      'sharesnapshots': ShareSnapshotIcon,
      'sharenetworks': ShareNetworkIcon,
      'securityservices': SecurityServiceIcon,
      'sharegroups': ShareGroupIcon,
      'sharegroupsnapshots': ShareGroupSnapshotIcon,
      'sharetypes': AdminShareTypesIcon,
      'shareinfrastructure': AdminShareInfrastructureIcon,
      'sharegrouptypes': AdminShareGroupTypesIcon,
      'usermessages': UserMessagesIcon,
      // Storage - File Storage Admin icons
      'adminshares': AdminShareIcon,
      'adminsharesnapshots': AdminShareSnapshotIcon,
      'adminsharenetworks': AdminShareNetworkIcon,
      'adminsecurityservices': AdminSecurityservicesIcon,
      'adminsharegroups': AdminShareGroupIcon,
      'adminsharegroupsnapshots': AdminShareGroupSnapShotIcon,
      'adminusermessages': AdminUserMessageIcon,
      // Infrastructure icons
      'clusters': ClusterIcon,
      'clustertemplates': ClusterTemplateIcon,
      'quotas': QuotaIcon,
      // Network icons
      'networktopology': NetworkTopology,
      'network': NetworksIcon,
      'routers': RouterIcon,
      'securitygroups': SecurityGroupIcon,
      'loadbalancers': LoadBalanceIcon,
      'floatingips': FloatingIpsIcon,
      'Qos': AlphaIcon,
      'advancenetworking': AdvancedNetworking,
      // Orchestration icons
      'stacks': StackIcon,
      'resourcetypes': ResourceTypeIcon,
      'templateversions': TemplateVersionIcon,
      // Backups icons
      'workloads': WorkLoadsIcon,
      'triliovault': AlphaIcon,
      'backupTargets': AlphaIcon,
      // System icons
      'defaults': DefaultIcon,
      'metadatadefinitions': AdminMetaDataDefinitions,
      'systeminformations': AdminSystemInformationIcon,
      // Identity & Access icons
      'project': ProjectIcon,
      'apiaccess': ApiAccessIcon,
      'domain': AdminDomainIcon,
      'projects': AdminProjectsIcon,
      'users': AdminUsersIcon,
      'identitygroups': AdminIGroupsIcon,
      'roles': AdminRolesIcon,
      'applicationcredentials': AdminApplicationCredsIcon,
      // Instance-HA icons
      'segments': SegmentsIcon,
      'host': HostIcon,
      'notification': NotificationIcon,
      'vmoves': VMovesIcon,
      'AlphaIcon': AlphaIcon,
    };

    return iconMap[itemId];
  };

  // Render menu item cards
  const renderCards = () => {
    // Separate items into normal and admin
    const normalItems = displayItems.filter(item => !item.isAdmin);
    const adminItems = displayItems.filter(item => item.isAdmin);

    // Filter based on selectAll checkbox
    //const itemsToShow = selectAll ? adminItems : displayItems;
    // Filter based on selectAll checkbox and isShowAdmin
    const itemsToShow = isShowAdmin ? (selectAll ? adminItems : displayItems) : normalItems;


    return (
      <div style={{ padding: '20px' }}>
        {itemsToShow.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            {selectedMainTab === 0 ? (
              <>
                <ECPTypography variant='h6' sx={{ fontweight: "600", marginBottom: '8px', color: '#8C8C8C', fontsize: '24px' }}>
                  No favourites yet
                </ECPTypography>
                <ECPTypography variant='body2' color='#0B6FE2' sx={{ fontweight: "400", fontsize: '10px' }} >
                  Mark frequenty used resources as favourites to access them quickly from here
                </ECPTypography>
              </>
            ) : (
              <>
                <ECPTypography variant='h6' sx={{ fontweight: "600", marginBottom: '8px', color: '#8C8C8C', fontsize: '24px' }}>
                  No admin resources available
                </ECPTypography>
                <ECPTypography variant='body2' color='#0B6FE2' sx={{ fontweight: "400", fontsize: '10px' }}>
                  Admin-managed resources will appear here when they become available.            </ECPTypography>
              </>
            )}
          </div>
        ) : (
          <>
            {selectedMainTab === 0 && itemsToShow.length > 0 && (
              <ECPTypography variant="body2" sx={{ color: '#0B6FE2', fontWeight: 400, fontsize: '10px', textAlign: 'left' }}>
                Please Note:  You can favorite up to 10 items. If you reach the limit, simply remove one from your favorites to add a new one.
              </ECPTypography>
            )}
            {/* Admin Focus View - Show only admin items */}
            {selectAll ? (
              <div>
                {(currentMainTab?.id !== 'system' && currentMainTab?.id !== 'instanceha') && (
                  <div style={{ marginBottom: '12px', paddingBottom: '8px', borderBottom: '2px solid #e0e0e0' }}>
                    <ECPTypography variant="h6" sx={{ fontSize: '13px', fontWeight: 700, color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Admin
                    </ECPTypography>
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                  {adminItems.map((item) => {
                    const isFavourite = adminFavourites.includes(item.id);
                    return (
                      <ECPTooltip
                        key={item.id}
                        title={item.description || ''}
                        placement="bottom"
                        arrow
                      >
                        <div
                          className="admin-menu-card"
                          onClick={() => handleCardClick(item.url, item.newTab)}
                          style={{
                            cursor: item.url ? 'pointer' : 'default',
                            transition: 'all 0.3s ease',
                            borderRadius: '8px',
                            padding: '16px',
                            textAlign: 'center',
                            backgroundColor: '#fff',
                            position: 'relative',
                            opacity: item.url ? 1 : 0.5,
                          }}
                        >
                          {/* Star Button */}
                          <div
                            className="star-button"
                            onClick={(e: React.MouseEvent) => handleToggleFavourite(e, item.id, item.isAdmin)}
                          >
                            <ECPMuiIcon
                              iconName={isFavourite ? 'Star' : 'StarBorder'}
                              sx={{
                                fontSize: 18,
                                color: isFavourite ? '#ffc107' : '#999',
                                transition: 'all 0.2s ease',
                              }}
                            />
                          </div>

                          <div style={{ marginBottom: '8px', width: '48px', height: '48px', alignItems: 'center', margin: 'auto' }}>
                            {getSvgIconForItem(item.id) ? (
                              <img
                                src={getSvgIconForItem(item.id)}
                                alt={item.label}
                              // style={{ width: '40px', height: '40px' }}
                              />
                            ) : (
                              <ECPMuiIcon iconName={item.icon} sx={{ fontSize: 40, color: '#1976d2' }} />
                            )}
                          </div>
                          <ECPTypography variant="h6" sx={{ fontSize: '16px', fontWeight: 500, margin: '4px 0', color: '#000000' }}>
                            {item.label}
                          </ECPTypography>
                        </div>
                      </ECPTooltip>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                {/* Normal Items Section */}
                {normalItems.length > 0 && (
                  <div style={{ marginBottom: adminItems.length > 0 ? '28px' : '0' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: isShowAdmin ? 'repeat(4, 1fr)' : 'repeat(2, 1fr)', gap: '16px' }}>
                      {normalItems.map((item) => {
                        const isFavourite = memberFavourites.includes(item.id);
                        return (
                          <ECPTooltip
                            key={item.id}
                            title={item.description || ''}
                            placement="bottom"
                            arrow
                          >
                            <div
                              className="admin-menu-card"
                              onClick={() => handleCardClick(item.url, item.newTab)}
                              style={{
                                cursor: item.url ? 'pointer' : 'default',
                                transition: 'all 0.3s ease',
                                borderRadius: '8px',
                                padding: '16px',
                                textAlign: 'center',
                                backgroundColor: '#fff',
                                position: 'relative',
                                opacity: item.url ? 1 : 0.5,
                              }}
                            >
                              {/* Star Button */}
                              <div
                                className="star-button"
                                onClick={(e: React.MouseEvent) => handleToggleFavourite(e, item.id, item.isAdmin)}
                              >
                                <ECPMuiIcon
                                  iconName={isFavourite ? 'Star' : 'StarBorder'}
                                  sx={{
                                    fontSize: 18,
                                    color: isFavourite ? '#ffc107' : '#999',
                                    transition: 'all 0.2s ease',
                                  }}
                                />
                              </div>

                              <div style={{ marginBottom: '8px', width: '48px', height: '48px', alignItems: 'center', margin: 'auto' }}>
                                {getSvgIconForItem(item.id) ? (
                                  <img
                                    src={getSvgIconForItem(item.id)}
                                    alt={item.label}
                                  />
                                ) : (
                                  <ECPMuiIcon iconName={item.icon} sx={{ fontSize: 40, color: '#1976d2' }} />
                                )}
                              </div>
                              <ECPTypography variant="h6" sx={{ fontSize: '16px', fontWeight: 500, margin: '4px 0', color: '#000000' }}>
                                {item.label}
                              </ECPTypography>
                            </div>
                          </ECPTooltip>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Admin Items Section */}
                {
                  isShowAdmin && adminItems.length > 0 && (
                    <div>
                      {currentMainTab?.id !== 'system' && currentMainTab?.id !== 'instanceha' && (
                        <div style={{ marginBottom: '12px', paddingBottom: '8px', borderBottom: '2px solid #e0e0e0' }}>
                          <ECPTypography variant="h6" sx={{ fontSize: '13px', fontWeight: 700, color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Admin
                          </ECPTypography>
                        </div>
                      )}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                        {adminItems.map((item) => {
                          const isFavourite = adminFavourites.includes(item.id);
                          return (
                            <ECPTooltip
                              key={item.id}
                              title={item.description || ''}
                              placement="bottom"
                              arrow
                            >
                              <div
                                className="admin-menu-card"
                                onClick={() => handleCardClick(item.url, item.newTab)}
                                style={{
                                  cursor: item.url ? 'pointer' : 'default',
                                  transition: 'all 0.3s ease',
                                  borderRadius: '8px',
                                  padding: '16px',
                                  textAlign: 'center',
                                  backgroundColor: '#fff',
                                  position: 'relative',
                                  opacity: item.url ? 1 : 0.5,
                                }}
                              >
                                {/* Star Button */}
                                <div
                                  className="star-button"
                                  onClick={(e: React.MouseEvent) => handleToggleFavourite(e, item.id, item.isAdmin)}
                                >
                                  <ECPMuiIcon
                                    iconName={isFavourite ? 'Star' : 'StarBorder'}
                                    sx={{
                                      fontSize: 18,
                                      color: isFavourite ? '#ffc107' : '#999',
                                      transition: 'all 0.2s ease',
                                    }}
                                  />
                                </div>

                                <div style={{ marginBottom: '8px', width: '48px', height: '48px', alignItems: 'center', margin: 'auto' }}>
                                  {getSvgIconForItem(item.id) ? (
                                    <img
                                      src={getSvgIconForItem(item.id)}
                                      alt={item.label}
                                    />
                                  ) : (
                                    <ECPMuiIcon iconName={item.icon} sx={{ fontSize: 40, color: '#1976d2' }} />
                                  )}
                                </div>
                                <ECPTypography variant="h6" sx={{ fontSize: '16px', fontWeight: 500, margin: '4px 0', color: '#000000' }}>
                                  {item.label}
                                </ECPTypography>
                              </div>
                            </ECPTooltip>
                          );
                        })}
                      </div>
                    </div>
                  )}
              </>
            )}
          </>
        )}
      </div>
    );
  };

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  // Calculate dialog width based on whether current tab has sub-tabs
  // Case 1: No sub-tabs -> 9 grids (3 main + 6 cards)
  // Case 2: With sub-tabs -> 10 grids (3 main + 2 sub + 5 cards)
  const dialogGrids = (isShowAdmin ? (currentMainTab?.hasSubTabs ? 11 : 9) : (currentMainTab?.hasSubTabs ? 8 : 6));

  // Dialog body content with ECPGrid and ECPDynamicTabs
  const dialogBody = (
    <ECPGrid
      container
      columns={dialogGrids}
      sx={{
        width: '100%',
        height: '100%',
        alignItems: 'stretch',
        display: 'flex',
        flexDirection: 'row',
      }}
    >
      {/* Main Tabs - Left Sidebar - 3 grids */}
      <ECPGrid
        size={3}
        sx={{
          borderColor: 'divider',
          height: '100%',
          backgroundColor: '#f5f5f5',
          display: 'flex',
          flexDirection: 'column',
          padding: '16px 0 16px 16px',
          minWidth: 0,
          overflow: 'hidden',
        }}
      >
        {/* Menu Title - Fixed */}
        <div className='menu-div'>
          <ECPTypography
            variant="h6"
            className='menu-header'
          >
            Menu
          </ECPTypography>
        </div>

        {/* Main Tabs - Scrollable */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          width: '100%',
          minHeight: 0,
          paddingRight: '0',
          marginRight: '-16px',
          paddingLeft: '0',
        }}>
          <style>{`
            .tabs-scroll-container::-webkit-scrollbar {
              width: 4px;
            }
            .tabs-scroll-container::-webkit-scrollbar-track {
              background: #f1f1f1;
            }
            .tabs-scroll-container::-webkit-scrollbar-thumb {
              background: #888;
              border-radius: 2px;
            }
            .tabs-scroll-container::-webkit-scrollbar-thumb:hover {
              background: #555;
            }
          `}</style>
          <div className="tabs-scroll-container" style={{
            overflowY: 'auto',
            height: '100%',
            width: '100%',
          }}>
            <ECPDynamicTabs
              value={selectedMainTab}
              onChange={handleMainTabChange}
              orientation="vertical"
              sx={{
                height: 'auto',
                width: '100%',
                '& .MuiTabs-flexContainer': {
                  width: '100%',
                },
                '& .MuiTabs-indicator': {
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                },
              }}
            >
              {visibleMainTabs.map((tab, index) => (
                <ECPDynamicTab
                  key={tab.id}
                  label={tab.label}
                  {...primaryTabProps(index)}
                  sx={{
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: '100%',
                    justifyContent: 'flex-start',
                    alignItems: 'flex-start',
                    marginBottom: index === 0 ? '8px' : '4px',
                    borderRadius: '4px 0 0 4px',
                    textTransform: 'none',
                    textAlign: 'left',
                    minHeight: '44px',
                    paddingLeft: '16px',
                    paddingRight: '12px',
                    fontSize: '20px',
                    color: '#8C8C8C',
                    borderBottom: index === 0 ? '1px solid #e0e0e0' : 'none',
                    paddingBottom: index === 0 ? '8px' : '0px',
                    transition: 'all 0.25s ease-in-out',
                    '&.Mui-selected': {
                      fontSize: '24px',
                      color: '#0081A7',
                      backgroundColor: 'rgba(0, 129, 167, 0.08)',
                    },
                    '&:hover': {
                      backgroundColor: 'rgba(0, 129, 167, 0.04)',
                    },
                  }}
                />
              ))}
            </ECPDynamicTabs>
          </div>
        </div>

      </ECPGrid>

      {/* Sub Tabs (only for Storage) and Cards - Right Content Area */}
      {/* Case 1: 6 grids for cards only, Case 2: 7 grids (2 sub + 5 cards) */}
      <ECPGrid
        size={(isShowAdmin ? (currentMainTab?.hasSubTabs ? 8 : 6) : (currentMainTab?.hasSubTabs ? 5 : 3))}
        container
        columns={(isShowAdmin ? (currentMainTab?.hasSubTabs ? 8 : 6) : (currentMainTab?.hasSubTabs ? 5 : 3))}
        sx={{
          backgroundColor: '#ffffff',
          height: '100%',
          alignItems: 'stretch',
          minWidth: 0,
          overflow: 'hidden',
          flexDirection: 'column',
        }}
      >
        {/* Header Row - Always visible with checkbox right-aligned */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            height: 'auto',
            minHeight: '72px',
            padding: '18px',
            backgroundColor: '#ffffff',
            marginTop: "30px",

          }}
        >

          {favouriteAlert && (
            <ECPAlert
              severity='info'
              title={favouriteAlert}
              showCloseButton={false}
              sx={{
                flex: 1, marginRight: '12px', fontSize: '14px', fontWeight: 400, justifyContent: 'center', alignItems: 'center',
                '& .MuiAlertTitle-root': {
                  margin: 'auto'
                }
              }}
              action={
                <ECPButton size="small" label='OK'
                  onClick={() => setFavouriteAlert('')}
                  sx={{
                    backGroundColor: '#0B6FE2', color: '#FFFFFF',
                    fontSize: '13px', fontWeight: 500, width: '19px'
                  }} />
              }
            />
          )}
          {isShowAdmin && currentMainTab?.id !== 'system' && currentMainTab?.id !== 'instanceha' && (
            <ECPSwitch
              checked={selectAll}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectAll(e.target.checked)}
              label="Admin focus view"
            />
          )}
        </div>

        {/* Sub Tabs Column and Cards - Content Row */}
        <ECPGrid
          container
          columns={(isShowAdmin ? (currentMainTab?.hasSubTabs ? 8 : 6) : (currentMainTab?.hasSubTabs ? 5 : 3))}
          size={(isShowAdmin ? (currentMainTab?.hasSubTabs ? 8 : 6) : (currentMainTab?.hasSubTabs ? 5 : 3))}
          sx={{
            flex: 1,
            minHeight: 0,
            alignItems: 'stretch',
          }}
        >
          {/* Sub Tabs Column - 2 grids */}
          {currentMainTab?.hasSubTabs && currentMainTab.subTabs && (
            <ECPGrid
              size={2}
              sx={{
                borderRight: '1px solid #e0e0e0',
                overflowY: 'auto',
                padding: '16px 0',
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <ECPDynamicTabs
                value={selectedSubTab}
                onChange={handleSubTabChange}
                orientation="vertical"
                sx={{
                  height: 'auto',
                  width: '100%',
                  '& .MuiTabs-flexContainer': {
                    width: '100%',
                  },
                  '& .MuiTabs-indicator': {
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  },
                }}
              >
                {currentMainTab.subTabs.map((subTab) => (
                  <ECPDynamicTab
                    key={subTab.id}
                    label={subTab.label}
                    sx={{
                      width: '100%',
                      maxWidth: '100%',
                      minWidth: '100%',
                      alignItems: 'stretch',
                      justifyContent: 'flex-start',
                      marginBottom: '4px',
                      borderRadius: '4px 0 0 4px',
                      textTransform: 'none',
                      textAlign: 'left',
                      fontSize: '13px',
                      color: '#8C8C8C',
                      minHeight: '40px',
                      paddingLeft: '16px',
                      paddingRight: '12px',
                      transition: 'all 0.25s ease-in-out',
                      '&.Mui-selected': {
                        fontSize: '16px',
                        color: '#0081A7',
                        backgroundColor: 'rgba(0, 129, 167, 0.08)',
                      },
                      '&:hover': {
                        backgroundColor: 'rgba(0, 129, 167, 0.04)',
                      },
                    }}
                  />
                ))}
              </ECPDynamicTabs>
            </ECPGrid>
          )}

          {/* Cards Content Area - 5 grids with sub-tabs, 6 grids without */}
          <ECPGrid
            size={isShowAdmin ? 6 : 3}
            sx={{
              overflowY: 'auto',
              overflowX: 'auto',
              height: '100%',
              minHeight: 0,
              minWidth: 0,
              '&::-webkit-scrollbar': {
                width: '6px',
                height: '6px',
              },
              '&::-webkit-scrollbar-track': {
                background: '#f1f1f1',
              },
              '&::-webkit-scrollbar-thumb': {
                background: '#888',
                borderRadius: '2px',
              },
              '&::-webkit-scrollbar-thumb:hover': {
                background: '#555',
              },
            }}
          >
            {renderCards()}
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </ECPGrid>
  );

  return (
    <>
      <style>{`
        .admin-menu-dialog .MuiDialog-paper {
          width: 100% !important;
          height: 100% !important;
          max-width: none !important;
          max-height: none !important;
          margin: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
        }
        .admin-menu-dialog .MuiDialogContent-root {
          padding: 0 !important;
          height: 100% !important;
        }
        .admin-menu-dialog .MuiBackdrop-root {
          background-color: rgba(0, 0, 0, 0.5) !important;
        }
      `}</style>
      <ECPDialog
        open={open}
        onClose={onClose}
        title=""
        className="admin-menu-dialog"
        body={
          <ECPGrid
            container
            columns={12}
            sx={{ height: 'calc(850 / 1040 * 100vh)', alignItems: 'center' }}
          >
            {/* Dialog Content - 9 or 10 grids */}
            <ECPGrid
              size={dialogGrids}
              ref={menuContentRef}
              sx={{
                height: '100%',
                backgroundColor: '#fff',
                boxShadow: '0px 11px 15px -7px rgba(0,0,0,0.2), 0px 24px 38px 3px rgba(0,0,0,0.14), 0px 9px 46px 8px rgba(0,0,0,0.12)',
                borderRadius: '4px',
                overflow: 'hidden',
              }}
            >
              {dialogBody}
            </ECPGrid>

            {/* Empty space - remaining grids on right */}
            <ECPGrid size={12 - 1 - dialogGrids} sx={{ height: '100%' }} />
            <ECPGrid size={1} sx={{ height: '100%' }} />
          </ECPGrid>
        }
        actions={null}
      />
    </>
  );
};

export default HeaderMenu;
