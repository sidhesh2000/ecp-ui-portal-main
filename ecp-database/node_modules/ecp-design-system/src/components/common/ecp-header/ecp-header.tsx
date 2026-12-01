//@ts-nocheck
import * as React from "react";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import Drawer from "@mui/material/Drawer";
//import AppsIcon from "@mui/icons-material/Apps";
import SpeedIcon from '@mui/icons-material/Speed';


import MenuIcon from '../../../../public/headerIcon/Menu.svg'
import MonitoringIcon from '../../../../public/headerIcon/Monitoring.svg'
import HelpIcon from '../../../../public/headerIcon/Help.svg';
import SettingIcon from '../../../../public/headerIcon/Setting.svg';
// SVG Icon Imports
import ComputerIcon from "../../../../public/headerIcon/compute.svg";
import StorageIcon from "../../../../public/headerIcon/storage.svg";
import InfraIcon from "../../../../public/headerIcon/infra.svg";
import NetworkIcon from "../../../../public/headerIcon/network.svg";
import OrchestrationIcon from "../../../../public/headerIcon/orchestration.svg";
import MeteringIcon from "../../../../public/headerIcon/metering.svg";
import IdentityAccessIcon from "../../../../public/headerIcon/identity-access-menu.svg";

// Compute submenu icons
import InstanceIcon from "../../../../public/headerIcon/instance.svg";
import ComputeImageIcon from "../../../../public/headerIcon/compute-image.svg";
import KeyPairIcon from "../../../../public/headerIcon/key-pair.svg";
import ServerGroupIcon from "../../../../public/headerIcon/server-group.svg";

// Storage submenu icons
import AlphaBlockStorageIcon from "../../../../public/headerIcon/alpha-block-storage.svg";
import VolumeIcon from "../../../../public/headerIcon/volume.svg";
import SnapshotIcon from "../../../../public/headerIcon/snapshot.svg";
import GroupsIcon from "../../../../public/headerIcon/groups.svg";
import GroupSnapshotIcon from "../../../../public/headerIcon/group-snapshot.svg";
import BucketsIcon from "../../../../public/headerIcon/buckets.svg";
import ShareIcon from "../../../../public/headerIcon/share.svg";
import ShareSnapshotIcon from "../../../../public/headerIcon/share-snapshot.svg";
import ShareNetworkIcon from "../../../../public/headerIcon/share-network.svg";
import SecurityServiceIcon from "../../../../public/headerIcon/security-service.svg";
import ShareGroupIcon from "../../../../public/headerIcon/share-group.svg";
import ShareGroupSnapshotIcon from "../../../../public/headerIcon/share-group-snapshot.svg";

// Infrastructure submenu icons
import ClusterIcon from "../../../../public/headerIcon/cluster.svg";
import ClusterTemplateIcon from "../../../../public/headerIcon/cluster-template.svg";

// Network submenu icons
import NetworksIcon from "../../../../public/headerIcon/networks.svg";
import NetworkTopology from "../../../../public/headerIcon/network-topology.svg";
import RouterIcon from "../../../../public/headerIcon/router.svg";
import SecurityGroupIcon from "../../../../public/headerIcon/security-group.svg";
import LoadBalanceIcon from "../../../../public/headerIcon/load-balance.svg";
import FloatingIpsIcon from "../../../../public/headerIcon/floating-ips.svg";
import AdvanceNetworkingIcon from "../../../../public/headerIcon/advance-networking.svg";

// Orchestration submenu icons
import StackIcon from "../../../../public/headerIcon/stack.svg";
import ResourceTypeIcon from "../../../../public/headerIcon/resource-type.svg";
import TemplateVersionIcon from "../../../../public/headerIcon/template-version.svg";

import BackupsIcon from "../../../../public/headerIcon/Backup.svg";
import devPodsIcon from "../../../../public/headerIcon/Devpods.svg";
import databaseIcon from "../../../../public/headerIcon/Database.svg";
import awxIcon from "../../../../public/headerIcon/AWX.svg";
import awxOverviewIcon from "../../../../public/headerIcon/AWX-Overview.svg";
import awxInventoriesIcon from "../../../../public/headerIcon/AWX-Inventories.svg";
import awxCredentialsIcon from "../../../../public/headerIcon/AWX-Credentials.svg";
import awxScmProjectsIcon from "../../../../public/headerIcon/AWX-SCM-Projects.svg";
import awxJobTemplatesIcon from "../../../../public/headerIcon/AWX-Job-Templates.svg";
import awxJobHistoryIcon from "../../../../public/headerIcon/AWX-Job-History.svg";
import databaseMonitoringIcon from "../../../../public/headerIcon/Database-Monitoring.svg";
import databaseOverviewIcon from "../../../../public/headerIcon/Database-Overview.svg";
import databaseInstancesIcon from "../../../../public/headerIcon/Database-Instances.svg";
import databaseBackupsIcon from "../../../../public/headerIcon/Database-Backups.svg";
import databaseConfigGroupsIcon from "../../../../public/headerIcon/Database-Config-Groups.svg";
import databaseBackupStrategyIcon from "../../../../public/headerIcon/Database-Backup-Strategy.svg";

// Identity & Access submenu icons
import ProjectIcon from "../../../../public/headerIcon/project.svg";
import ApiAccessIcon from "../../../../public/headerIcon/api-access.svg";
import usersIcon from "../../../../public/headerIcon/users.svg";
import identityGroupIcon from "../../../../public/headerIcon/identity-groups.svg";
import ECPIcon from "../../icons/ecp-icon/ecp-icon";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import DownloadIcon from "@mui/icons-material/Download";
import { Logout, Settings } from "@mui/icons-material";
import TCSLogo from "../../../../public/images/tcs-ecp-logo-white.svg";
import { Utils } from "ecp-utils-lib";
import {
  TextField,
  MenuItem,
  IconButton,
  Menu,
  Button,
  Stack,
  InputAdornment,
  Tooltip,
  Avatar,
  ListItemIcon,
  Divider,
  ThemeProvider,
  Tab,
  Tabs,
  Autocomplete,
} from "@mui/material";
import { ECPBox, ecpTheme, ECPGrid } from "../..";

// Utility functions to get URLs with runtime config fallback
const getMeteringUrl = (): string => {
  return (window as any).appConfig?.METERING_URL || process.env.METERING_URL || '#';
};

const getAdvanceNetworkingUrl = (): string => {
  return (window as any).appConfig?.ADVANCE_NETWORKING_URL || process.env.ADVANCE_NETWORKING_URL || '#';
};

// Utility function to open URLs in new tab
const openUrlInNewTab = (url: string): void => {
  if (url && url !== '#') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};


  // Helper function to build menu items with permission control
const buildMenuItemList = (usersListAllowed: boolean, groupsListAllowed: boolean) => {
    return [
  {
    name: Utils.translate("designSystem.header.compute"),
    menuIcon: <img src={ComputerIcon} alt="Compute" style={{ width: '30px', height: '30px', margin: "0px 24px" }} />,
    disabled: false,
    url: "/compute",
    isPannel: false,
    subMenu: [
      {
        name: Utils.translate("designSystem.header.instance"),
        description: Utils.translate("designSystem.header.instanceDescription"),
        icon: <img src={InstanceIcon} alt="Instance" style={{ width: '20px', height: '20px' }} />,
        url: "/compute/instance",
        disabled: false,
        favorite: true,
      },
      {
        name: Utils.translate("designSystem.header.image"),
        description: Utils.translate("designSystem.header.imageDescription"),
        icon: <img src={ComputeImageIcon} alt="Image" style={{ width: '20px', height: '20px' }} />,
        url: "/compute/images",
        disabled: false,
        favorite: false,
      },
      {
        name: Utils.translate("designSystem.header.keyPair"),
        description: Utils.translate("designSystem.header.keyPairDescription"),
        icon: <img src={KeyPairIcon} alt="Key Pair" style={{ width: '20px', height: '20px' }} />,
        url: "/compute/key-pair",
        disabled: false,
        favorite: true,
      },
      {
        name: Utils.translate("designSystem.header.serverGroups"),
        description: Utils.translate(
          "designSystem.header.serverGroupsDescription"
        ),
        icon: <img src={ServerGroupIcon} alt="Server Groups" style={{ width: '20px', height: '20px' }} />,
        url: "/compute/server-group",
        disabled: false,
        favorite: true,
      },
      // {
      //   name: Utils.translate("designSystem.header.hypervisors"),
      //   description: Utils.translate("designSystem.header.hypervisorsDescription"),
      //   icon: <img src={GroupSnapshotIcon} alt="Group Snapshot" style={{ width: '20px', height: '20px' }} />,
      //   url: "/compute/hypervisor",
      //   disabled: false,
      //   favorite: true,
      // },
      // {
      //   name: 'Host Aggregates',
      //   description: 'Logical grouping of compute hosts.',
      //   icon: <img src={ServerGroupIcon} alt="Server Groups" style={{ width: '20px', height: '20px' }} />,
      //   url: "/compute/host-aggregates",
      //   disabled: false,
      //   favorite: true,
      // },
      // {
      //   name: 'Flavors',
      //   description: 'Defines VM resource configurations.',
      //   icon: <img src={ServerGroupIcon} alt="Server Groups" style={{ width: '20px', height: '20px' }} />,
      //   url: "/compute/flavor-list",
      //   disabled: false,
      //   favorite: true,
      // },
      // {
      //   name: "Segments",
      //   description: Utils.translate("designSystem.header.apiDescription"),
      //   icon: <img src={ApiAccessIcon} alt="API Access" style={{ width: '20px', height: '20px' }} />,
      //   url: "/compute/instances-ha/segments",
      //   disabled: false,
      // },
    ],
  },
  {
    name: "Storage",
    menuIcon: <img src={StorageIcon} alt="Storage" style={{ width: '30px', height: '30px' }} />,
    disabled: false,
    url: "/storage",
    isPannel: true,
    pannelArray: [
      {
        name: "Alpha Block Storage",
        description: "Ultra-Fast Low-Latency Storage Technology.",
        icon: <img src={AlphaBlockStorageIcon} alt="Alpha Block Storage" style={{ width: '20px', height: '20px' }} />,
        subMenu: [
          {
            name: "Volumes",
            description: "Block Storage For Persistent VM Data.",
            icon: <img src={VolumeIcon} alt="Volumes" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-block-storage/volumes",
            disabled: false,
            favorite: true,
          },

          {
            name: "Snapshot",
            description: "Point-In-Time Copy Of A Block Volume.",
            icon: <img src={SnapshotIcon} alt="Snapshot" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-block-storage/snapshots",
            disabled: false,
            favorite: true,
          },
          {
            name: "Groups",
            description: "Logical Grouping Of Multiple Volumes.",
            icon: <img src={GroupsIcon} alt="Groups" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-block-storage/volume-groups",
            disabled: false,
          },
          {
            name: "Group Snapshot",
            description: "Atomic Snapshot Across Grouped Volumes.",
            icon: <img src={GroupSnapshotIcon} alt="Group Snapshot" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-block-storage/group-snapshot",
            disabled: false,
            favorite: true,
          },
          // {
          //   name: "Volume Types",
          //   description: "Defines Storage Backend And Features.",
          //   icon: <img src={GroupSnapshotIcon} alt="Group Snapshot" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-block-storage/volume-types",
          //   disabled: false,
          //   favorite: true,
          // },
        ],
      },
      {
        name: "Alpha Object Store",
        description: "Highly Scalable Storage For Unstructured Data.",
        icon: <img src={AlphaBlockStorageIcon} alt="Alpha Object Store" style={{ width: '20px', height: '20px' }} />,
        subMenu: [
          {
            name: "Buckets",
            description: "Object Storage Bucket For File Data.",
            icon: <img src={BucketsIcon} alt="Buckets" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/Alpha-object-store/Buckets",
            disabled: false,
          },

        ],
      },
      {
        name: "Alpha File Storage",
        description: "Hierarchical Storage For Organized Data.",
        icon: <img src={AlphaBlockStorageIcon} alt="Alpha File Storage" style={{ width: '20px', height: '20px' }} />,
        subMenu: [
          {
            name: "Shares",
            description: "Network File System For Multi-Client Access.",
            icon: <img src={ShareIcon} alt="Shares" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-file-storage/shares",
            disabled: false,
          },
          {
            name: "Share Snapshot",
            description: "Read-Only Backup Of Shared File System.",
            icon: <img src={ShareSnapshotIcon} alt="Share Snapshot" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-file-storage/share-snapshot",
            disabled: false,
            favorite: true,
          },
          {
            name: "Share Networks",
            description: "Network configuration for shares.",
            icon: <img src={ShareNetworkIcon} alt="Share Networks" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-file-storage/share-network",
            disabled: false,
            favorite: true,
          },
          {
            name: "Security Services",
            description: "Authentication and access services.",
            icon: <img src={SecurityServiceIcon} alt="Security Services" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-file-storage/security-services",
            disabled: false,
            favorite: true,
          },
          {
            name: "Share Groups",
            description: "Grouped file share management.",
            icon: <img src={ShareGroupIcon} alt="Share Groups" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-file-storage/share-group",
            disabled: false,
            favorite: true,
          },
          {
            name: "Share Group Snapshot",
            description: "Snapshot of share groups.",
            icon: <img src={ShareGroupSnapshotIcon} alt="Share Group Snapshot" style={{ width: '20px', height: '20px' }} />,
            url: "/storage/alpha-file-storage/share-group-snapshot",
            disabled: false,
            favorite: true,
          },
          // {
          //   name: "Share Types",
          //   description: "Network File System For Multi-Client Access.",
          //   icon: <img src={ShareIcon} alt="Shares" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-file-storage/share-types",
          //   disabled: false,
          // },
          // {
          //   name: "Share Infrastructure",
          //   description: "share infrastructure for instance and server.",
          //   icon: <img src={ShareNetworkIcon} alt="Share Networks" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-file-storage/share-infrastructure",
          //   disabled: false,
          //   favorite: true,
          // },
          // {
          //   name: "Share Group Types",
          //   description: "Defines shared volume group policies",
          //   icon: <img src={ShareNetworkIcon} alt="Share Networks" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-file-storage/share-group-Types",
          //   disabled: false,
          //   favorite: true,
          // },
          // {
          //   name: "Shares Admin",
          //   description: "Network File System For Multi-Client Access.",
          //   icon: <img src={ShareIcon} alt="Shares" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-file-storage/share-admin",
          //   disabled: false,
          // },
          // {
          //   name: "Admin Share Networks",
          //   description: "Network configuration for shares.",
          //   icon: <img src={ShareNetworkIcon} alt="Share Networks" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-file-storage/admin-share-network",
          // },
          // {
          //   name: "Admin Share Groups",
          //   description: "Grouped file share management.",
          //   icon: <img src={ShareGroupIcon} alt="Share Groups" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-file-storage/admin-share-group",
          //   disabled: false,
          //   favorite: true,
          // },
          // {
          //   name: "Admin Security Services",
          //   description: "Authentication and access services.",
          //   icon: <img src={SecurityServiceIcon} alt="Security Services" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-file-storage/admin-security-services",
          //   disabled: false,
          //   favorite: true,
          // },
          // {
          //   name: "Admin Share Group Snapshot",
          //   description: "Admin Snapshot of share groups.",
          //   icon: <img src={ShareGroupSnapshotIcon} alt="Share Group Snapshot" style={{ width: '20px', height: '20px' }} />,
          //   url: "/storage/alpha-file-storage/admin-share-group-snapshot",
          //   disabled: false,
          //   favorite: true,
          // },
        ],
      },
    ],
  },
  {
    name: Utils.translate("designSystem.header.containerInfra"),
    menuIcon: <img src={InfraIcon} alt="Container Infrastructure" style={{ width: '30px', height: '30px' }} />,
    disabled: false,
    url: "/infra",
    subMenu: [
      {
        name: Utils.translate("designSystem.header.clusters"),
        description: Utils.translate("designSystem.header.clustersDescription"),
        icon: <img src={ClusterIcon} alt="Clusters" style={{ width: '20px', height: '20px' }} />,
        url: "/infra/clusters",
        disabled: false,
      },
      {
        name: Utils.translate("designSystem.header.clustersTemplates"),
        description: Utils.translate("designSystem.header.clustersTemplatesDescription"),
        icon: <img src={ClusterTemplateIcon} alt="Cluster Templates" style={{ width: '20px', height: '20px' }} />,
        url: "/infra/cluster-templates",
        disabled: false,
        favorite: true,
      },
      
      // {
      //   name: "Quotas",
      //   description: Utils.translate("designSystem.header.apiDescription"),
      //   icon: <img src={ApiAccessIcon} alt="API Access" style={{ width: '20px', height: '20px' }} />,
      //   url: "/infra/admin-quotas",
      //   disabled: false,
      // },
    ],
  },
  {
    name: Utils.translate("designSystem.header.network"),
    menuIcon: <img src={NetworkIcon} alt="Network" style={{ width: '30px', height: '30px' }} />,
    disabled: false,
    url: "/network",
    isPannel: false,
    subMenu: [
      {
        name: "Network Topology",
        description: "Visualize tenant network architecture.",
        icon: <img src={NetworkTopology} alt="Network Topology" style={{ width: '20px', height: '20px' }} />,
        url: "/network/network-topology",
        disabled: false,
      },
      {
        name: Utils.translate("designSystem.header.networks"),
        description: "Create and manage virtual networks.",
        icon: <img src={NetworksIcon} alt="Networks" style={{ width: '20px', height: '20px' }} />,
        url: "/network/networks",
        disabled: false,
        favorite: true,
      },
      {
        name: Utils.translate("designSystem.header.routers"),
        description: "Enable inter-network and external routing.",
        icon: <img src={RouterIcon} alt="Routers" style={{ width: '20px', height: '20px' }} />,
        url: "/network/router",
        disabled: false,
      },
      {
        name: Utils.translate("designSystem.header.securityGroups"),
        description: "Apply instance-level firewall policies.",
        icon: <img src={SecurityGroupIcon} alt="Security Groups" style={{ width: '20px', height: '20px' }} />,
        url: "/network/security-groups",
        disabled: false,
        favorite: true,
      },
      {
        name: Utils.translate("designSystem.header.loadBalancers"),
        description: "Distribute traffic for high availability.",
        icon: <img src={LoadBalanceIcon} alt="Load Balancers" style={{ width: '20px', height: '20px' }} />,
        url: "/network/load-balancers",
        disabled: false,
      },
      {
        name: Utils.translate("designSystem.header.floatingIps"),
        description: "Map public IPs to private instances.",
        icon: <img src={FloatingIpsIcon} alt="Floating IPs" style={{ width: '20px', height: '20px' }} />,
        url: "/network/floating-ips",
        disabled: false,
      },
      {
        name: Utils.translate("designSystem.header.advanceNetworking"),
        description: "Advanced Networking Functions",
        icon: <img src={AdvanceNetworkingIcon} alt="Advance Networking" style={{ width: '20px', height: '20px' }} />,
        url: "#",
        disabled: false,
        onClick: () => {
          const advanceNetworkingUrl = "https://network.us-central-1.tcsecp.com/";
          if (advanceNetworkingUrl) {
            openUrlInNewTab(advanceNetworkingUrl);
          }
        },
      },
    ],
  },
  {
    name: Utils.translate("designSystem.header.orchestration"),
    menuIcon: <img src={OrchestrationIcon} alt="Orchestration" style={{ width: '30px', height: '30px' }} className="orchestration-icon" />,
    disabled: false,
    url: "/orchestration",
    subMenu: [
      {
        name: Utils.translate("designSystem.header.stacks"),
        description: Utils.translate("designSystem.header.stacksDescription"),
        icon: <img src={StackIcon} alt="Stacks" style={{ width: '20px', height: '20px' }} />,
        url: "/orchestration/stack",
        disabled: false,
      },
      {
        name: Utils.translate("designSystem.header.resourceTypes"),
        description: Utils.translate("designSystem.header.resourceTypesDescription"),
        icon: <img src={ResourceTypeIcon} alt="Resource Types" style={{ width: '20px', height: '20px' }} />,
        url: "/orchestration/resource-type",
        disabled: false,
        favorite: true,
      },
      {
        name: Utils.translate("designSystem.header.templateVersions"),
        description: Utils.translate("designSystem.header.templateVersionsDescription"),
        icon: <img src={TemplateVersionIcon} alt="Template Versions" style={{ width: '20px', height: '20px' }} />,
        url: "/orchestration/template-version",
        disabled: false,
      },
    ],
  },
  // {
  //   name: "Backups",
  //   menuIcon: <img src={BackupsIcon} alt="Network" style={{ width: '24px', height: '24px' }} />,
  //   disabled: false,
  //   url: "/backups",
  //   isPannel: false,
  //   subMenu: [
  //     // {
  //     //   name: "Backups",
  //     //   description: "Visualize tenant network architecture.",
  //     //   icon: <img src={NetworkTopology} alt="Backups" style={{ width: '20px', height: '20px' }} />,
  //     //   url: "/backups/backups",
  //     //   disabled: false,
  //     // },
  //   ]
  //   },
  // {
  //   name: "Backups",
  //   menuIcon: <img src={BackupsIcon} alt="Backups" style={{ width: '30px', height: '30px' }} />,
  //   disabled: false,
  //   url: "/backups",
  //   subMenu: [
  //     {
  //       name: "Workloads",
  //       description: "Manage backup workloads and schedules",
  //       icon: <img src={AlphaBlockStorageIcon} alt="Workloads" style={{ width: '20px', height: '20px' }} />,
  //       url: "/backups/workloads",
  //       disabled: true,
  //       favorite: true,
  //     },
  //   ],
  // },
  // {
  //   name: "Devpods",
  //   menuIcon: <img src={devPodsIcon} alt="Network" style={{ width: '30px', height: '30px' }} />,
  //   disabled: false,
  //   url: "/devpods",
  //   isPannel: false,
  //   subMenu: [
  //     {
  //       name: "DevPods",
  //       description: "Containerized Development Workspace.",
  //       icon: <img src={AlphaBlockStorageIcon} alt="Backups" style={{ width: '20px', height: '20px' }} />,
  //       url: "/devpods/devpod",
  //       disabled: true,
  //     },
  //   ]
  // },
   {
  name: "Database",
  menuIcon: <img src={databaseIcon} alt="Network" style={{ width: '30px', height: '30px' }} />,
  disabled: false,
  url: "/database",
  isPannel: false,
  subMenu: [
    {
      name: "Overview",
      description: "Database Dashboard & Metrics",
      icon: <img src={databaseOverviewIcon} alt="Overview" style={{ width: '20px', height: '20px' }} />,
      url: "/database/Overview",
      disabled: false,
    },
    {
      name: "Instances",
      description: "Manage Database Instances",
      icon: <img src={databaseInstancesIcon} alt="Instances" style={{ width: '20px', height: '20px' }} />,
      url: "/database/instance-lists",
      disabled: false,
    },
    {
      name: "Backups",
      description: "Database Backups & Restores",
      icon: <img src={databaseBackupsIcon} alt="Backups" style={{ width: '20px', height: '20px' }} />,
      url: "/database/database-backups",
      disabled: false,
    },
    {
      name: "Configuration Groups",
      description: "Manage DB Configurations",
      icon: <img src={databaseConfigGroupsIcon} alt="Configuration" style={{ width: '20px', height: '20px' }} />,
      url: "/database/config-groups",
      disabled: false,
    },
     {
      name: "Backup Strategy",
      description: "Manage Backup Strategy",
      icon: <img src={databaseBackupStrategyIcon} alt="Backup Strategy" style={{ width: '20px', height: '20px' }} />,
      url: "/database/backup-strategy",
      disabled: false,
    },
    {
      name: "Database Monitoring",
      description: "Database Performance Monitoring",
      icon: <img src={databaseMonitoringIcon} alt="Monitoring" style={{ width: '20px', height: '20px' }} />,
      url: "/database/db-monitoring",
      disabled: false,
    },

  ]
},
  {
  name: "IAC",
  menuIcon: <img src={awxIcon} alt="IAC" style={{ width: '30px', height: '30px' }} />,
  disabled: false,
  url: "/iac",
  isPannel: false,
  subMenu: [
    {
      name: "IAC Overview",
      description: "IAC Dashboard & Metrics",
      icon: <img src={awxOverviewIcon} alt="Overview" style={{ width: '20px', height: '20px' }} />,
      url: "/iac/overview",
      disabled: false,
    },
    {
      name: "Inventories",
      description: "Manage IAC Inventories",
      icon: <img src={awxInventoriesIcon} alt="Inventories" style={{ width: '20px', height: '20px' }} />,
      url: "/iac/inventories",
      disabled: false,
    },
    {
      name: "Credentials",
      description: "Manage IAC Credentials",
      icon: <img src={awxCredentialsIcon} alt="Credentials" style={{ width: '20px', height: '20px' }} />,
      url: "/iac/credentials",
      disabled: false,
    },
    {
      name: "SCM Projects",
      description: "Manage SCM Projects",
      icon: <img src={awxScmProjectsIcon} alt="SCM Projects" style={{ width: '20px', height: '20px' }} />,
      url: "/iac/scm-projects",
      disabled: false,
    },
    {
      name: "Job Templates",
      description: "Manage Job Templates",
      icon: <img src={awxJobTemplatesIcon} alt="Job Templates" style={{ width: '20px', height: '20px' }} />,
      url: "/iac/job-templates",
      disabled: false,
    },
    {
      name: "Job History",
      description: "View Job History",
      icon: <img src={awxJobHistoryIcon} alt="Job History" style={{ width: '20px', height: '20px' }} />,
      url: "/iac/job-history",
      disabled: false,
    },
  ],
},
  {
    name: Utils.translate("designSystem.header.metering"),
    menuIcon: <img src={MeteringIcon} alt="Metering" style={{ width: '30px', height: '30px' }} />,
    disabled: false,
    url: "/backups",
    subMenu: [
      {
        name: Utils.translate("designSystem.header.metering"),
        description: "Track, measure, and record the usage of cloud resources",
        icon: <SpeedIcon />,
        route: "#",
        disabled: false,
        favorite: false,
        onClick: () => {
          const meteringUrl = "https://showback.us-central-1.tcsecp.com/";
          if (meteringUrl) {
            openUrlInNewTab(meteringUrl);
          }
        },
      }
    ],
  },
  {
    name: Utils.translate("designSystem.header.identityAccess"),
    menuIcon: <img src={IdentityAccessIcon} alt="Identity & Access" style={{ width: '30px', height: '30px' }} />,
    disabled: false,
    url: "/identity",
    subMenu: [
      // {
      //   name: Utils.translate("designSystem.header.projects"),
      //   description: Utils.translate("designSystem.header.projectDescription"),
      //   icon: <img src={ProjectIcon} alt="Projects" style={{ width: '20px', height: '20px' }} />,
      //   url: "/identity/projects-admin/projects",
      //   disabled: false,
      //   favorite: true,
      // },
      {
        name: Utils.translate("designSystem.header.projects"),
        description: Utils.translate("designSystem.header.projectDescription"),
        icon: <img src={ProjectIcon} alt="Projects" style={{ width: '20px', height: '20px' }} />,
        url: "/identity/projects",
        disabled: false,
        favorite: true,
      },
      {
        name: Utils.translate("designSystem.header.apiAccess"),
        description: Utils.translate("designSystem.header.apiDescription"),
        icon: <img src={ApiAccessIcon} alt="API Access" style={{ width: '20px', height: '20px' }} />,
        url: "/identity/api-access",
        disabled: false,
      },
      // {
      //   name: "Notifications",
      //   description: Utils.translate("designSystem.header.apiDescription"),
      //   icon: <img src={ApiAccessIcon} alt="API Access" style={{ width: '20px', height: '20px' }} />,
      //   url: "/instances-ha/notifications",
      //   disabled: false,
      // },
      // {
      //   name: "Roles",
      //   description: Utils.translate("designSystem.header.projectDescription"),
      //   icon: <img src={ProjectIcon} alt="Roles" style={{ width: '20px', height: '20px' }} />,
      //   url: "/identity/admin/roles",
      //   disabled: false,
      //   favorite: true,
      // },
      // {
      //   name: "Application Credentials",
      //   description: Utils.translate("designSystem.header.apiDescription"),
      //   icon: <img src={ApiAccessIcon} alt="API Access" style={{ width: '20px', height: '20px' }} />,
      //   url: "/identity/application-credentials",
      //   disabled: false,
      // },
      // {
      //   name: "Domain",
      //   description: Utils.translate("designSystem.header.projectDescription"),
      //   icon: <img src={ProjectIcon} alt="Domain" style={{ width: '20px', height: '20px' }} />,
      //   url: "/identity/admin/domain",
      //   disabled: false,
      //   favorite: true,
      // },
      ...(usersListAllowed)? [
        {
        name: "Users",
        description: "Individual Cloud Access Identity",
        icon: <img src={usersIcon} alt="API Access" style={{ width: '20px', height: '20px' }} />,
        url: "/identity/users",
        disabled: false,
      },  
	   ]:[], 
	  ...(groupsListAllowed)? [
		{
        name: "Groups",
        description: "Logical Collection of Users",
        icon: <img src={identityGroupIcon} alt="API Access" style={{ width: '20px', height: '20px' }} />,
        url: "/identity/groups",
        disabled: false,
        } 
	  ]:[]
      
    ],
  }
  ];
  };

export default function ECPHeader({
  navigateToMenuPage,
  MonitoringEnabled,
  handleLogout,
  projectList,
  selectedProject,
  resetHeaderMenu,
  handleSelectProject,
  downloadRcFile,
  handleOpenSettings,
  domainName,
  username,
  onOpenAdminMenu,
  onCloseAdminMenu,
  searchMenuItems,
  usersListAllowed,
  groupsListAllowed
}: any) {




  const [selectedMenuItem, handleSelectedMenuItem] = React.useState({
    name: Utils.translate("designSystem.header.dashboard"),
    icon: <ECPIcon iconName="database" />,
    url: "/dashboard",
    disabled: false,
    favorite: true,
  });

  const [open, setOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [submenuAnchorEl, setSubmenuAnchorEl] =
    React.useState<null | HTMLElement>(null);
  const [submenuItems, setSubmenuItems] = React.useState<any[]>([]);
  const [isPanelMode, setIsPanelMode] = React.useState(false);
  const [mainTab, setMainTab] = React.useState(0);
  // const [activePanelItem, setActivePanelItem] = React.useState(0);
  const [anchorAvMenu, setAnchorAvMenu] = React.useState<null | HTMLElement>(
    null
  );
  const openAvMenu = Boolean(anchorAvMenu);
  const pathSegments = window.location.pathname.split("/").filter(Boolean);

  const [activeProject, setActiveProject] = React.useState<any>(
    selectedProject || null
  );

  const [filteredMenuList, setFilteredMenuList] = React.useState<any[]>([]);
  const [inputValue, setInputValue] = React.useState<string>('');
  const [searchValue, setSearchValue] = React.useState<any>(null);

  const [menuOpen, setMenuOpen] = React.useState(false);

  //Select/unselect project
  const [projectMenuOpen, setProjectMenuOpen] = React.useState(false);
  // Build menu items with current permission values
  const menuItemList = React.useMemo(() => buildMenuItemList(usersListAllowed, groupsListAllowed), [usersListAllowed, groupsListAllowed]);
  
  const handleMenuClick = () => {
  if (menuOpen) {
    handleCloseAllMenus();
  } else {
    handleCloseAllMenus();
    setMenuOpen(true);
  }
};


const handleDrawerClose = () => {
   handleCloseAllMenus();
};


  React.useEffect(() => {
    if (selectedProject && selectedProject.id !== activeProject?.id) {
      setActiveProject(selectedProject);
    }
  }, [selectedProject]);

  React.useEffect(() => {
    const handleProjectChange = async () => {
      if (activeProject?.id && activeProject.id !== selectedProject?.id) {
        if (handleSelectProject) {
          await handleSelectProject({
            name: activeProject.name,
            id: activeProject.id,
          });
        }
      }
    };

    handleProjectChange();
  }, [activeProject?.id, activeProject?.name]);


  React.useEffect(() => {
    if (searchMenuItems && searchMenuItems.length > 0) {
      setFilteredMenuList(searchMenuItems);
      return;
    }
    let filteredOptionList: any[] = [];
    menuItemList.forEach(item => {
      if (item.isPannel && item.pannelArray) {
        item.pannelArray.forEach(panel => {
          panel.subMenu.forEach(subMenuItem => {
            filteredOptionList.push({ ...subMenuItem, menuName: item.name })
          });
        });
      } else {
        if (item.subMenu) {
          item.subMenu.forEach(subMenuItem => {
            filteredOptionList.push({ ...subMenuItem, menuName: item.name })
          });
        }
      }
    });
    setFilteredMenuList(filteredOptionList);
  }, [searchMenuItems]);

  React.useEffect(() => {
    let filteredOptionList: any[] = [];
    menuItemList.forEach(item => {
      if (item.isPannel && item.pannelArray) {
        item.pannelArray.forEach(panel => {
          panel.subMenu.forEach(subMenuItem => {
            filteredOptionList.push({ ...subMenuItem, menuName: item.name })
          });
        });
      } else {
        if (item.subMenu) {
          item.subMenu.forEach(subMenuItem => {
            filteredOptionList.push({ ...subMenuItem, menuName: item.name })
          });
        }
      }
    });
    setFilteredMenuList(filteredOptionList);
  }, [menuItemList]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSubmenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    item: any
  ) => {
    // Close avatar menu if open
    if (anchorAvMenu) {
      handleAvMenuClose();
    }

    // Close any existing submenu first if different item is clicked
    if (submenuAnchorEl && submenuAnchorEl !== event.currentTarget) {
      handleSubmenuClose();
    }

    setSubmenuAnchorEl(event.currentTarget);
    // If the source item declares panel mode, open as panel using its pannelArray
    if (item?.isPannel) {
      setIsPanelMode(true);
      setSubmenuItems(item?.pannelArray ?? []);
      setMainTab(0);
    } else {
      setIsPanelMode(false);
      setSubmenuItems(item?.subMenu ?? []);
    }
    // setActivePanelItem(0);
  };


  const handleSubmenuClose = () => {
    setSubmenuAnchorEl(null);
    setSubmenuItems([]);
    setIsPanelMode(false);
  };



const handleCloseAllMenus = () => {
  // Main navigation drawer
  setMenuOpen(false);

  // Submenu
  setSubmenuAnchorEl(null);
  setSubmenuItems([]);
  setIsPanelMode(false);

  // User / avatar menu
  setAnchorAvMenu(null);

  // Other menu / popup
  setAnchorEl(null);

    // Notify parent/admin menu if applicable
    onCloseAdminMenu?.();

     // Close Project Select
  setProjectMenuOpen(false);
  };


  const handleTabSection = (menu: any) => {
  // New-tab links
  if (menu.newTab && menu.url) {
    handleCloseAllMenus();

    window.open(menu.url, "_blank", "noopener,noreferrer");
    return;
  }

  const isMeteringMenu =
    menu.name === Utils.translate("designSystem.header.metering");

  const isAdvanceNetworkingMenu =
    menu.name === Utils.translate(
      "designSystem.header.advanceNetworking"
    );

  if (
    (isMeteringMenu || isAdvanceNetworkingMenu) &&
    menu.onClick
  ) {
    handleCloseAllMenus();
    menu.onClick();
    return;
  }

  // Close everything BEFORE navigation
  handleCloseAllMenus();

  navigateToMenuPage(menu);
  handleSelectedMenuItem(menu);
};

  const handleAvatarClick = (
  event: React.MouseEvent<HTMLButtonElement>
) => {
  // Close navigation/admin menus first
  handleCloseAllMenus();

  // Then open avatar menu
  setAnchorAvMenu(event.currentTarget);
};

  function stringToColor(string: string) {
    let hash = 0;
    let i;

    /* eslint-disable no-bitwise */
    for (i = 0; i < string.length; i += 1) {
      hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }

    let color = "#";

    for (i = 0; i < 3; i += 1) {
      const value = (hash >> (i * 8)) & 0xff;
      color += `00${value.toString(16)}`.slice(-2);
    }
    /* eslint-enable no-bitwise */

    return color;
  }
  function stringAvatar(name: string) {
    return {
      sx: {
        bgcolor: stringToColor(name),
      },
      children: `${name.split(" ")[0][0]}${name.split(" ")[1][0]}`,
    };
  }
  const handleAvMenuClose = () => {
    setAnchorAvMenu(null);
  };

  const handleUserLogout = () => {
    handleLogout();
    localStorage.removeItem("openstack_version");
    localStorage.removeItem("selectedProjectId");
  };
  const handleDownloadRcFile = () => {
    downloadRcFile();
    handleAvMenuClose();
  };

  // Hide for now , will be added in a later phase (13 Feb 2026)
  // const handleFavorites = (e: any, subIndex: any) => {
  //   e.stopPropagation(); // Prevent the MenuItem's onClick from firing
  //   e.preventDefault(); // Prevent any default action, if necessary
  //   // Toggle the favorite status of the clicked submenu item
  //   const updatedSubmenuItems = [...submenuItems];
  //   updatedSubmenuItems[subIndex].favorite =
  //     !updatedSubmenuItems[subIndex].favorite;
  //   setSubmenuItems(updatedSubmenuItems);
  // };

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }
  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
  };
  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index && <ECPBox sx={{ p: 0 }}>{children}</ECPBox>}
      </div>
    );
  }

  // Works for anchors, buttons, divs etc.
  function isNormalLeftClick(
    e: React.MouseEvent<HTMLElement>
  ): boolean {
    return (
      e.button === 0 &&           // left button
      !e.ctrlKey &&               // not Ctrl (Windows/Linux)
      !e.metaKey &&               // not Command (macOS)
      !e.shiftKey &&
      !e.altKey
    );
  }

  return (
    <>
      <ThemeProvider theme={ecpTheme}>
        <ECPBox
          aria-label="My site"
          sx={{
            flexGrow: 1,
            background: "#003560",
            position: "fixed",
            top: 0,
            zIndex: 1400,
            height: "80px",
            width: "100vw",
            display: "flex",
            alignItems: "center",
          }}
        >
          <ECPGrid
            container
            columns={12}
            sx={{
              width: "100%",
              height: "56px",
              alignItems: "center",
              paddingLeft: "24px",
              paddingRight: "24px",
              boxSizing: "border-box",
            }}
          >
            {/* Left Section: TCS Logo in its own grid */}
            <ECPGrid
              size={4}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: "16px",
                minWidth: 0,
              }}
            >
              {/* TCS Logo */}
              <ECPBox 
                  onClick={() => {
                    handleCloseAllMenus();
                    onCloseAdminMenu?.();

                    navigateToMenuPage({
                      name: Utils.translate("designSystem.header.dashboard"),
                      url: "/dashboard",
                    });
                  }}
                  sx={{ 
                    width: "90px",
                    height: "56px",
                    display: "flex",
                    alignItems: "center",
                    flexShrink: 0,
                    cursor: "pointer",
                  }}
                >
                  <img src={TCSLogo} className="img-logo" alt="App logo" />
                </ECPBox>
           
              {/* Menu Icon */}
              <Tooltip title="Menu">
                <IconButton
                onClick={handleMenuClick}
                  // onClick={() => {
                  //   // Close other menus first
                  //   setAnchorAvMenu(null);
                  //   handleSubmenuClose();
                  //   // Then toggle admin menu
                  //   onOpenAdminMenu?.();
                  // }}
                  size="small"
                  aria-label="Open navigation menu"
                  sx={{ padding: "0px", flexShrink: 0 }}
                >
                  <img src={MenuIcon} className="img-logo" alt="App logo" />
                </IconButton>
              </Tooltip>

         

              {/* Search */}
              <Autocomplete
                freeSolo
                id="search-menu"
                disableClearable
                options={filteredMenuList}
                groupBy={(option) => option.menuName}
                getOptionLabel={(option) => option.name}
                isOptionEqualToValue={(option, value) => option.url === value.url}
                inputValue={inputValue}
                value={searchValue}
                onFocus={() => {
                  // Close all other menus
                  onCloseAdminMenu?.();
                   handleCloseAllMenus();
                  
                }}
                onChange={(event, value, reason) => {
                  if (reason = 'selectOption') {
                    handleTabSection(value);
                    setSearchValue(null);
                    setInputValue('');
                  }
                }}
                fullWidth
                onInputChange={(e, v) => setInputValue(v)}
                slotProps={{
                  popper: {
                    sx: { zIndex: 1400 },
                  },
                }}
                sx={{
                  flex: "1 1 auto",
                  minWidth: "200px",
                  maxWidth: "450px",
                }}
                renderInput={(params) => (
                  <TextField
                    variant="outlined"
                    {...params}
                    placeholder={Utils.translate("designSystem.header.search")}
                    sx={{
                      width: "100%",
                      height: "40px",
                      "& .MuiInputBase-root": {
                        width: "100%",
                        height: "40px",
                      },
                      "& .MuiInputBase-input": {
                        fontSize: "16px",
                        fontWeight: 400,
                        fontStyle: "Regular",
                        lineHeight: "24px",
                      },
                    }}
                    slotProps={{
                      input: {
                        ...params.InputProps,
                        type: "search",
                        endAdornment: (
                          <InputAdornment position="end">
                            <SearchOutlinedIcon />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                )}
              />
            </ECPGrid>

            {/* Flexible spacer - pushes right section to the edge */}
            <ECPGrid size="grow" />

            {/* Settings + Monitoring + Help + Project Switch + User - auto width, right aligned */}
            <ECPGrid
              size="auto"
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: "16px",
                minWidth: 0,
              }}
            >

              {/* Monitoring Icon */}
              <Tooltip 
                title={
                  !MonitoringEnabled
                    ? "Monitoring is not available for this project."
                    : "Monitoring"
                }>
                <IconButton
                 disabled={!MonitoringEnabled}
                  onClick={() => {
                  handleCloseAllMenus();
                  

                  navigateToMenuPage({
                  url: "/monitoring/monitoring",
               });
                  }}
                  size="small"
                  sx={{ padding: "0px",
                    "&.Mui-disabled": {
                        opacity: 1,
                        pointerEvents:"auto"
                      },

                      "&.Mui-disabled img": {
                        filter: "grayscale(1)",
                        opacity: 0.45,
                      },
                   }}
                >
                  <img src={MonitoringIcon} className="img-logo" alt="App logo" />
                </IconButton>
              </Tooltip>
              {/* Divider */}
              <ECPBox sx={{ width: "2px", height: "45px", backgroundColor: "#002952" }} />

              {/* Settings Icon */}
              <Tooltip title={Utils.translate("designSystem.header.userSettings")}>
                <IconButton
                  onClick={() => {
                    handleCloseAllMenus();
                        

                        if (handleOpenSettings) {
                          handleOpenSettings();
                        }
                  }}
                  size="small"
                  sx={{ padding: "0px" }}
                >
                  <img src={SettingIcon} className="img-logo" alt="App logo" />
                </IconButton>
              </Tooltip>

              {/* Divider */}
              <ECPBox sx={{ width: "2px", height: "45px", backgroundColor: "#002952" }} />

              {/* Help Icon */}
              <Tooltip title={Utils.translate("designSystem.header.help")}>
                <IconButton
                  onClick={() => {
                    handleCloseAllMenus();
                    
                    // Add help action here
                  }}
                  size="small"
                  sx={{ padding: "0px" }}
                >
                  <img src={HelpIcon} className="img-logo" alt="App logo" />
                </IconButton>
              </Tooltip>

              {/* Divider */}
              <ECPBox sx={{ width: "2px", height: "45px", backgroundColor: "#002952" }} />

              {/* Project Switch */}
              <ECPBox
                sx={{
                  height: "45px",
                  flex: "1 1 auto",
                  minWidth: "275px",
                  maxWidth: "450px",
                  display: "flex",
                  justifyContent: "flex-end"
                }}
              >
                <TextField
                  select
                  label={Utils.translate("designSystem.header.selectProject")}
                  sx={{
                    height: "45px",
                    width: "100%",
                    minWidth: "275px",
                    maxWidth: '450px',
                    "& .MuiInputBase-root": {
                      color: "#f5f5f5",
                      width: "100%",
                      maxWidth: '450px',
                    },
                    "& .MuiInputLabel-root": {
                      color: "#f5f5f5",
                      fontSize: "12px",
                      fontWeight: 400,
                      fontStyle: "normal",
                      lineHeight: "12px",
                      marginTop: "4px",
                    },
                    "& .MuiSvgIcon-root": { color: "#f5f5f5" },
                    "& .MuiSelect-icon": { color: "#f5f5f5" },
                    "& .MuiInput-underline:before": {
                      borderBottomColor: "#f5f5f5",
                    },
                    "&:hover .MuiInput-underline:before": {
                      borderBottomColor: "#8FD3EF !important",
                    },
                    "& .MuiInput-underline:after": {
                      borderBottomColor: "#0081A7",
                    },
                    "& .MuiInputLabel-root.Mui-focused": {
                      color: "#0081A7 !important",
                    },
                    "&.Mui-focused:hover .MuiInput-underline:before": {
                      borderBottomColor: "transparent !important",
                    },
                    "& .MuiSelect-select": { color: "#f5f5f5 !important" },
                  }}
                  slotProps={{
                    input: {
                      style: { color: "#f5f5f5" },
                    },
                    inputLabel: {
                      style: { color: "#f5f5f5" },
                    },
                    select: {
                      open: projectMenuOpen,

                        onOpen: () => {
                          handleCloseAllMenus();
                          setProjectMenuOpen(true);
                        },

                        onClose: () => {
                          setProjectMenuOpen(false);
                        },
                        MenuProps: {
                          BackdropProps: {
                            sx: {
                              backdropFilter: "blur(6px)",
                              backgroundColor: "rgba(0, 0, 0, 0.25)",
                              top: "80px !important",
                            },
                          },
                          PaperProps: {
                            sx: {
                              marginTop: "8px",
                              boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.15)",
                            },
                          },
                        },
                    },
                  }}
                  SelectProps={{
                    MenuProps: {
                      PaperProps: {
                        sx: {
                          maxHeight: 200,
                        },
                      },
                    },
                  }}
                  defaultValue={selectedProject?.name}
                  variant="standard"
                >
                  {projectList?.map((project: any) => (
                    <MenuItem
                      onClick={() => {
                        setActiveProject(project);
                        handleCloseAllMenus();
                        
                      }}
                      sx={{
                        "& .MuiBackdrop-root": {
                          width: "100vw !important",
                          height: "100vh !important",
                          top: "80px !important",
                          backdropFilter: "blur(6px) !important",
                          backgroundColor: " rgba(0, 0, 0, 0.25) !important",
                        },
                      }}
                      className="MenuOfSelectProject"
                      key={project.id}
                      value={project.name}
                    >
                      {project.name}
                    </MenuItem>
                  ))}
                </TextField>
              </ECPBox>

              {/* Divider */}
              <ECPBox sx={{ width: "2px", height: "45px", backgroundColor: "#002952" }} />

              {/* User Icon */}
              <Tooltip title={<span className="avatar-tooltip">{username}</span>}>
                <IconButton
                  onClick={handleAvatarClick}
                  size="small"
                  aria-controls={open ? "account-menu" : undefined}
                  aria-haspopup="true"
                  aria-expanded={open ? "true" : undefined}
                  sx={{ padding: "0px" }}
                >
                  <Avatar
                    src="g"
                    sx={{
                      backgroundColor: "#8AC926",
                      color: "#f5f5f5",
                    }}
                  />
                </IconButton>
              </Tooltip>
            </ECPGrid>
          </ECPGrid>

            {/* //Drawer */}

            {/* //Drawer */}
        <Drawer
          anchor="top"
          open={menuOpen}
          onClose={handleDrawerClose}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            zIndex: 1399,
          }}
          slotProps={{
            backdrop: {
              sx: {
                top: "80px",
                backdropFilter: "blur(6px)",
                backgroundColor:" rgba(0, 0, 0, 0.25)"
                //backgroundColor: "rgba(0, 0, 0, 0.25)",
              },
            },
          }}
          PaperProps={{
            sx: {
              position: "fixed",
              top: "80px !important",
              left: 0,
              right: 0,
              alignItems:"center",
              width: "100%",
              height: "56px",
              minHeight: "56px",
              maxHeight: "56px",
              backgroundColor: "#003560",
              color: "#ffffff",
              boxShadow: "0px 8px 20px rgba(0,0,0,0.25)",
              overflow: "hidden",
              borderRadius: "0px 0px 5px 5px",
            },
          }}
        >

          <ECPGrid
            container
            columns={12}
            sx={{
              height: "56px",
              width: "100%",
              alignItems: "center",
            }}
          >
            <ECPGrid
              size={1}
              sx={{
                height: "56px",
              }}
            />

              <ECPGrid
                size={10}
                sx={{
                  height: "56px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: 0,
                }}
              >
              <ECPBox
                sx={{
                  height: "56px",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: {
                    laptop: "8px",
                    desktop: "14px",
                    monitorL: "18px",
                    monitorXL: "24px",
                  },
                  minWidth: 0,
                }}
              >
                {menuItemList?.map((item, idx) => (
                  <React.Fragment key={idx}>
                    <Button
                      onClick={(e: any) => handleSubmenuOpen(e, item)}
                      disabled={item?.disabled}
                      className={`${"/" + pathSegments[0] === item?.url
                        ? "active menu-flex"
                        : "menu-flex iconHover"
                        }`}
                      sx={{
                        color: "#fff",
                        height: "52px",
                        width: "auto",
                         minWidth: 0,
                          flex: "0 1 auto",

                          // Don't allow one item to become excessively wide
                          maxWidth: "150px",
                        padding: {
                          laptop: "0 4px",
                          desktop: "0 6px",
                          monitorL: "0 8px",
                          monitorXL: "0 10px",
                        },
                        whiteSpace: "nowrap",
                        margin: "2px 0px",
                        textTransform: "none",
                        overflow: "hidden",
                        "&:hover": {
                              color: "#8FD3EF",

                              "& svg": {
                                color: "#8FD3EF",
                              },

                              "& img": {
                                filter:
                                  "brightness(0) saturate(100%) invert(79%) sepia(20%) saturate(700%) hue-rotate(160deg)",
                              },
                            },

                            "&.active": {
                              color: "#8FD3EF",

                              "& svg": {
                                color: "#8FD3EF",
                              },

                              "& img": {
                                filter:
                                  "brightness(0) saturate(100%) invert(79%) sepia(20%) saturate(700%) hue-rotate(160deg)",
                              },
                            },
                            
                      }}
                    >
                      <ECPBox
                        sx={{
                          height: "52px",
                          minWidth: 0,
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                          overflow: "hidden",
                        }}
                      >
                        <ECPBox
                          sx={{
                            height: "28px",
                            margin: "1px 0px",
                            justifyContent: "center",
                            alignItems: "center",
                            "& svg": {
                                    color: "inherit",
                                },

                                "& img": {
                                    filter: "brightness(0) invert(1)",
                                },
                                // Special filter for orchestration icon to preserve transparency
                            // "& img.orchestration-icon": {
                            //   filter: "invert(0)", 
                            //   transition: "filter 0.3s ease",
                            // },
                          }}
                        
                        >
                          {item?.menuIcon}
                        </ECPBox>
                        <ECPBox
                          sx={{
                            height: "24px",
                            margin: "8px 0px",
                            justifyContent: "flex-start",
                            alignItems: "center",
                            fontSize:"0.625rem",
                            lineHeight: "12px",
                            fontWeight: "400",
                            fontStyle: "Regular",
                            fontFamily: "Poppins, sans-serif",
                            "&:hover": {
                          color: "#8FD3EF !important",
                            }
                          }}
                        >
                          {item?.name}
                        </ECPBox>
                                   
                      </ECPBox>
                    </Button>

                    {/* Submenu dropdown (single instance) */}
                                      {
                                        // Use explicit isPanelMode flag set when the menu was opened
                                        isPanelMode ? (
                                          (() => {
                                            // Calculate columns needed for CURRENT active panel only (not maximum across all panels)
                                            const maxRowsPerColumn = 4;
                                            const currentPanel = submenuItems[mainTab];
                                            const columnsNeeded = Math.ceil((currentPanel?.subMenu?.length || 0) / maxRowsPerColumn);
                                            // Total width: left panel (240) + gap (10) + right panels (260 * currentColumns) + gaps between right columns (16 * (currentColumns - 1))
                                            const totalWidth = 240 + 10 + (260 * columnsNeeded) + (16 * Math.max(0, columnsNeeded - 1)) + 16; // Added extra padding
                        
                                            return (
                                              <Menu
                                                id="submenu-menu"
                                                anchorEl={submenuAnchorEl}
                                                open={Boolean(submenuAnchorEl)}
                                                onClose={handleSubmenuClose}
                                                transitionDuration={0}
                                                sx={{
                                                  top: "4px",
                                                  zIndex: 1500,
                                                  // Dynamic width based on current active panel columns needed
                                                  maxWidth: totalWidth,
                                                  "& .MuiList-root": {
                                                    paddingTop: "10px",
                                                  },
                                                }}
                                                slotProps={{
                                                  paper: {
                                                    sx: {
                                                      width: totalWidth,
                                                      maxWidth: totalWidth,
                                                      bgcolor: "background.paper",
                                                      zIndex: 1501,
                                                      boxShadow: "0px 2px 8px rgba(0,0,0,0.12)"
                                                    },
                                                  },
                                                  backdrop: {
                                                    invisible: true,
                                                    sx: {
                                                      backgroundColor: "transparent !important",
                                                      backdropFilter: "none !important",
                                                    },
                                                  },
                                                }}
                                              >
                                                <ECPBox
                                                  sx={{
                                                    flexGrow: 1,
                                                    bgcolor: "background.paper",
                                                    display: "flex",
                                                    height: 292,
                                                    width: totalWidth,
                                                    alignItems: "stretch",
                                                    gap: "10px",
                                                    paddingLeft: "8px",
                                                  }}
                                                >
                                                  <Tabs
                                                    orientation="vertical"
                                                    variant="scrollable"
                                                    value={mainTab}
                                                    onChange={handleMainChange}
                                                    aria-label="Vertical tabs example"
                                                    // Hide the default scroll arrow icons for a clean left panel
                                                    TabScrollButtonProps={{ sx: { display: "none" } }}
                                                    sx={{
                                                      width: 240,
                                                      "& .MuiTabs-indicator": {
                                                        width: "4px",
                                                        borderRadius: "2px",
                                                        backgroundColor: "#0081A7",
                                                      },
                                                      // Defensive: hide any leftover scroll button markup
                                                      "& .MuiTabs-scrollButtons": { display: "none" },
                                                    }}
                                                  >
                                                    {submenuItems?.map((item: any, idx: number) => (
                                                      <Tab
                                                        key={idx}
                                                        {...primaryTabProps(idx)}
                                                        sx={{
                                                          alignItems: "flex-start",
                                                          textTransform: "none",
                                                          minWidth: 240,
                                                          px: 1.5,
                                                          pt: 1,
                                                          minHeight: 72,
                                                          justifyContent: "flex-start",
                                                          "&:hover": {
                                                            backgroundColor: "rgba(25, 118, 210, 0.12)",
                                                          },
                                                          "&.Mui-selected .left-tab-icon": {
                                                            color: "#0081A7",
                                                          },
                                                          "& .left-tab-icon": {
                                                            color: "#262626",
                                                            "& svg": { fontSize: "20px" },
                                                          },
                                                          backgroundColor: "#FAFAFA",
                                                        }}
                                                        label={
                                                          <Stack
                                                            direction="row"
                                                            sx={{
                                                              justifyContent: "flex-start",
                                                              alignItems: "flex-start",
                                                              gap: 1.5,
                                                              width: "100%",
                                                            }}
                                                          >
                                                            <ECPBox
                                                              className="left-tab-icon"
                                                              sx={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                paddingRight: "8px",
                                                              }}
                                                            >
                                                              {item?.icon}
                                                            </ECPBox>
                                                            <ECPBox
                                                              sx={{
                                                                display: "flex",
                                                                flexDirection: "column",
                                                                alignItems: "flex-start",
                                                                flex: 1,
                                                              }}
                                                            >
                                                              <span
                                                                style={{
                                                                  color:
                                                                    mainTab === idx
                                                                      ? "#0081A7"
                                                                      : "#262626",
                                                                  fontWeight: mainTab === idx ? 600 : 500,
                                                                  fontSize: "0.9rem",
                                                                  letterSpacing: "0.1%",
                                                                  lineHeight: "100%",
                                                                }}
                                                              >
                                                                {item?.name}
                                                              </span>
                                                              <span
                                                                style={{
                                                                  fontSize: "0.78rem",
                                                                  letterSpacing: "0.4%",
                                                                  color:
                                                                    mainTab === idx
                                                                      ? "#0081A7"
                                                                      : "#262626",
                                                                  lineHeight: "1.25",
                                                                  margin: "6px 0 0 0",
                                                                  overflowWrap: "break-word",
                                                                  whiteSpace: "normal",
                                                                  wordBreak: "break-word",
                                                                  fontWeight: 400,
                                                                  textAlign: "left",
                                                                  display: "block",
                                                                  width: "100%",
                                                                  textTransform: "capitalize",
                                                                }}
                                                              >
                                                                {item?.description ?? ""}
                                                              </span>
                                                            </ECPBox>
                                                          </Stack>
                                                        }
                                                      />
                                                    ))}
                                                  </Tabs>
                        
                                                  <ECPBox
                                                    sx={{
                                                      width: "auto", // Changed from fixed 260px to auto
                                                      minWidth: 260,
                                                      overflowY: "auto",
                                                      overflowX: "hidden",
                                                    }}
                                                  >
                                                    {submenuItems?.map(
                                                      (panelItem: any, panelIdx: number) => (
                                                        <TabPanel
                                                          key={panelIdx}
                                                          value={mainTab}
                                                          index={panelIdx}
                                                        >
                                                          {(() => {
                                                            // Calculate columns for multi-column layout (max 4 rows per column)
                                                            const maxRowsPerColumn = 4;
                                                            const numColumns = Math.ceil((panelItem.subMenu?.length || 0) / maxRowsPerColumn);
                        
                                                            // Helper function to chunk array into columns
                                                            const chunkArray = (arr: any[], chunkSize: number) => {
                                                              const chunks = [];
                                                              for (let i = 0; i < arr.length; i += chunkSize) {
                                                                chunks.push(arr.slice(i, i + chunkSize));
                                                              }
                                                              return chunks;
                                                            };
                        
                                                            return (
                                                              <ECPBox
                                                                sx={{
                                                                  display: "flex",
                                                                  flexDirection: "row",
                                                                  gap: 2,
                                                                  p: 0,
                                                                  m: 0,
                                                                }}
                                                              >
                                                                {panelItem.subMenu && chunkArray(panelItem.subMenu, maxRowsPerColumn).map(
                                                                  (columnItems: any[], columnIndex: number) => (
                                                                    <ECPBox
                                                                      key={columnIndex}
                                                                      sx={{
                                                                        display: "flex",
                                                                        flexDirection: "column",
                                                                        width: 260,
                                                                        minWidth: 260,
                                                                      }}
                                                                    >
                                                                      {columnItems.map((subItem: any, subIndex: number) => (
                                                                        <MenuItem
                                                                          className="submenu-menu-item"
                                                                          sx={{
                                                                            width: "100%",
                                                                            maxWidth: 260,
                                                                            minHeight: subItem.description
                                                                              ? 72
                                                                              : 48,
                                                                            display: "flex",
                                                                            alignItems: "flex-start",
                                                                            gap: 1.5,
                                                                            px: 1.5,
                                                                            pt: 1,
                                                                            "&:hover": {
                                                                                backgroundColor: "rgba(143, 211, 239, 0.12)",
                                                                              }
                                                                          }}
                                                                          key={columnIndex * maxRowsPerColumn + subIndex}
                                                                          // onClick={() => handleTabSection(subItem)}
                                                                          disabled={subItem.disabled}
                                                                          onClick={(e) => {
                                                                          e.stopPropagation();
                                                                          if (isNormalLeftClick(e)) {
                                                                            e.preventDefault();
                                                                            handleTabSection(subItem);
                                                                          }
                                                                        }}
                                                                          // component="a"
                                                                          // href={subItem?.url}    // <-- the key line                                                                                                     
                                                                        >
                                                                          <ECPBox
                                                                            sx={{
                                                                              display: "flex",
                                                                              alignItems: "center",
                                                                              minWidth: 24,
                                                                              maxWidth: 24,
                                                                              ml: 0,
                                                                            }}
                                                                          >
                                                                            <IconButton
                                                                              sx={{
                                                                                color: "#262626",
                                                                                 pointerEvents: "none",
                                                                                padding: 0,
                                                                                "&:hover": { color: "#8FD3EF" },
                                                                                "&:focus": { color: "#8FD3EF" },
                                                                                "& .MuiSvgIcon-root": {
                                                                                  fontSize: "20px",
                                                                                },
                                                                              }}
                                                                             // onClick={handleMenuClose}
                                                                            onClick={(e) => {
                                                                              e.stopPropagation();
                                                                            }}
                                                                            >
                                                                              {subItem.icon}
                                                                            </IconButton>
                                                                          </ECPBox>

                                                                          <ECPBox
                                                                            sx={{
                                                                              display: "flex",
                                                                              flexDirection: "column",
                                                                              alignItems: "flex-start",
                                                                              flex: 1,
                                                                              minWidth: 0,
                                                                              pointerEvents: "none",
                                                                            }}
                                                                          >
                                                                            <div
                                                                              style={{
                                                                                display: "flex",
                                                                                alignItems: "flex-start",
                                                                                justifyContent: "space-between",
                                                                                width: "100%",
                                                                              }}
                                                                            >
                                                                              <span
                                                                      className="submenubutton"
                                                                      style={{
                                                                        color: "#262626",
                                                                      padding: 0,
                                                                      fontWeight: 600,
                                                                      fontSize: "0.9rem",
                                                                      letterSpacing: "0.1%",
                                                                      fontStyle: "medium",
                                                                      lineHeight: "100%",
                                                                      textAlign: "left",
                                                                      textTransform: "none",
                                                                      margin: 0,
                                                                      display: "flex",
                                                                      justifyContent: "flex-start",
                                                                      alignItems: "flex-start",
                                                                      width: 140,
                                                                      }}
                                                                    >
                                                                                {subItem.name}
                                                                              </span>
                                                                                  
                                                                            </div>
                                                                            <p
                                                                              style={{
                                                                                fontSize: "0.78rem",
                                                                                letterSpacing: "0.4%",
                                                                                minWidth: 0,
                                                                                margin: "6px 0 0 0",
                                                                                width: "100%",
                                                                                overflowWrap: "break-word",
                                                                                whiteSpace: "normal",
                                                                                wordBreak: "break-word",
                                                                                lineHeight: "1.25",
                                                                                textAlign: "left",
                                                                                color: "#262626",
                                                                                padding: 0,
                                                                                fontStyle: "regular",
                                                                                fontWeight: 400,
                                                                                textTransform: "capitalize",
                                                                              }}
                                                                            >
                                                                              {subItem.description}
                                                                            </p>
                                                                          </ECPBox>
                                                                          
                                                                        </MenuItem>
                                                                      ))}
                                                                    </ECPBox>
                                                                  )
                                                                )}
                                                              </ECPBox>
                                                            );
                                                          })()}
                                                        </TabPanel>
                                                      )
                                                    )}
                                                  </ECPBox>
                                                </ECPBox>
                                              </Menu>
                                            );
                                          })()
                                        ) : (
                                          (() => {
                                            // Calculate columns for multi-column layout (max 4 rows per column)
                                            const maxRowsPerColumn = 4;
                                            const numColumns = Math.ceil(submenuItems.length / maxRowsPerColumn);
                                            const menuWidth = numColumns * 260 + (numColumns - 1) * 16 + 8; // 260px per column + 16px gap + 16px padding (8px left + 8px right)

                                            // Helper function to chunk array into columns
                                            const chunkArray = (arr: any[], chunkSize: number) => {
                                              const chunks = [];
                                              for (let i = 0; i < arr.length; i += chunkSize) {
                                                chunks.push(arr.slice(i, i + chunkSize));
                                              }
                                              return chunks;
                                            };
                        
                                            return (
                                              <Menu
                                                id="submenu-menu"
                                                anchorEl={submenuAnchorEl}
                                                open={Boolean(submenuAnchorEl)}
                                                onClose={handleSubmenuClose}
                                                transitionDuration={0}
                                                sx={{
                                                  top: "4px",
                                                  zIndex: 1500,
                                                }}
                                                slotProps={{
                                                  paper: {
                                                    sx: {
                                                      width: menuWidth,
                                                      maxWidth: menuWidth,
                                                      bgcolor: "background.paper",
                                                      zIndex: 1501,
                                                      boxShadow: "0px 2px 8px rgba(0,0,0,0.12)"
                                                    },
                                                  },
                                                }}
                                              >
                                                {/* Special case for Identity & Action: show each submenu item on a separate line */}
                                                {submenuItems.length === 2 &&
                                                  submenuItems[0].name === "Users" &&
                                                  submenuItems[1].name === "Projects" ? (
                                                  <>
                                                    <MenuItem
                                                      className="submenu-menu-item"
                                                      sx={{
                                                          color: "#262626",

                                                          "&:hover": {
                                                            backgroundColor: "rgba(143, 211, 239, 0.15)",

                                                            "& .submenubutton": {
                                                              color: "#8FD3EF !important",
                                                            },

                                                            "& .submenu-icon": {
                                                              color: "#8FD3EF !important",
                                                            },

                                                            "& svg": {
                                                              color: "#8FD3EF !important",
                                                            },
                                                          },

                                                          "&.Mui-selected": {
                                                            backgroundColor: "rgba(143, 211, 239, 0.15)",

                                                            "& .submenubutton": {
                                                              color: "#8FD3EF !important",
                                                            },

                                                            "& .submenu-icon": {
                                                              color: "#8FD3EF !important",
                                                            },

                                                            "& svg": {
                                                              color: "#8FD3EF !important",
                                                            },
                                                          },

                                                          "&.Mui-focusVisible": {
                                                            backgroundColor: "rgba(143, 211, 239, 0.15)",
                                                          },
                                                        }}

                                                      onClick={handleSubmenuClose}
                                                      disabled={submenuItems[0].disabled}
                                                    >
                                                      <span className="submenu-flex">
                                                        <span className="submenu-icon">
                                                          {submenuItems[0].icon}
                                                        </span>
                                                        <span className="submenu-label">Identity</span>
                                                      </span>
                                                    </MenuItem>
                                                    <MenuItem
                                                      className="submenu-menu-item"
                                                      sx={{
                                                          color: "#262626",

                                                          "&:hover": {
                                                            backgroundColor: "rgba(143, 211, 239, 0.15)",

                                                            "& .submenubutton": {
                                                              color: "#8FD3EF !important",
                                                            },

                                                            "& .submenu-icon": {
                                                              color: "#8FD3EF !important",
                                                            },

                                                            "& svg": {
                                                              color: "#8FD3EF !important",
                                                            },
                                                          },

                                                          "&.Mui-selected": {
                                                            backgroundColor: "rgba(143, 211, 239, 0.15)",

                                                            "& .submenubutton": {
                                                              color: "#8FD3EF !important",
                                                            },

                                                            "& .submenu-icon": {
                                                              color: "#8FD3EF !important",
                                                            },

                                                            "& svg": {
                                                              color: "#8FD3EF !important",
                                                            },
                                                          },

                                                          "&.Mui-focusVisible": {
                                                            backgroundColor: "rgba(143, 211, 239, 0.15)",
                                                          },
                                                        }}
                                                      onClick={handleSubmenuClose}
                                                      disabled={submenuItems[1].disabled}
                                                    >
                                                      <span className="submenu-flex">
                                                        <span className="submenu-icon">
                                                          {submenuItems[1].icon}
                                                        </span>
                                                        <span className="submenu-label">Access</span>
                                                      </span>
                                                    </MenuItem>
                                                  </>
                                                ) : (
                                                  <ECPBox
                                                    sx={{
                                                      display: "flex",
                                                      flexDirection: "row",
                                                      // gap: 2,
                                                      p: 0,
                                                      m: 0,
                                                      paddingLeft: "8px",
                                                      paddingRight: "8px",
                                                    }}
                                                  >
                                                    {chunkArray(submenuItems, maxRowsPerColumn).map(
                                                      (columnItems: any[], columnIndex: number) => (
                                                        <ECPBox
                                                          key={columnIndex}
                                                          sx={{
                                                            display: "flex",
                                                            flexDirection: "column",
                                                            width: 260,
                                                            minWidth: 260,
                                                          }}
                                                        >
                                                          {columnItems.map((subItem: any, subIndex: number) => (
                                                            <MenuItem
                                                              className="submenu-menu-item"
                                                              sx={{
                                                                minHeight: subItem.description ? 72 : 48,
                                                                display: "flex",
                                                                alignItems: "flex-start",
                                                                gap: 1.5,
                                                                px: 1.5,
                                                                pt: 1,
                                                                width: 260,
                                                                boxSizing: "border-box",
                                                                "&:hover": {
                                                                  backgroundColor: "rgba(25, 118, 210, 0.12)",
                                                                },
                                                              }}
                                                              key={columnIndex * maxRowsPerColumn + subIndex}
                                                              // onClick={() => handleTabSection(subItem)}
                                                              component="a"
                                                              href={subItem?.url}    // <-- the key line
                                                              disabled={subItem.disabled}
                                                              onClick={(e) => {
                                                                e.stopPropagation();

                                                                if (isNormalLeftClick(e)) {
                                                                  e.preventDefault();
                                                                  handleTabSection(subItem);
                                                                }
                                                                
                                                              }}
                                                            >
                                                              { /* ICON */ }
                                                              <ECPBox
                                                                sx={{
                                                                  display: "flex",
                                                                  alignItems: "center",
                                                                  minWidth: 28,
                                                                }}
                                                              >
                                                                <IconButton
                                                                    className="submenu-icon"
                                                                    sx={{
                                                                      color:"#262626",
                                                                      "&:hover": {
                                                                        color:"#8FD3EF !important",
                                                                      },
                                                                      "& svg": {
                                                                        color:"inherit",
                                                                      },
                                                                    padding: "0 8px",
                                                                    pointerEvents: "none",
                                                                    // "&:hover": { color: "#8FD3EF" },
                                                                    "&:focus": { color: "#8FD3EF" },
                                                                    "& .MuiSvgIcon-root": { fontSize: "20px" },
                                                                  }}
                                                                  //onClick={handleMenuClose}
                                                                >
                                                                  {subItem.icon}
                                                                </IconButton>
                                                              </ECPBox>

                                                               {/* TEXT */}
                                                              <ECPBox
                                                                sx={{
                                                                  display: "flex",
                                                                  flexDirection: "column",
                                                                  alignItems: "flex-start",
                                                                  width: 172,
                                                                  minWidth: 172,
                                                                  pointerEvents: "none",
                                                                }}
                                                              >
                                                                <div
                                                                  style={{
                                                                    display: "flex",
                                                                    alignItems: "flex-start",
                                                                    justifyContent: "space-between",
                                                                    width: "100%",
                                                                  }}
                                                                >
                                                                   <span
                                                                      className="submenubutton"
                                                                      style={{
                                                                        color: "#262626",
                                                                      padding: 0,
                                                                      fontWeight: 600,
                                                                      fontSize: "0.9rem",
                                                                      letterSpacing: "0.1%",
                                                                      fontStyle: "medium",
                                                                      lineHeight: "100%",
                                                                      textAlign: "left",
                                                                      textTransform: "none",
                                                                      margin: 0,
                                                                      display: "flex",
                                                                      justifyContent: "flex-start",
                                                                      alignItems: "flex-start",
                                                                      width: 140,
                                                                      }}
                                                                    >
                                                                      {subItem.name}
                                                                    </span>
                                                                </div>
                                                                <p
                                                                  style={{
                                                                    fontSize: "0.78rem",
                                                                    letterSpacing: "0.4%",
                                                                    minWidth: 0,
                                                                    margin: "6px 0 0 0",
                                                                    width: "100%",
                                                                    overflowWrap: "break-word",
                                                                    whiteSpace: "normal",
                                                                    wordBreak: "break-word",
                                                                    lineHeight: "1.25",
                                                                    textAlign: "left",
                                                                    color: "#262626",
                                                                    padding: 0,
                                                                    fontStyle: "regular",
                                                                    fontWeight: 400,
                                                                    textTransform: "capitalize",
                                                                  }}
                                                                >
                                                                  {subItem.description}
                                                                </p>
                                                              </ECPBox>
                                                              
                                                            </MenuItem>
                                                          ))}
                                                        </ECPBox>
                                                      )
                                                    )}
                                                  </ECPBox>
                                                )}
                                              </Menu>
                                            );
                                          })()
                                        )
                                      }
                  </React.Fragment>
                ))}

                </ECPBox>

                    </ECPGrid>
                    <ECPGrid size={1} 
                    sx={{
                      height: "56px",
                    }} />
                </ECPGrid>
              {/* </ECPBox> */}
        </Drawer>

            {/* Account Menu - keep outside grid */}
              <Menu
                anchorEl={anchorAvMenu}
                id="account-menu"
                open={openAvMenu}
                onClose={handleAvMenuClose}
                sx={{
                  top: "9px",
                }}
                slotProps={{
                  paper: {
                    elevation: 0,
                    sx: {
                      right: "20px",
                      width: "250px",
                      overflow: "visible",
                      filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
                      mt: 1,
                      "& .MuiAvatar-root": {
                        width: 32,
                        height: 32,
                        ml: -0.5,
                        mr: 1,
                      },
                      "&::before": {
                        content: '""',
                        display: "block",
                        position: "absolute",
                        top: 0,
                        right: 14,
                        width: 10,
                        height: 10,
                        bgcolor: "background.paper",
                        transform: "none",
                        zIndex: 0,
                      },
                    },
                  },
                  backdrop: {
                    sx: {
                      backdropFilter: "blur(6px)",
                      backgroundColor: "rgba(0, 0, 0, 0.25)",
                      top: "80px !important",
                    },
                  },
                }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              >
                <MenuItem sx={{ opacity: "0.3", pointerEvents: "none" }}>
                  <div>
                    <p className="region-label">
                      {Utils.translate("designSystem.header.domain")}
                    </p>
                    <p className="region-value">{domainName}</p>
                    <p className="region-label" style={{ marginTop: "16px" }}>
                      USERNAME
                    </p>
                    <p className="region-value">{username}</p>
                  </div>
                  
                </MenuItem>
                <Divider />

                <MenuItem
                  onClick={() => {
                    handleCloseAllMenus();
                    handleUserLogout();
                  }}
                  sx={{
                    minHeight: 0,
                    "&:hover": { backgroundColor: "rgba(25, 118, 210, 0.12)" },
                  }}
                >
                  <ListItemIcon sx={{ color: "#262626" }}>
                    <Logout fontSize="small" />
                  </ListItemIcon>
                  {Utils.translate("designSystem.header.logout")}
                </MenuItem>
              </Menu>
            
          
        </ECPBox>
      </ThemeProvider>
    </>
  );
}
