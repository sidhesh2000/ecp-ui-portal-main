import { i as importShared } from './_virtual___federation_fn_import-Rctizy0a.js';
import { _ as __vitePreload } from './index.es-Ddyt1sYM.js';
import { _ as __federation_method_getRemote, b as __federation_method_unwrapDefault } from './db-dashboard-slice-C6um3ay_.js';
import { U as RootReducer } from './root-reducer-C4lwCjQu.js';

var define_process_env_default = { };
const React3 = await importShared('react');

const React3__default = await importShared('react');
const {useCallback,useRef,useEffect} = React3__default;

const LabelKeyConfig$3 = {
  // Common labels used across ALL modules (universal)
  "common": {
    "actions": "Actions",
    "status": "Status",
    "age": "Age",
    "running": "Running",
    "blocked": "Blocked",
    "active": "Active",
    "shutoff": "Shutoff",
    "others": "Others",
    "error": "Error",
    "available": "Available",
    "failed": "Failed",
    "action1": "Action 1",
    "action2": "Action 2",
    "action3": "Action 3",
    "action4": "Action 4",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "create": "Create",
    "update": "Update",
    "refresh": "Refresh",
    "back": "Back",
    "help": "Help",
    "continue": "Continue",
    "type-delete-modal-title": "Delete Confirmation",
    "type-delete-modal-placeholder": "Type DELETE to confirm",
    "confirm-delete-modal": {
      "title": "Final Delete Confirmation",
      "helpertext-line1": "Are you sure you want to permanently delete this item ?",
      "helpertext-line2": "This action cannot be undone."
    }
  },
  // Design System Components Namespace
  "designSystem": {
    // ECP Header Component
    "header": {
      // Main Menu Items
      "dashboard": "Dashboard",
      "compute": "Compute",
      "storage": "Storage",
      "containerInfra": "Container Infra",
      "network": "Network",
      "orchestration": "Orchestration",
      "share": "Share",
      "backups": "Backups",
      "metering": "Metering",
      "workloads": "Workloads",
      "workloadsDescription": "Manage resources with orchestration templates.",
      "identityAccess": "Identity & Access",
      // Compute Submenu
      "instance": "Instance",
      "instanceDescription": "Virtual machine providing compute resources.",
      "image": "Image",
      "imageDescription": "OS template to launch instances.",
      "keyPair": "Key Pair",
      "keyPairDescription": "Cryptographic keys for secure access.",
      "serverGroups": "Server Groups",
      "serverGroupsDescription": "Placement policy grouping for instances.",
      // Storage Submenu
      "containers": "Containers",
      "containersDescription": "Manage and allocate storage.",
      // Container Infra Submenu
      "clusters": "Clusters",
      "clustersDescription": "Virtual machine providing compute resources",
      "clustersTemplates": "Clusters Templates",
      "clustersTemplatesDescription": "OS template to launch instances.",
      // Network Submenu
      "networks": "Networks",
      "securityGroups": "Security Groups",
      "routers": "Routers",
      "loadBalancers": "Load Balancers",
      "floatingIps": "Floating IPs",
      "trunks": "Trunks",
      "advanceNetworking": "Advance Networking",
      // Orchestration Submenu
      "stacks": "Stacks",
      "stacksDescription": "Manage resources with orchestration templates.",
      "resourceTypes": "Resources types",
      "resourceTypesDescription": "Define components used in orchestration stacks.",
      "templateVersions": "Template Versions",
      "templateVersionsDescription": "Maintain version history of orchestration templates.",
      "templatesGenerator": "Templates Generator",
      "templatesGeneratorDescription": "Generate templates for stack deployment.",
      // Share Submenu
      "shares": "Shares",
      "shareSnapshots": "Share Snapshots",
      "shareServices": "Share Services",
      "shareGroups": "Share Groups",
      "shareGroupsSnapshots": "Share Groups Snapshots",
      // Backups Submenu
      "workLoads": "WorkLoads",
      "setting": "Setting",
      // Identity & Access Submenu
      "projects": "Projects",
      "projectDescription": "Project listing with in a Same tenant",
      "apiAccess": "API Access",
      "apiDescription": "View and download service API endpoints",
      "service": "Service",
      "endpoints": "Service Endpoints",
      // UI Elements
      "selectProject": "Select Project",
      "search": "Search",
      "accountSettings": "Account settings",
      "region": "REGION",
      "regionValue": "USA-North",
      "domain": "DOMAIN",
      "domainValue": "DEV-Portal",
      "userSettings": "User Settings",
      "help": "Help",
      "alphaRcFile": "Alpha RC File",
      "logout": "Logout"
    }
  },
  // Compute module namespace
  "compute": {
    // Navigation & Breadcrumb labels
    "breadcrumb": {
      "compute": "Compute",
      "instance": "Instance",
      "keyPairs": "Key Pairs",
      "serverGroups": "Server Groups",
      "launchInstance": "Launch Instance"
    },
    // Page titles
    "pageTitle": {
      "instanceListTitle": "Instance",
      "keyPairsTitle": "Key Pairs",
      "serverGroupsTitle": "Server Groups",
      "instanceDetailsTitle": "Instance Details",
      "createInstanceTitle": "Create Instance",
      "consoleTitle": "Instance Console Log",
      "logTitle": "Log",
      "actionLogTitle": "Action Log",
      "overviewTitle": "Overview",
      "interfaceTitle": "Interface"
    },
    //Key Pairs Page
    "KeyPairs": {
      // Table columns
      "name": "Name",
      "type": "Type",
      "fingerprints": "Fingerprint",
      // Form labels
      "keyPairName": "Key Pair Name",
      "chooseKeyType": "Choose Key Type",
      "publicKey": "Public Key",
      // Policy options
      "ssh": "SSH",
      "x509": "X509",
      "keypairAccordionTitle": "Create/Import Key Pair",
      "keyPairAccordionOption": "Import Key Pair",
      //option for radio
      "yes": "Yes",
      "no": "No",
      //button Option
      "create": "CREATE",
      "import": "IMPORT",
      "cancel": "CANCEL",
      "delete": "DELETE",
      //Row Accordion fields
      "key Id": "Key Id",
      "public_key": "Public Key",
      "user_name": "User Name",
      "fingerprint": "Fingerprint",
      //instruction
      "uploadFileFormatText": "Load Public Key from a text file."
    },
    // Server Groups Page
    "serverGroups": {
      // Table columns
      "name": "Name",
      "id": "ID",
      "policy": "Policy",
      // Form labels
      "createServerGroup": "Create Server Group",
      "serverGroupName": "Server Group Name",
      "selectPolicy": "Select Your Policy*",
      // Policy options
      "affinity": "Affinity",
      "antiAffinity": "Anti Affinity"
    },
    // Instance Creation Page
    "instanceCreate": {
      "createCompute": "Create compute",
      "firstName": "First Name",
      "lastName": "Last Name",
      "submit": "Submit"
    },
    // Instance Details Page
    "instanceDetails": {
      "name": "Name",
      "incrementBy5": "Increment by 5"
    },
    // Launch Instance Page
    "launchInstance": {
      "nextCaps": "NEXT",
      "previousCaps": "PREVIOUS",
      "helpCaps": "HELP",
      "refreshCaps": "REFRESH",
      "detailsPageInstruction": "Please provide the initial hostname for the instance, the availability zone where it will be deployed, and the instance count. Increase the Count to create multiple instances with the same settings",
      "sourcePageInstruction": "Instance source is the template used to create an instance. You can use an image, a snapshot of an instance (image snapshot),a volume or a volume snapshot (if enabled). You can also choose to use persistent storage by creating a new volume.",
      "createNewVolumeTxt": "Create New Volume",
      "deleteVolumeInstanceDeleteTxt": "Delete Volume on Instance Delete",
      "allocated": "Allocated",
      "available": "Available",
      "flavorPageInstruction": "Flavors manage the sizing for the compute, memory and storage capacity of the instance",
      "keyPairPageInstruction": "A key pair allows you to SSH into your newly created instance. You may select an existing key pair, import a key pair, or generate a new key pair",
      "createKeyPair": "Create Key Pair",
      "importKeyPair": "Import Key Pair",
      "serverGroupPageInstruction": "Select the server group to launch the instance in.",
      "networksPageInstruction": "Networks provide the communication channels for instances in the cloud.",
      "networkPortsPageInstruction": "Ports provide extra communication channels to your instances. You can select ports instead of networks or a mix of both",
      "createNetworkPorts": "Create Network Ports",
      "securityGroupPageIstruction": "Select the security groups to launch the instance in.",
      "configrationPageInstruction": `You can customize your instance after it has launched using the options available here. Customization Script is analogous to "User Data in other systems.`,
      "metadataPageInstruction": `This step allows you to add Metadata items to your instance. You can specify resource metadata by moving items from the left column to the right column. In the left column there are metadata definitions from the Glance Metadata Catalog. Use the "Custom" option to add metadata with the key of your choice.`,
      "schedularHintsPageInstruction": `This step allows you to add scheduler hints to your instance. You can specify scheduler hints by moving items from the left column to the right column. In the left column there are scheduler hint definitions from the Glance Metadata Catalog. Use the "Custom" option to add scheduler hints with the key of your choice.`,
      "launchInstanceCaps": "LAUNCH INSTANCE",
      "reviewAndLaunch": "REVIEW & LAUNCH",
      "LaunchBaremetal": "LAUNCH BARE METAL",
      "details": "Details",
      "resources": "Resources",
      "networking": "Networking",
      "optional": "Optional",
      "vmNameCannotContainMetal": "VM name cannot contain the word 'Metal'",
      "baremetalBootSourceInfo": "Important: For Bare Metal provisioning, Image is the only supported boot source. Options such as Volume, Volume Snapshot, and Instance Snapshot are not available. Additional data volumes can be attached separately if supported by the environment."
    },
    // Console Page
    "console": {
      "console": "Console",
      "fullConsole": "Full Console",
      "openFullConsole": "View Full Screen"
    },
    // Log Page  
    "log": {
      "log": "Log",
      "fullLog": "Full Log",
      "openFullLog": "Open Full Log",
      "instanceConsoleLog": "Instance Console Log",
      "lines": "Lines",
      "goToFullLog": "GO TO FULL LOG",
      "back": "Back"
    },
    // Action Log Page
    "actionLog": {
      "actionLog": "Action Log",
      "requestedId": "Requested Id",
      "action": "Action",
      "startTime": "Start Time",
      "user": "User",
      "message": "Message"
    },
    // Overview Page
    "overview": {
      "overview": "OVERVIEW",
      "interfaces": "INTERFACES",
      "log": "LOG",
      "console": "CONSOLE",
      "actionLog": "ACTION LOG",
      "moreActions": "MORE ACTIONS",
      "HealthMetrics": "HEALTH METRICS",
      // Sub tabs
      "details": "DETAILS",
      "fault": "FAULT",
      "specs": "SPECS",
      "ipAddress": "IP ADDRESS",
      "securityGroups": "SECURITY GROUPS",
      "metadata": "METADATA",
      "volumeAttached": "VOLUME ATTACHED",
      // Table labels - Details tab
      "name": "Name",
      "id": "ID",
      "description": "Description",
      "projectId": "Project ID",
      "availabilityZone": "Availability Zone",
      "createdAt": "Created At",
      "locked": "Locked",
      // Table labels - Fault tab
      "code": "Code",
      "created": "Created",
      "faultDetails": "Details",
      "message": "Message",
      // Table labels - Specs tab
      "flavorName": "Flavor Name",
      "ram": "RAM",
      "disk": "Disk",
      "vcpus": "vCPUs",
      // Menu items
      "selectEdit": "Select Edit",
      "selectDelete": "Select Delete",
      "selectShare": "Selecet Share",
      // Messages
      "noSpecsData": "No specs data available.",
      "noIpsFound": "No IPs found.",
      "noSecurityGroups": "No security groups found.",
      "noMetadata": "No metadata available.",
      "noVolumesAttached": "No volumes attached.",
      "volume": "Volume"
    },
    // Interface Page
    "interface": {
      "interface": "Interface",
      "networkInterface": "Network Interface",
      "name": "Name",
      "network": "Network",
      "fixedIps": "Fixed IPs",
      "ipAddress": "IP Address",
      "macAddress": "MAC Address",
      "state": "State",
      "networkType": "Network Type",
      "adminState": "Admin State"
    },
    // Instance List Page specific labels
    "instanceList": {
      // Table Column Headers
      "instanceName": "Instance Name",
      "imageName": "Image Name",
      "ipAddress": "IP Address",
      "flavor": "Flavor",
      "keyPair": "Key Pair",
      "availableZone": "Available Zone",
      "task": "Task",
      "powerState": "Power State",
      // Dashboard Labels
      "instancesDashboard": "Instances Dashboard",
      "totalInstances": "Total Instances",
      // Baremetal Dashboard Labels
      "baremetalDashboard": "Bare Metal Dashboard",
      "totalBaremetals": "Total Bare Metals",
      "baremetalRunning": "Running",
      "baremetalBlocked": "Blocked",
      "baremetalOthers": "Others",
      // Buttons
      "launchInstance": "LAUNCH INSTANCE"
    },
    "imageList": {
      "launch": "Launch"
    },
    "imageOverview": {
      "image": "Image",
      "id": "ID",
      "name": "Name",
      "status": "Status",
      "active": "Active",
      "size": "Size",
      "minRAM": "Min RAM",
      "diskFormat": "Disk Format",
      "containerFormat": "Container Format",
      "createdAt": "Created At",
      "updatedAt": "Updated At",
      "security": "Security",
      "owner": "Owner",
      "filename": "File Name",
      "visibility": "Visibility",
      "protected": "Protected",
      "checksum": "Check Sum",
      "customProperties": "Custom Properties",
      "type": "Type",
      "minDisk": "Min Disk",
      "notAvailable": "No data available."
    }
  },
  // Portal Module Namespace
  "portal": {
    // Navigation & Breadcrumbs
    "breadcrumb": {
      "portal": "Portal",
      "dashboard": "Dashboard"
    },
    // Page Titles
    "pageTitle": {
      "dashboard": "Dashboard",
      "login": "Login",
      "welcome": "Welcome to ECP Portal"
    },
    // Login Page
    "login": {
      "title": "Login",
      "domain": "Domain",
      "username": "User Name",
      "password": "Password",
      "loginButton": "Login",
      "loginError": "Invalid credentials. Please try again.",
      "domainValidationError": "Enter valid input characters a-zA-Z0-9@._-",
      "usernameValidationError": "Enter valid input characters a-zA-Z0-9@._-",
      "passwordValidationError": "Enter valid input characters a-zA-Z0-9@._-"
    },
    // Dashboard Page
    "dashboard": {
      "title": "Coming Soon!!",
      "subtitle": "Work In Progress",
      "message": "Something exciting is being built! Hold tight — we'll announce it soon.",
      "goHome": "Go to Home"
    },
    // Not Found Page
    "notFound": {
      "title": "Coming Soon!!",
      "subtitle": "Work In Progress",
      "message": "Something exciting is being built! Hold tight — we'll announce it soon.",
      "goHome": "Go to Home"
    },
    // Header Navigation
    "header": {
      "dashboard": "Dashboard",
      "logout": "Logout"
    }
  },
  // Identity Module Namespace
  "identity": {
    // Navigation & Breadcrumbs
    "breadcrumb": {
      "identity": "Identity",
      "identityList": "Identity List",
      "identityDetails": "Identity Details",
      "profile": "Profile",
      "profileDetails": "Profile Details"
    },
    // Page Titles
    "pageTitle": {
      "identityList": "Identity Management",
      "identityDetails": "Identity Details",
      "profileDetails": "Profile Details",
      "dashboard": "Identity Dashboard"
    },
    // Identity List Page
    "identityList": {
      "title": "Identity List",
      "identityDetails": "Identity Details",
      "noIdentitiesFound": "No identities found",
      "createIdentity": "Create Identity",
      "searchIdentities": "Search identities..."
    },
    // Identity Details Page
    "identityDetails": {
      "title": "Identity Details",
      "value": "Value",
      "incrementBy5": "Increment by 5",
      "generalInfo": "General Information",
      "permissions": "Permissions",
      "roles": "Roles"
    },
    // Profile Details Page
    "profileDetails": {
      "title": "Profile Details",
      "personalInfo": "Personal Information",
      "preferences": "Preferences",
      "securitySettings": "Security Settings"
    }
  },
  // Network Module Namespace  
  "network": {
    // Navigation & Breadcrumbs
    "breadcrumb": {
      "network": "Network",
      "networkList": "Network List",
      "networkDetails": "Network Details",
      "subnets": "Subnets",
      "routers": "Routers"
    },
    // Page Titles
    "pageTitle": {
      "networkList": "Network Management",
      "networkDetails": "Network Details",
      "dashboard": "Network Dashboard"
    },
    // Network List Page
    "networkList": {
      "title": "Network List",
      "networkDetails": "Network Details",
      "noNetworksFound": "No networks found",
      "createNetwork": "Create Network",
      "searchNetworks": "Search networks...",
      "name": "Name",
      "subnetAssociated": "Subnet Associated",
      "shared": "Shared",
      "external": "External",
      "status": "Status",
      "adminStateUp": "Admin State",
      "networkSummary": "Network Summary",
      "totalNetworks": "Total Networks",
      "active": "Active",
      "down": "Down",
      "error": "Error"
    },
    // Network Details Page
    "networkDetails": {
      "title": "Network Details",
      "value": "Value",
      "incrementBy5": "Increment by 5",
      "networkInfo": "Network Information",
      "subnets": "Subnets",
      "ports": "Ports",
      "topology": "Network Topology"
    },
    // Overview Page
    "overview": {
      "overview": "OVERVIEW",
      "subnets": "SUBNETS",
      "ports": "PORTS",
      "listners": "LISTENERS",
      "pools": "POOLS",
      // Sub tabs
      "details": "DETAILS",
      "name": "Name",
      "adminState": "Admin State",
      "id": "ID",
      "projectId": "Project ID",
      "shared": "Shared",
      "externalNetworks": "External Networks",
      "MTU": "MTU"
    },
    "subnets": {
      "name": "Name",
      "networkAddress": "Network Address",
      "IPVersion": "IP Version",
      "gateWayIP": "Gateway IP"
    },
    "ports": {
      "name": "Name",
      "fixedIps": "Fixed IPs",
      "macAddress": "MAC Address",
      "attachedDevice": "Attached Device",
      "status": "Status",
      "adminState": "Admin State"
    },
    // Common Network Terms
    "common": {
      "ipAddress": "IP Address",
      "subnet": "Subnet",
      "gateway": "Gateway",
      "dns": "DNS",
      "dhcp": "DHCP",
      "vlan": "VLAN",
      "bandwidth": "Bandwidth"
    },
    "listeners": {
      "name": "Name",
      "protocol": "Protocol",
      "port": "Port",
      "operatingStatus": "Operating Status",
      "provisioningStatus": "Provisioning Status",
      "adminStateUp": "Admin State Up"
    },
    "securityGroupsListData": {
      "securityGroupName": "Name",
      "securityGroupId": "Security Group ID",
      "securityGroupDesc": "Description"
    },
    "securityGroupsViewRulesData": {
      "securityGroupRuleDirection": "Direction",
      "securityGroupEtherType": "Ether Type",
      "securityGroupIP_Protocol": "IP Protocol",
      "securityGroupPortRange": "Port Range",
      "securityGroupRemoteIpPrefix": "Remote IP Prefix",
      "securityGroupRemoteSecurity": "Remote Security",
      "securityGroupRuleDescrition": "Description"
    },
    "pools": {
      "name": "Name",
      "protocol": "Protocol",
      "algorithm": "Algorithm",
      "operatingStatus": "Operating Status",
      "provisioningStatus": "Provisioning Status",
      "adminStateUp": "Admin State Up"
    },
    //Floating IPs page
    "FloatingIps": {
      // Table columns
      "address": "IP Address",
      "description": "Description",
      "mapped_fixed_ip_address": "Mapped Fixed IP Address",
      "pool": "Pool",
      "status": "Status",
      //Table button
      "releaseFloatingIPBulkBtn": "RELEASE FLOATING IPS",
      "associateIPTableBtn": "ASSOCIATE",
      "disassociateTableBtn": "DISASSOCIATE",
      "releaseFloatingIPBtn": "Release Floating IP",
      //common button
      "cancelBtn": "CANCEL",
      // allocate IP accordion
      "floatingIpsAccordionTitle": "Allocate IP To Project",
      //buttons
      "allocateIpBtn": "ALLOCATE IP",
      //input fields
      "allocatePoolLabel": "Pool",
      "poolDescriptionLabel": "Description",
      "graphTitle": "Project Quotas - Floating IP",
      //Associate modal
      "associateModalTitle": "Manage Floating IP Associations",
      "associateModalHelperText": "Select the IP address you wish to associate with the selected instance or port.",
      "portSelectPlaceholder": "Select Port",
      //input fields
      "ipAddressLabel": "IP Address",
      "ipAddressPlaceholder": "Select an IP Address",
      "portAssociateLabel": "Port to be Associated",
      "portAssociatePlaceholder": "Select Port",
      //buttons
      "associateIPModalBtn": "ASSOCIATE",
      //Disassociate Modal
      "disassociateModalTitle": "Disassociate Confirmation",
      "DisassociateMsgPlaceholder": "Type DISASSOCIATE to confirm",
      //button
      "disassociateConfirmBtn": "CONFIRM",
      //Relase single IP Modal
      "releaseIPModalTitle": "Confirm Release Floating IP",
      //button
      "releaseIPBtn": "RELEASE",
      //Relase single IP Modal
      "releaseBulkIPModalTitle": "Confirm Release Floating IPs"
    }
  },
  "orchestration": {
    // Navigation & Breadcrumbs
    // "breadcrumb": {
    //     "network": "Network",
    //     "networkList": "Network List",
    //     "networkDetails": "Network Details",
    //     "subnets": "Subnets",
    //     "routers": "Routers"
    // },
    "resourceTypeListData": {
      "resourceType": "Type"
    },
    "resourceTypeDetailsDataFound": {
      "resourceDetailsLoadErrorDetails": "Error loading Resource Details"
    },
    "templateVersionListData": {
      "version": "Version",
      "type": "Type",
      "function": "Function",
      "description": "Description"
    }
  },
  // Storage Module Namespace
  "storage": {
    // Navigation & Breadcrumbs
    "breadcrumb": {
      "storage": "Storage",
      "volumes": "Volumes",
      "volumeList": "Volume List",
      "volumeCreate": "Create Volume",
      "volumeDetails": "Volume Details",
      "snapshots": "Snapshots"
    },
    // Page Titles
    "pageTitle": {
      "volumeList": "Volume Management",
      "volumeCreate": "Create Volume",
      "volumeDetails": "Volume Details",
      "snapshots": "Volume Snapshots"
    },
    // Volume List Page
    "volumeList": {
      "title": "Volume List",
      "createVolume": "Create Volume",
      "volumeDetails": "Volume Details",
      "noVolumesFound": "No volumes found",
      "searchVolumes": "Search volumes..."
    },
    // Volume Create Page
    "volumeCreate": {
      "title": "Create Volume",
      "volumeName": "Volume Name",
      "size": "Size (GB)",
      "description": "Description"
    },
    // Volume Details Page
    "volumeDetails": {
      "title": "Volume Details",
      "generalInfo": "General Information",
      "attachedInstances": "Attached Instances",
      "snapshots": "Snapshots"
    },
    // Volume Snapshots Page
    "volumeSnapshots": {
      "title": "Volume Snapshots",
      "createSnapshot": "Create Snapshot",
      "noSnapshotsFound": "No snapshots found"
    },
    "volumeExtend": {
      "title": "Extend Volume",
      "subTitle": "Extend The Size Of Volume",
      "volumeName": "Volume Name",
      "currentSize": "Current Size (GB)",
      "newSize": "New Size (GB)",
      "graphTitle": "Total Gibibytes",
      "extendBtn": "Extend Volume",
      "canceldBtn": "Cancel"
    },
    "manageAttachments": {
      "title": "Manage Volume Attachments",
      "subTitle": "Select Instance To Attach To.",
      "instance": "Attach to Instance *",
      "attachBtn": "Attach Volume",
      "name": "Name",
      "device": "Device"
    },
    "createVolumeType": {
      "title": "Change Volume Type",
      "name": "Volume Name",
      "type": "Type",
      "migration": "Migration Policy",
      "text1": "You may change the volume type of a volume after its creation.",
      "text2": `The "Type" selected must be different from the current volume type.`,
      "text3": `The "Migration Policy" is only used if the volume retype cannot be completed. 
            If the "Migration Policy" is "On Demand", the back end will perform volume migration. 
            Note that migration may take a significant amount of time to complete, in some cases hours.`,
      "typeBtn": "Change Volume Type"
    },
    "uploadToImage": {
      "title": "Upload Volume To Image",
      "name": "Volume Name",
      "imagename": "Image Name *",
      "diskformat": "Disk Format",
      "text1": `Upload the volume to the Image Service as an image.
                    Choose "Disk Format" for the image. 
                    The volume images are created with the QEMU disk image utility. `,
      "text2": `When the volume status is "in-use", you can use "Force" 
                    to upload the volume to an image.`
    },
    "createVolumeSnapshot": {
      "title": "Create Volume Snapshot",
      "subTitle": "From here you can create a snapshot of volume",
      "warning": `This volume is currently attached to an instance. 
                        In some cases, creating a snapshot from an attached 
                        volume can result in a corrupted snapshot.`,
      "limit": "Snapshot Limit",
      "name": "Snapshot Name",
      "description": "Description",
      "force": "(force)",
      "creatBtn": "Create Volume Snapshot"
    },
    "shareExtend": {
      "title": "Extend Share",
      "subTitle": "Extend The Size Of Share",
      "shareName": "Share Name",
      "currentSize": "Current Size (GB)",
      "newSize": "New Size (GB)",
      "graphTitle": "Total Gibibytes",
      "extendBtn": "Extend Share",
      "cancelBtn": "Cancel"
    },
    "shareSnapshot": {
      "title": "Create Share Snapshot",
      "subTitle": "Share Snapshots Are Used For Storing Share Changes And Creating Shares.",
      "shareName": "Share Name",
      "snapshotName": "Share Snapshot Name",
      "description": "Description",
      "createBtn": "Create Snapshot",
      "cancelBtn": "Cancel",
      "graphTitleTwo": "Number of Share Snapshot",
      "graphTitleOne": "Total Gibibytes"
    },
    "overview": {
      "overview": "OVERVIEW",
      //Sub Tab
      "details": "DETAILS",
      "spec": "SPEC",
      "metadata": "METADATA",
      "noSpecsData": "no specdata available",
      //Detail tab labels
      "name": "Name",
      "id": "Id",
      "description": "Discription",
      "projectId": "Project ID",
      "status": "Status",
      "volumeId": "Volume Id",
      "volumeName": "Volume Name",
      "groupSnapshotId": "Group Snapshot Id",
      "groupSnapshotName": "Group Snapshot Name",
      //Spec tab labels
      "size": "Size",
      "created": "Created",
      //METADA
      "noMetadata": "No metadata available."
    },
    "volumeSnapshotListData": {
      //Table column
      "volumeSnapshotName": "Name",
      "volumeSnapshotDesc": "Description",
      "volumeSnapshotSize": "Size",
      "volumeSnapshotStatus": "Status",
      "volumeSnapshotGroupSnapName": "Group Snapshot",
      "volumeSnapshotVolumeSnapName": "Volume Name",
      "bulkDeleteBtnLabel": "DELETE VOLUME TYPE",
      "volumeSnapshotEditModal": {
        "title": "Edit Snapshot",
        "helperText": " Modify The Name And Description Of A Snapshot.",
        //labels
        "snapshotNameLabel": "Snapshot Name",
        "snapshotDescLabel": "Description",
        "saveBtnLabel": "SAVE CHANGES"
      }
    },
    "volumeSnapshotListDetails": {
      "mainTabOverview": "Overview",
      "subTabDetails": "Details",
      "subTabSpec": "Spec",
      "subTabMetaData": "Metadata"
    },
    // Volume Snapshots Page
    "volumeSnapshotActionMenu": {
      "action1": "Launch as instance",
      "action2": "Edit Snapshot",
      "action3": "Delete Volume snapshots",
      "action4": "Update Metadata"
    },
    "groupSnapshotListDetails": {
      "mainTabOverview": "OVERVIEW",
      "subTabDetails": "DETAILS",
      "subTabSpec": "SNAPSHOT VOLUME TYPES",
      "subTabMetaData": "SNAPSHOT VOLUMES"
    },
    "volumeSnapNoDataFound": {
      "volumeSnapNoMetaData": "No Metadata Found",
      "VolumeSnapshotLoadErrorDetails": "Error loading snapshot details"
    },
    "volume_groups": {
      "details": "DETAILS",
      "volumeTypes": "VOLUME TYPES",
      "volumes": "VOLUMES",
      "groupsSummary": "Groups Summary",
      "totalGroups": "Total Groups",
      "name": "Name",
      "id": "ID",
      "status": "Status",
      "description": "Description",
      "groupType": "Group Type",
      "az": "Availability Zone",
      "replicationStatus": "Replication Status",
      "created": "Created"
    },
    "shares": {
      "listingTable": {
        "name": "Name",
        "description": "Description",
        "metadata": "Metadata",
        "size": "Size",
        "status": "Status",
        "protocol": "Protocol",
        "visibility": "Visibility",
        "shareNetwork": "Share Network",
        "shareGroup": "Share Group",
        "actions": "Actions"
      },
      "actionButtons": {
        "extendShare": "Extend Share",
        "revertShare": "Revert Share",
        "createShareSnapshot": "Create Share Snapshot",
        "manageRules": "Manage Rules",
        "editShareMetadata": "Edit Share Metadata",
        "deleteShare": "Delete Share"
      },
      "overviewDetails": {
        //Main Tabs
        "overview": "OVERVIEW",
        "details": "DETAILS",
        "accessRules": "ACCESS RULES",
        "metadata": "METADATA",
        //Sub Fields
        "name": "Name",
        "id": "ID",
        "status": "Status",
        "exportLocations": "Export Locations",
        "visibility": "Visibility",
        "availabilityZone": "Availability Zone",
        "size": "Size",
        "protocol": "Protocol",
        "shareType": "Share Type",
        "shareNetwork": "Share Network",
        "mountSnapshotSupport": "Mount Snapshot Support",
        "created": "Created",
        "taskState": "Task State"
      },
      "accessRules": {
        "accessTo": "Access to",
        "accessLevel": "Access Level",
        "status": "Status",
        "accessKey": "Access Key",
        "createdAt": "Created At",
        "updatedAt": "Updated At"
      }
    },
    //alpha file storage
    // Security Services Page
    "security_services": {
      // table columns
      "name": "Name",
      "dnsIP": "DNS IP",
      "server": "Server",
      "server_name": "Authentication / AD server Name",
      "domain": "Domain",
      "user": "User",
      //table buttons
      "muiltipleDelBtn": "DELETE SECURITY SERVICES",
      "editRowBtn": "EDIT SECURITY SERVICES",
      "rowActionBtn": "Delete Security Services",
      //accordion
      "accordionTitle": "Create Security Services",
      "accordionEditTitle": "Edit Security Services",
      "createDescription": "Description",
      "createType": "Type",
      "accordionInsideTitle": "User Details",
      "userPlaceholder": "Add Username here",
      "pwd": "Password",
      "confirmPwd": "Confirm Password",
      "PwdPlaceholder": "Add Password here"
    },
    "share_group_snapshot": {
      "muiltipleDelBtn": "DELETE SHARE GROUP SNAPSHOT"
    }
  },
  "backup": {
    "overview": {
      //main tab
      "overview": "OVERVIEW",
      "snapshot": "SNAPSHOT",
      "fileSearch": "FILE SEARCH",
      //sub tab
      "workloadDetails": "WORKLOAD DETAILS",
      "instanceDetails": "INSTANCE DETAILS",
      "snapshotDetails": "SNAPSHOT DETAILS",
      "retentionPolicy": "RETENTION POLICY",
      "miscellaneous": "MISCELLANEOUS",
      "name": "Name",
      "qemu_configured": "QEMU Configured",
      "id": "ID"
    },
    "snapshot": {
      "restore_details": {
        //sub tab heading
        "restore_details": "Restore Details",
        "instance_details": "Instance Details",
        "miscellaneous_details": "Miscellaneous"
      }
    },
    "fileSearch": {
      "createdAt": "Created At",
      "snashotId": "Snapshot ID",
      "name": "Name",
      "type": "Type",
      "size": "Size",
      "description": "Description"
    }
  }
};
const LabelKeyConfig$2 = {
  // Étiquettes communes utilisées dans TOUS les modules (universelles)
  "common": {
    "actions": "Actions",
    "status": "État",
    "age": "Âge",
    "running": "En cours",
    "blocked": "Bloqué",
    "failed": "Échoué",
    "action1": "Action 1",
    "action2": "Action 2",
    "action3": "Action 3",
    "action4": "Action 4",
    "save": "Enregistrer",
    "cancel": "Annuler",
    "delete": "Supprimer",
    "edit": "Modifier",
    "create": "Créer",
    "update": "Mettre à jour",
    "refresh": "Actualiser",
    "back": "Retour"
  },
  // Espace de noms des composants du système de conception
  "designSystem": {
    // Composant d'en-tête ECP
    "header": {
      // Éléments du menu principal
      "dashboard": "Tableau de bord",
      "compute": "Calcul",
      "storage": "Stockage",
      "containerInfra": "Infra Conteneurs",
      "network": "Réseau",
      "orchestration": "Orchestration",
      "share": "Partager",
      "backups": "Sauvegardes",
      "identityAccess": "Identité et Accès",
      // Sous-menu Calcul
      "instance": "Instance",
      "instanceDescription": "Lancer et gérer une machine virtuelle.",
      "image": "Image",
      "imageDescription": "Créer et gérer une machine virtuelle.",
      "keyPair": "Paire de Clés",
      "keyPairDescription": "Gérer les paires de clés SSH.",
      "serverGroups": "Groupes de Serveurs",
      "serverGroupsDescription": "Organiser et gérer les groupes de serveurs.",
      // Sous-menu Stockage
      "containers": "Conteneurs",
      "containersDescription": "Gérer et allouer le stockage.",
      // Sous-menu Infra Conteneurs
      "clusters": "Clusters",
      "clustersTemplates": "Modèles de Clusters",
      // Sous-menu Réseau
      "networks": "Réseaux",
      "securityGroups": "Groupes de Sécurité",
      "routers": "Routeurs",
      "loadBalancers": "Équilibreurs de Charge",
      "floatingIps": "IPs Flottantes",
      "trunks": "Troncs",
      // Sous-menu Orchestration
      "stacks": "Piles",
      "resourceTypes": "Types de Ressources",
      "templateVersions": "Versions de Modèles",
      "templatesGenerator": "Générateur de Modèles",
      // Sous-menu Partager
      "shares": "Partages",
      "shareSnapshots": "Instantanés de Partages",
      "shareServices": "Services de Partages",
      "shareGroups": "Groupes de Partages",
      "shareGroupsSnapshots": "Instantanés de Groupes de Partages",
      // Sous-menu Sauvegardes
      "workLoads": "Charges de Travail",
      "setting": "Paramètres",
      // Sous-menu Identité et Accès
      "projects": "Projets",
      "applicationCredentials": "Identifiants d'Application",
      // Éléments d'interface
      "selectProject": "Sélectionner un Projet",
      "search": "Rechercher",
      "accountSettings": "Paramètres du compte",
      "region": "RÉGION",
      "regionValue": "USA-Nord",
      "domain": "DOMAINE",
      "domainValue": "Portail-DEV",
      "userSettings": "Paramètres Utilisateur",
      "help": "Aide",
      "alphaRcFile": "Fichier Alpha RC",
      "logout": "Déconnexion"
    }
  },
  // Espace de noms du module Calcul
  "compute": {
    // Étiquettes de navigation et fil d'Ariane
    "breadcrumb": {
      "compute": "Calcul",
      "instance": "Instance",
      "serverGroups": "Groupes de Serveurs"
    },
    // Titres de pages
    "pageTitle": {
      "instanceListTitle": "Instance",
      "serverGroupsTitle": "Groupes de Serveurs",
      "instanceDetailsTitle": "Détails de l'Instance",
      "createInstanceTitle": "Créer une Instance",
      "consoleTitle": "Console",
      "logTitle": "Journal",
      "actionLogTitle": "Journal d'Action",
      "overviewTitle": "Aperçu",
      "interfaceTitle": "Interface"
    },
    // Page Groupes de Serveurs
    "serverGroups": {
      // Colonnes du tableau
      "name": "Nom",
      "id": "ID",
      "policy": "Politique",
      // Étiquettes de formulaire
      "createServerGroup": "Créer un Groupe de Serveurs",
      "serverGroupName": "Nom du Groupe de Serveurs",
      // Options de politique
      "affinity": "Affinité",
      "antiAffinity": "Anti-Affinité"
    },
    // Page Création d'Instance
    "instanceCreate": {
      "createCompute": "Créer un calcul",
      "firstName": "Prénom",
      "lastName": "Nom de famille",
      "submit": "Soumettre"
    },
    // Page Détails de l'Instance
    "instanceDetails": {
      "name": "Nom",
      "incrementBy5": "Incrémenter de 5"
    },
    // Page Console
    "console": {
      "console": "Console",
      "fullConsole": "Console Complète",
      "openFullConsole": "Ouvrir la Console Complète"
    },
    // Page Journal
    "log": {
      "log": "Journal",
      "fullLog": "Journal Complet",
      "openFullLog": "Ouvrir le Journal Complet",
      "instanceConsoleLog": "Journal de Console d'Instance",
      "lines": "Lignes",
      "goToFullLog": "ALLER AU JOURNAL COMPLET",
      "back": "Retour"
    },
    // Page Journal d'Action
    "actionLog": {
      "actionLog": "Journal d'Action",
      "requestedId": "ID Demandé",
      "action": "Action",
      "startTime": "Heure de Début",
      "user": "Utilisateur",
      "message": "Message"
    },
    // Page Aperçu
    "overview": {
      "overview": "APERÇU",
      "interfaces": "INTERFACES",
      "log": "JOURNAL",
      "console": "CONSOLE",
      "actionLog": "JOURNAL D'ACTION",
      "moreActions": "PLUS D'ACTIONS",
      // Sous-onglets
      "details": "DÉTAILS",
      "specs": "SPÉCIFICATIONS",
      "ipAddress": "ADRESSE IP",
      "securityGroups": "GROUPES DE SÉCURITÉ",
      "metadata": "MÉTADONNÉES",
      "volumeAttached": "VOLUME ATTACHÉ",
      // Étiquettes de tableau - Onglet Détails
      "name": "Nom",
      "id": "ID",
      "description": "Description",
      "projectId": "ID du Projet",
      "availabilityZone": "Zone de Disponibilité",
      "createdAt": "Créé le",
      "locked": "Verrouillé",
      // Étiquettes de tableau - Onglet Spécifications
      "flavorName": "Nom de la Saveur",
      "ram": "RAM",
      "disk": "Disque",
      "vcpus": "vCPUs",
      // Éléments de menu
      "selectEdit": "Sélectionner Modifier",
      "selectDelete": "Sélectionner Supprimer",
      "selectShare": "Sélectionner Partager",
      // Messages
      "noSpecsData": "Aucune donnée de spécification disponible.",
      "noIpsFound": "Aucune IP trouvée.",
      "noSecurityGroups": "Aucun groupe de sécurité trouvé.",
      "noMetadata": "Aucune métadonnée disponible.",
      "noVolumesAttached": "Aucun volume attaché.",
      "volume": "Volume"
    },
    // Page Interface
    "interface": {
      "interface": "Interface",
      "networkInterface": "Interface Réseau",
      "name": "Nom",
      "network": "Réseau",
      "fixedIps": "IPs Fixes",
      "ipAddress": "Adresse IP",
      "macAddress": "Adresse MAC",
      "state": "État",
      "networkType": "Type de Réseau",
      "adminState": "État Admin"
    },
    // Étiquettes spécifiques à la page Liste d'Instances
    "instanceList": {
      // En-têtes de colonnes du tableau
      "instanceName": "Nom de l'Instance",
      "imageName": "Nom de l'Image",
      "ipAddress": "Adresse IP",
      "flavor": "Saveur",
      "keyPair": "Paire de Clés",
      "availableZone": "Zone Disponible",
      "task": "Tâche",
      "powerState": "État d'Alimentation",
      // Étiquettes du tableau de bord
      "instancesDashboard": "Tableau de Bord des Instances",
      "totalInstances": "Instances Totales",
      // Boutons
      "launchInstance": "LANCER UNE INSTANCE"
    }
  },
  // Espace de noms du module Portail
  "portal": {
    // Navigation et fil d'Ariane
    "breadcrumb": {
      "portal": "Portail",
      "dashboard": "Tableau de Bord"
    },
    // Titres de pages
    "pageTitle": {
      "dashboard": "Tableau de Bord",
      "login": "Connexion",
      "welcome": "Bienvenue sur le Portail ECP"
    },
    // Page de Connexion
    "login": {
      "title": "Connexion",
      "domain": "Domaine",
      "username": "Nom d'Utilisateur",
      "password": "Mot de Passe",
      "loginButton": "Se Connecter",
      "loginError": "Identifiants invalides. Veuillez réessayer.",
      "domainValidationError": "Entrez des caractères d'entrée valides a-zA-Z0-9@._-",
      "usernameValidationError": "Entrez des caractères d'entrée valides a-zA-Z0-9@._-",
      "passwordValidationError": "Entrez des caractères d'entrée valides a-zA-Z0-9@._-"
    },
    // Page Tableau de Bord
    "dashboard": {
      "title": "Bientôt Disponible !!",
      "subtitle": "Travail en Cours",
      "message": "Quelque chose d'excitant est en construction ! Restez connectés — nous l'annoncerons bientôt.",
      "goHome": "Aller à l'Accueil"
    },
    // Page Non Trouvée
    "notFound": {
      "title": "Bientôt Disponible !!",
      "subtitle": "Travail en Cours",
      "message": "Quelque chose d'excitant est en construction ! Restez connectés — nous l'annoncerons bientôt.",
      "goHome": "Aller à l'Accueil"
    },
    // Navigation d'En-tête
    "header": {
      "dashboard": "Tableau de Bord",
      "logout": "Déconnexion"
    }
  },
  // Espace de noms du module Identité
  "identity": {
    // Navigation et fil d'Ariane
    "breadcrumb": {
      "identity": "Identité",
      "identityList": "Liste d'Identités",
      "identityDetails": "Détails d'Identité",
      "profile": "Profil",
      "profileDetails": "Détails du Profil"
    },
    // Titres de pages
    "pageTitle": {
      "identityList": "Gestion des Identités",
      "identityDetails": "Détails d'Identité",
      "profileDetails": "Détails du Profil",
      "dashboard": "Tableau de Bord Identité"
    },
    // Page Liste d'Identités
    "identityList": {
      "title": "Liste d'Identités",
      "identityDetails": "Détails d'Identité",
      "noIdentitiesFound": "Aucune identité trouvée",
      "createIdentity": "Créer une Identité",
      "searchIdentities": "Rechercher des identités..."
    },
    // Page Détails d'Identité
    "identityDetails": {
      "title": "Détails d'Identité",
      "value": "Valeur",
      "incrementBy5": "Incrémenter de 5",
      "generalInfo": "Informations Générales",
      "permissions": "Autorisations",
      "roles": "Rôles"
    },
    // Page Détails du Profil
    "profileDetails": {
      "title": "Détails du Profil",
      "personalInfo": "Informations Personnelles",
      "preferences": "Préférences",
      "securitySettings": "Paramètres de Sécurité"
    }
  },
  // Espace de noms du module Réseau  
  "network": {
    // Navigation et fil d'Ariane
    "breadcrumb": {
      "network": "Réseau",
      "networkList": "Liste des Réseaux",
      "networkDetails": "Détails du Réseau",
      "subnets": "Sous-réseaux",
      "routers": "Routeurs"
    },
    // Titres de pages
    "pageTitle": {
      "networkList": "Gestion des Réseaux",
      "networkDetails": "Détails du Réseau",
      "dashboard": "Tableau de Bord Réseau"
    },
    // Page Liste des Réseaux
    "networkList": {
      "title": "Liste des Réseaux",
      "networkDetails": "Détails du Réseau",
      "noNetworksFound": "Aucun réseau trouvé",
      "createNetwork": "Créer un Réseau",
      "searchNetworks": "Rechercher des réseaux..."
    },
    // Page Détails du Réseau
    "networkDetails": {
      "title": "Détails du Réseau",
      "value": "Valeur",
      "incrementBy5": "Incrémenter de 5",
      "networkInfo": "Informations Réseau",
      "subnets": "Sous-réseaux",
      "ports": "Ports",
      "topology": "Topologie Réseau"
    },
    // Termes Réseau Communs
    "common": {
      "ipAddress": "Adresse IP",
      "subnet": "Sous-réseau",
      "gateway": "Passerelle",
      "dns": "DNS",
      "dhcp": "DHCP",
      "vlan": "VLAN",
      "bandwidth": "Bande Passante"
    }
  }
};
const LabelKeyConfig$1 = {
  "common": {
    "actions": "Acciones",
    "status": "Estado",
    "age": "Edad",
    "running": "En ejecución",
    "blocked": "Bloqueado",
    "failed": "Fallido",
    "action1": "Acción 1",
    "action2": "Acción 2",
    "action3": "Acción 3",
    "action4": "Acción 4",
    "save": "Guardar",
    "cancel": "Cancelar",
    "delete": "Eliminar",
    "edit": "Editar",
    "create": "Crear",
    "update": "Actualizar",
    "refresh": "Actualizar",
    "back": "Atrás"
  },
  "designSystem": {
    "header": {
      "dashboard": "Panel de Control",
      "compute": "Computación",
      "storage": "Almacenamiento",
      "containerInfra": "Infraestructura de Contenedores",
      "network": "Red",
      "orchestration": "Orquestación",
      "share": "Compartir",
      "backups": "Respaldos",
      "identityAccess": "Identidad y Acceso",
      "instance": "Instancia",
      "instanceDescription": "Lanzar y gestionar máquina virtual.",
      "image": "Imagen",
      "imageDescription": "Crear y gestionar máquina virtual.",
      "keyPair": "Par de Claves",
      "keyPairDescription": "Gestionar pares de claves SSH.",
      "serverGroups": "Grupos de Servidores",
      "serverGroupsDescription": "Organizar y gestionar grupos de servidores.",
      "containers": "Contenedores",
      "containersDescription": "Gestionar y asignar almacenamiento.",
      "clusters": "Clústeres",
      "clustersTemplates": "Plantillas de Clústeres",
      "networks": "Redes",
      "securityGroups": "Grupos de Seguridad",
      "routers": "Enrutadores",
      "loadBalancers": "Balanceadores de Carga",
      "floatingIps": "IPs Flotantes",
      "trunks": "Troncales",
      "stacks": "Pilas",
      "resourceTypes": "Tipos de Recursos",
      "templateVersions": "Versiones de Plantillas",
      "templatesGenerator": "Generador de Plantillas",
      "shares": "Recursos Compartidos",
      "shareSnapshots": "Instantáneas Compartidas",
      "shareServices": "Servicios Compartidos",
      "shareGroups": "Grupos Compartidos",
      "shareGroupsSnapshots": "Instantáneas de Grupos Compartidos",
      "workLoads": "Cargas de Trabajo",
      "setting": "Configuración",
      "projects": "Proyectos",
      "applicationCredentials": "Credenciales de Aplicación",
      "selectProject": "Seleccionar Proyecto",
      "search": "Buscar",
      "accountSettings": "Configuración de cuenta",
      "region": "REGIÓN",
      "regionValue": "EE.UU.-Norte",
      "domain": "DOMINIO",
      "domainValue": "Portal-DEV",
      "userSettings": "Configuración de Usuario",
      "help": "Ayuda",
      "alphaRcFile": "Archivo Alpha RC",
      "logout": "Cerrar Sesión"
    }
  },
  "compute": {
    "breadcrumb": {
      "compute": "Computación",
      "instance": "Instancia",
      "serverGroups": "Grupos de Servidores"
    },
    "pageTitle": {
      "instanceListTitle": "Instancia",
      "serverGroupsTitle": "Grupos de Servidores",
      "instanceDetailsTitle": "Detalles de Instancia",
      "createInstanceTitle": "Crear Instancia",
      "consoleTitle": "Consola",
      "logTitle": "Registro",
      "actionLogTitle": "Registro de Acciones",
      "overviewTitle": "Resumen",
      "interfaceTitle": "Interfaz"
    },
    "serverGroups": {
      "name": "Nombre",
      "id": "ID",
      "policy": "Política",
      "createServerGroup": "Crear Grupo de Servidores",
      "serverGroupName": "Nombre del Grupo de Servidores",
      "affinity": "Afinidad",
      "antiAffinity": "Anti-Afinidad"
    },
    "instanceCreate": {
      "createCompute": "Crear computación",
      "firstName": "Nombre",
      "lastName": "Apellido",
      "submit": "Enviar"
    },
    "instanceDetails": {
      "name": "Nombre",
      "incrementBy5": "Incrementar en 5"
    },
    "console": {
      "console": "Consola",
      "fullConsole": "Consola Completa",
      "openFullConsole": "Abrir Consola Completa"
    },
    "log": {
      "log": "Registro",
      "fullLog": "Registro Completo",
      "openFullLog": "Abrir Registro Completo",
      "instanceConsoleLog": "Registro de Consola de Instancia",
      "lines": "Líneas",
      "goToFullLog": "IR AL REGISTRO COMPLETO",
      "back": "Atrás"
    },
    "actionLog": {
      "actionLog": "Registro de Acciones",
      "requestedId": "ID Solicitado",
      "action": "Acción",
      "startTime": "Hora de Inicio",
      "user": "Usuario",
      "message": "Mensaje"
    },
    "overview": {
      "overview": "RESUMEN",
      "interfaces": "INTERFACES",
      "log": "REGISTRO",
      "console": "CONSOLA",
      "actionLog": "REGISTRO DE ACCIONES",
      "moreActions": "MÁS ACCIONES",
      "details": "DETALLES",
      "specs": "ESPECIFICACIONES",
      "ipAddress": "DIRECCIÓN IP",
      "securityGroups": "GRUPOS DE SEGURIDAD",
      "metadata": "METADATOS",
      "volumeAttached": "VOLUMEN ADJUNTO",
      "name": "Nombre",
      "id": "ID",
      "description": "Descripción",
      "projectId": "ID del Proyecto",
      "availabilityZone": "Zona de Disponibilidad",
      "createdAt": "Creado en",
      "locked": "Bloqueado",
      "flavorName": "Nombre del Tipo",
      "ram": "RAM",
      "disk": "Disco",
      "vcpus": "vCPUs",
      "selectEdit": "Seleccionar Editar",
      "selectDelete": "Seleccionar Eliminar",
      "selectShare": "Seleccionar Compartir",
      "noSpecsData": "No hay datos de especificaciones disponibles.",
      "noIpsFound": "No se encontraron IPs.",
      "noSecurityGroups": "No se encontraron grupos de seguridad.",
      "noMetadata": "No hay metadatos disponibles.",
      "noVolumesAttached": "No hay volúmenes adjuntos.",
      "volume": "Volumen"
    },
    "interface": {
      "interface": "Interfaz",
      "networkInterface": "Interfaz de Red",
      "name": "Nombre",
      "network": "Red",
      "fixedIps": "IPs Fijas",
      "ipAddress": "Dirección IP",
      "macAddress": "Dirección MAC",
      "state": "Estado",
      "networkType": "Tipo de Red",
      "adminState": "Estado Admin"
    },
    "instanceList": {
      "instanceName": "Nombre de Instancia",
      "imageName": "Nombre de Imagen",
      "ipAddress": "Dirección IP",
      "flavor": "Tipo",
      "keyPair": "Par de Claves",
      "availableZone": "Zona Disponible",
      "task": "Tarea",
      "powerState": "Estado de Energía",
      "instancesDashboard": "Panel de Instancias",
      "totalInstances": "Instancias Totales",
      "launchInstance": "LANZAR INSTANCIA"
    }
  },
  "portal": {
    "breadcrumb": {
      "portal": "Portal",
      "dashboard": "Panel de Control"
    },
    "pageTitle": {
      "dashboard": "Panel de Control",
      "login": "Iniciar Sesión",
      "welcome": "Bienvenido al Portal ECP"
    },
    "login": {
      "title": "Iniciar Sesión",
      "domain": "Dominio",
      "username": "Nombre de Usuario",
      "password": "Contraseña",
      "loginButton": "Iniciar Sesión",
      "loginError": "Credenciales inválidas. Por favor intente nuevamente.",
      "domainValidationError": "Ingrese caracteres válidos a-zA-Z0-9@._-",
      "usernameValidationError": "Ingrese caracteres válidos a-zA-Z0-9@._-",
      "passwordValidationError": "Ingrese caracteres válidos a-zA-Z0-9@._-"
    },
    "dashboard": {
      "title": "¡Próximamente!",
      "subtitle": "Trabajo en Progreso",
      "message": "¡Algo emocionante se está construyendo! Mantente atento — lo anunciaremos pronto.",
      "goHome": "Ir al Inicio"
    },
    "notFound": {
      "title": "¡Próximamente!",
      "subtitle": "Trabajo en Progreso",
      "message": "¡Algo emocionante se está construyendo! Mantente atento — lo anunciaremos pronto.",
      "goHome": "Ir al Inicio"
    },
    "header": {
      "dashboard": "Panel de Control",
      "logout": "Cerrar Sesión"
    }
  },
  "identity": {
    "breadcrumb": {
      "identity": "Identidad",
      "identityList": "Lista de Identidades",
      "identityDetails": "Detalles de Identidad",
      "profile": "Perfil",
      "profileDetails": "Detalles del Perfil"
    },
    "pageTitle": {
      "identityList": "Gestión de Identidades",
      "identityDetails": "Detalles de Identidad",
      "profileDetails": "Detalles del Perfil",
      "dashboard": "Panel de Identidad"
    },
    "identityList": {
      "title": "Lista de Identidades",
      "identityDetails": "Detalles de Identidad",
      "noIdentitiesFound": "No se encontraron identidades",
      "createIdentity": "Crear Identidad",
      "searchIdentities": "Buscar identidades..."
    },
    "identityDetails": {
      "title": "Detalles de Identidad",
      "value": "Valor",
      "incrementBy5": "Incrementar en 5",
      "generalInfo": "Información General",
      "permissions": "Permisos",
      "roles": "Roles"
    },
    "profileDetails": {
      "title": "Detalles del Perfil",
      "personalInfo": "Información Personal",
      "preferences": "Preferencias",
      "securitySettings": "Configuración de Seguridad"
    }
  },
  "network": {
    "breadcrumb": {
      "network": "Red",
      "networkList": "Lista de Redes",
      "networkDetails": "Detalles de Red",
      "subnets": "Subredes",
      "routers": "Enrutadores"
    },
    "pageTitle": {
      "networkList": "Gestión de Redes",
      "networkDetails": "Detalles de Red",
      "dashboard": "Panel de Red"
    },
    "networkList": {
      "title": "Lista de Redes",
      "networkDetails": "Detalles de Red",
      "noNetworksFound": "No se encontraron redes",
      "createNetwork": "Crear Red",
      "searchNetworks": "Buscar redes..."
    },
    "networkDetails": {
      "title": "Detalles de Red",
      "value": "Valor",
      "incrementBy5": "Incrementar en 5",
      "networkInfo": "Información de Red",
      "subnets": "Subredes",
      "ports": "Puertos",
      "topology": "Topología de Red"
    },
    "common": {
      "ipAddress": "Dirección IP",
      "subnet": "Subred",
      "gateway": "Puerta de Enlace",
      "dns": "DNS",
      "dhcp": "DHCP",
      "vlan": "VLAN",
      "bandwidth": "Ancho de Banda"
    }
  }
};
const LabelKeyConfig = {
  "common": {
    "actions": "क्रियाएं",
    "status": "स्थिति",
    "age": "आयु",
    "running": "चल रहा है",
    "blocked": "अवरुद्ध",
    "failed": "असफल",
    "action1": "क्रिया 1",
    "action2": "क्रिया 2",
    "action3": "क्रिया 3",
    "action4": "क्रिया 4",
    "save": "सहेजें",
    "cancel": "रद्द करें",
    "delete": "हटाएं",
    "edit": "संपादित करें",
    "create": "बनाएं",
    "update": "अपडेट करें",
    "refresh": "ताज़ा करें",
    "back": "वापस"
  },
  "designSystem": {
    "header": {
      "dashboard": "डैशबोर्ड",
      "compute": "कंप्यूट",
      "storage": "स्टोरेज",
      "containerInfra": "कंटेनर इंफ्रा",
      "network": "नेटवर्क",
      "orchestration": "ऑर्केस्ट्रेशन",
      "share": "साझा करें",
      "backups": "बैकअप",
      "identityAccess": "पहचान और पहुंच",
      "instance": "इंस्टेंस",
      "instanceDescription": "वर्चुअल मशीन लॉन्च और प्रबंधित करें।",
      "image": "इमेज",
      "imageDescription": "वर्चुअल मशीन बनाएं और प्रबंधित करें।",
      "keyPair": "कुंजी जोड़ी",
      "keyPairDescription": "SSH कुंजी जोड़ियों का प्रबंधन करें।",
      "serverGroups": "सर्वर समूह",
      "serverGroupsDescription": "सर्वर समूहों को व्यवस्थित और प्रबंधित करें।",
      "containers": "कंटेनर",
      "containersDescription": "स्टोरेज का प्रबंधन और आवंटन करें।",
      "clusters": "क्लस्टर",
      "clustersTemplates": "क्लस्टर टेम्प्लेट",
      "networks": "नेटवर्क",
      "securityGroups": "सुरक्षा समूह",
      "routers": "राउटर",
      "loadBalancers": "लोड बैलेंसर",
      "floatingIps": "फ़्लोटिंग आईपी",
      "trunks": "ट्रंक",
      "stacks": "स्टैक",
      "resourceTypes": "संसाधन प्रकार",
      "templateVersions": "टेम्प्लेट संस्करण",
      "templatesGenerator": "टेम्प्लेट जेनरेटर",
      "shares": "साझाकरण",
      "shareSnapshots": "साझा स्नैपशॉट",
      "shareServices": "साझा सेवाएं",
      "shareGroups": "साझा समूह",
      "shareGroupsSnapshots": "साझा समूह स्नैपशॉट",
      "workLoads": "वर्कलोड",
      "setting": "सेटिंग",
      "projects": "प्रोजेक्ट",
      "applicationCredentials": "एप्लिकेशन क्रेडेंशियल",
      "selectProject": "प्रोजेक्ट चुनें",
      "search": "खोजें",
      "accountSettings": "खाता सेटिंग्स",
      "region": "क्षेत्र",
      "regionValue": "यूएसए-उत्तर",
      "domain": "डोमेन",
      "domainValue": "डेव-पोर्टल",
      "userSettings": "उपयोगकर्ता सेटिंग्स",
      "help": "सहायता",
      "alphaRcFile": "अल्फा आरसी फ़ाइल",
      "logout": "लॉगआउट"
    }
  },
  "compute": {
    "breadcrumb": {
      "compute": "कंप्यूट",
      "instance": "इंस्टेंस",
      "serverGroups": "सर्वर समूह"
    },
    "pageTitle": {
      "instanceListTitle": "इंस्टेंस",
      "serverGroupsTitle": "सर्वर समूह",
      "instanceDetailsTitle": "इंस्टेंस विवरण",
      "createInstanceTitle": "इंस्टेंस बनाएं",
      "consoleTitle": "कंसोल",
      "logTitle": "लॉग",
      "actionLogTitle": "एक्शन लॉग",
      "overviewTitle": "अवलोकन",
      "interfaceTitle": "इंटरफेस"
    },
    "serverGroups": {
      "name": "नाम",
      "id": "आईडी",
      "policy": "नीति",
      "createServerGroup": "सर्वर समूह बनाएं",
      "serverGroupName": "सर्वर समूह का नाम",
      "affinity": "आकर्षण",
      "antiAffinity": "विरोधी आकर्षण"
    },
    "instanceCreate": {
      "createCompute": "कंप्यूट बनाएं",
      "firstName": "पहला नाम",
      "lastName": "अंतिम नाम",
      "submit": "सबमिट करें"
    },
    "instanceDetails": {
      "name": "नाम",
      "incrementBy5": "5 से बढ़ाएं"
    },
    "console": {
      "console": "कंसोल",
      "fullConsole": "पूरा कंसोल",
      "openFullConsole": "पूरा कंसोल खोलें"
    },
    "log": {
      "log": "लॉग",
      "fullLog": "पूरा लॉग",
      "openFullLog": "पूरा लॉग खोलें",
      "instanceConsoleLog": "इंस्टेंस कंसोल लॉग",
      "lines": "लाइनें",
      "goToFullLog": "पूरा लॉग देखें",
      "back": "वापस"
    },
    "actionLog": {
      "actionLog": "एक्शन लॉग",
      "requestedId": "अनुरोधित आईडी",
      "action": "क्रिया",
      "startTime": "प्रारंभ समय",
      "user": "उपयोगकर्ता",
      "message": "संदेश"
    },
    "overview": {
      "overview": "अवलोकन",
      "interfaces": "इंटरफेस",
      "log": "लॉग",
      "console": "कंसोल",
      "actionLog": "एक्शन लॉग",
      "moreActions": "अधिक क्रियाएं",
      "details": "विवरण",
      "specs": "विनिर्देश",
      "ipAddress": "आईपी पता",
      "securityGroups": "सुरक्षा समूह",
      "metadata": "मेटाडेटा",
      "volumeAttached": "जुड़ा हुआ वॉल्यूम",
      "name": "नाम",
      "id": "आईडी",
      "description": "विवरण",
      "projectId": "प्रोजेक्ट आईडी",
      "availabilityZone": "उपलब्धता क्षेत्र",
      "createdAt": "बनाया गया",
      "locked": "लॉक किया गया",
      "flavorName": "फ्लेवर का नाम",
      "ram": "रैम",
      "disk": "डिस्क",
      "vcpus": "वर्चुअल सीपीयू",
      "selectEdit": "संपादन चुनें",
      "selectDelete": "हटाना चुनें",
      "selectShare": "साझा करना चुनें",
      "noSpecsData": "कोई विनिर्देश डेटा उपलब्ध नहीं।",
      "noIpsFound": "कोई आईपी नहीं मिला।",
      "noSecurityGroups": "कोई सुरक्षा समूह नहीं मिला।",
      "noMetadata": "कोई मेटाडेटा उपलब्ध नहीं।",
      "noVolumesAttached": "कोई वॉल्यूम जुड़ा नहीं।",
      "volume": "वॉल्यूम"
    },
    "interface": {
      "interface": "इंटरफेस",
      "networkInterface": "नेटवर्क इंटरफेस",
      "name": "नाम",
      "network": "नेटवर्क",
      "fixedIps": "निश्चित आईपी",
      "ipAddress": "आईपी पता",
      "macAddress": "मैक पता",
      "state": "स्थिति",
      "networkType": "नेटवर्क प्रकार",
      "adminState": "एडमिन स्थिति"
    },
    "instanceList": {
      "instanceName": "इंस्टेंस का नाम",
      "imageName": "इमेज का नाम",
      "ipAddress": "आईपी पता",
      "flavor": "फ्लेवर",
      "keyPair": "कुंजी जोड़ी",
      "availableZone": "उपलब्ध क्षेत्र",
      "task": "कार्य",
      "powerState": "पावर स्थिति",
      "instancesDashboard": "इंस्टेंस डैशबोर्ड",
      "totalInstances": "कुल इंस्टेंस",
      "launchInstance": "इंस्टेंस लॉन्च करें"
    }
  },
  "portal": {
    "breadcrumb": {
      "portal": "पोर्टल",
      "dashboard": "डैशबोर्ड"
    },
    "pageTitle": {
      "dashboard": "डैशबोर्ड",
      "login": "लॉगिन",
      "welcome": "ईसीपी पोर्टल में आपका स्वागत है"
    },
    "login": {
      "title": "लॉगिन",
      "domain": "डोमेन",
      "username": "उपयोगकर्ता नाम",
      "password": "पासवर्ड",
      "loginButton": "लॉगिन",
      "loginError": "अमान्य क्रेडेंशियल। कृपया फिर से प्रयास करें।",
      "domainValidationError": "मान्य इनपुट वर्ण a-zA-Z0-9@._- दर्ज करें",
      "usernameValidationError": "मान्य इनपुट वर्ण a-zA-Z0-9@._- दर्ज करें",
      "passwordValidationError": "मान्य इनपुट वर्ण a-zA-Z0-9@._- दर्ज करें"
    },
    "dashboard": {
      "title": "जल्द आ रहा है!!",
      "subtitle": "कार्य प्रगति पर है",
      "message": "कुछ रोमांचक बनाया जा रहा है! धैर्य रखें — हम जल्द ही इसकी घोषणा करेंगे।",
      "goHome": "होम पर जाएं"
    },
    "notFound": {
      "title": "जल्द आ रहा है!!",
      "subtitle": "कार्य प्रगति पर है",
      "message": "कुछ रोमांचक बनाया जा रहा है! धैर्य रखें — हम जल्द ही इसकी घोषणा करेंगे।",
      "goHome": "होम पर जाएं"
    },
    "header": {
      "dashboard": "डैशबोर्ड",
      "logout": "लॉगआउट"
    }
  },
  "identity": {
    "breadcrumb": {
      "identity": "पहचान",
      "identityList": "पहचान सूची",
      "identityDetails": "पहचान विवरण",
      "profile": "प्रोफाइल",
      "profileDetails": "प्रोफाइल विवरण"
    },
    "pageTitle": {
      "identityList": "पहचान प्रबंधन",
      "identityDetails": "पहचान विवरण",
      "profileDetails": "प्रोफाइल विवरण",
      "dashboard": "पहचान डैशबोर्ड"
    },
    "identityList": {
      "title": "पहचान सूची",
      "identityDetails": "पहचान विवरण",
      "noIdentitiesFound": "कोई पहचान नहीं मिली",
      "createIdentity": "पहचान बनाएं",
      "searchIdentities": "पहचान खोजें..."
    },
    "identityDetails": {
      "title": "पहचान विवरण",
      "value": "मान",
      "incrementBy5": "5 से बढ़ाएं",
      "generalInfo": "सामान्य जानकारी",
      "permissions": "अनुमतियां",
      "roles": "भूमिकाएं"
    },
    "profileDetails": {
      "title": "प्रोफाइल विवरण",
      "personalInfo": "व्यक्तिगत जानकारी",
      "preferences": "प्राथमिकताएं",
      "securitySettings": "सुरक्षा सेटिंग्स"
    }
  },
  "network": {
    "breadcrumb": {
      "network": "नेटवर्क",
      "networkList": "नेटवर्क सूची",
      "networkDetails": "नेटवर्क विवरण",
      "subnets": "सबनेट",
      "routers": "राउटर"
    },
    "pageTitle": {
      "networkList": "नेटवर्क प्रबंधन",
      "networkDetails": "नेटवर्क विवरण",
      "dashboard": "नेटवर्क डैशबोर्ड"
    },
    "networkList": {
      "title": "नेटवर्क सूची",
      "networkDetails": "नेटवर्क विवरण",
      "noNetworksFound": "कोई नेटवर्क नहीं मिला",
      "createNetwork": "नेटवर्क बनाएं",
      "searchNetworks": "नेटवर्क खोजें..."
    },
    "networkDetails": {
      "title": "नेटवर्क विवरण",
      "value": "मान",
      "incrementBy5": "5 से बढ़ाएं",
      "networkInfo": "नेटवर्क जानकारी",
      "subnets": "सबनेट",
      "ports": "पोर्ट",
      "topology": "नेटवर्क टोपोलॉजी"
    },
    "common": {
      "ipAddress": "आईपी पता",
      "subnet": "सबनेट",
      "gateway": "गेटवे",
      "dns": "डीएनएस",
      "dhcp": "डीएचसीपी",
      "vlan": "वीलैन",
      "bandwidth": "बैंडविड्थ"
    }
  }
};
const Utils = {
  translate: (labelKey) => {
    let languageCode = localStorage.getItem("languageCode") || "en";
    let translations;
    switch (languageCode) {
      case "en":
        translations = LabelKeyConfig$3;
        break;
      case "fr":
        translations = LabelKeyConfig$2;
        break;
      case "es":
        translations = LabelKeyConfig$1;
        break;
      case "hi":
        translations = LabelKeyConfig;
        break;
      default:
        translations = LabelKeyConfig$3;
        break;
    }
    if (labelKey.includes(".")) {
      const keys = labelKey.split(".");
      let result = translations;
      for (const key of keys) {
        result = result?.[key];
        if (result === void 0) break;
      }
      return result || labelKey;
    }
    return translations[labelKey] || labelKey;
  },
  constants: {
    pageSize: [10, 20, 50, 100],
    perPageRecords: 10
  }
};
const sortTableData = (data, order, orderBy) => {
  if (!data || !orderBy) return data || [];
  const sortedData = [...data].sort((a, b) => {
    const aVal = a[orderBy];
    const bVal = b[orderBy];
    if (aVal == null || bVal == null) return 0;
    if (typeof aVal === "string" && typeof bVal === "string") {
      return order === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    if (typeof aVal === "number" && typeof bVal === "number") {
      return order === "asc" ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });
  return sortedData;
};
const applyClientSideFilters = (data, filters) => {
  if (!filters || filters.length === 0) {
    return data;
  }
  return data.filter((row) => {
    return filters.every((filter) => {
      const { column, value } = filter;
      if (!value?.trim()) return true;
      const searchValue = value.toString().trim().toLowerCase();
      if (column && column !== "all") {
        const fieldValue = row[column];
        if (fieldValue == null) return false;
        return fieldValue.toString().trim().toLowerCase().includes(searchValue);
      } else {
        return Object.values(row).some(
          (val) => val?.toString().toLowerCase().includes(searchValue)
        );
      }
    });
  });
};
const applyPagination = (data, page, perPage) => {
  const start = (page - 1) * perPage;
  const end = start + perPage;
  return data.slice(start, end);
};
let analyticsAPI = null;
let _cachedConfig = null;
function registerAnalyticsAPI(apiInstance) {
  analyticsAPI = apiInstance;
}
async function sendAnalyticsEvents(events) {
  if (!analyticsAPI) {
    return;
  }
  try {
    await analyticsAPI.post("/analytics/events", { events });
  } catch (error) {
  }
}
function trackLogin(success, username, errorMessage, metadata) {
  try {
    if (!analytics.isTrackingEnabled || !analytics.isTrackingEnabled("logins")) {
      return;
    }
  } catch (e) {
  }
  try {
    if (username) {
      analytics.setUserId(String(username));
    }
  } catch (e) {
    analytics.setUserId(String("unknown"));
  }
  analytics.track({
    type: "login",
    path: "/login",
    mfe: "portal",
    metadata: {
      success,
      username,
      error: errorMessage,
      ...metadata
    }
  });
}
async function fetchAnalyticsConfig() {
  if (_cachedConfig) return _cachedConfig;
  if (!analyticsAPI) {
    return null;
  }
  try {
    const result = await analyticsAPI.get("/analytics/config");
    const payload = result && result.data ? result.data : result;
    if (payload && typeof payload === "object") {
      if (payload.config) {
        _cachedConfig = payload.config;
        return _cachedConfig;
      }
      const keys = Object.keys(payload);
      const isConfigLike = keys.includes("trackingSettings") || keys.includes("dataSettings") || keys.includes("trackPageViews") || keys.includes("maxEvents");
      if (isConfigLike) {
        _cachedConfig = payload;
        return _cachedConfig;
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}
class AnalyticsService {
  static instance;
  sessionId;
  userId;
  baseUrl;
  buffer = [];
  maxBufferSize = 10;
  flushInterval = 3e4;
  // 30 seconds
  flushTimer;
  enabled = true;
  config = {
    enabled: true,
    trackPageViews: true,
    trackClicks: true,
    trackInteractions: true,
    trackLogins: true,
    // pageReadyTimeout removed — SPA page-ready waits use explicit timeouts when calling startWaitingForReady
    pageReadyTimeout: void 0
  };
  constructor() {
    this.sessionId = this.generateSessionId();
    this.userId = this.restoreUserId();
    this.baseUrl = this.getBaseUrl();
    this.setupAutoFlush();
    this.setupUnloadHandler();
  }
  static getInstance() {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }
  /**
   * Initialize analytics with user context
   */
  initialize(userId, options) {
    if (userId !== void 0) {
      this.setUserId(userId);
    }
    if (options) {
      this.config = { ...this.config, ...options };
      this.enabled = this.config.enabled ?? true;
      if (this.config.baseUrl) this.baseUrl = this.config.baseUrl;
      if (this.config.flushInterval) {
        this.flushInterval = this.config.flushInterval;
        this.setupAutoFlush();
      }
      if (typeof options.maxBufferSize === "number") {
        this.maxBufferSize = options.maxBufferSize;
      }
      if (typeof options.trackLogins === "boolean") {
        this.config.trackLogins = options.trackLogins;
      }
    }
  }
  /**
   * Track page view
   */
  trackPageView(path, metadata) {
    if (!this.enabled || !this.config.trackPageViews) return;
    const currentPath = path || window.location.pathname;
    const pageTitle = document.title;
    let loadTime = void 0;
    const perfMetadata = {};
    try {
      if (metadata && metadata.performance) {
        Object.assign(perfMetadata, metadata.performance);
        if (typeof perfMetadata.load_complete_time === "number") {
          loadTime = perfMetadata.load_complete_time;
        }
      } else if (metadata && metadata.initial_load) {
        if (typeof performance !== "undefined" && performance.getEntriesByType) {
          const navEntries = performance.getEntriesByType("navigation");
          const perfEntry = Array.isArray(navEntries) && navEntries.length > 0 ? navEntries[0] : void 0;
          if (perfEntry) {
            if (perfEntry.loadEventEnd && perfEntry.fetchStart) {
              loadTime = perfEntry.loadEventEnd - perfEntry.fetchStart;
            }
            perfMetadata.dns_time = perfEntry.domainLookupEnd - perfEntry.domainLookupStart;
            perfMetadata.connect_time = perfEntry.connectEnd - perfEntry.connectStart;
            perfMetadata.response_time = perfEntry.responseEnd - perfEntry.responseStart;
            perfMetadata.dom_ready_time = perfEntry.domContentLoadedEventEnd - perfEntry.fetchStart;
            perfMetadata.load_complete_time = perfEntry.loadEventEnd - perfEntry.fetchStart;
          }
        }
      }
    } catch (e) {
    }
    const defaultPerf = {
      dns_time: 0,
      connect_time: 0,
      response_time: 0,
      dom_ready_time: 0,
      load_complete_time: 0
    };
    const finalPerf = Object.keys(perfMetadata).length ? { ...defaultPerf, ...perfMetadata } : { ...defaultPerf };
    if (typeof loadTime !== "number" || Number.isNaN(loadTime)) {
      loadTime = typeof finalPerf.load_complete_time === "number" ? finalPerf.load_complete_time : 0;
    }
    const event = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.resolveUserId(),
      type: "page_view",
      path: currentPath,
      mfe: this.detectMFE(currentPath),
      pageTitle,
      loadTime: loadTime ?? 0,
      userAgent: navigator.userAgent,
      referrer: document.referrer,
      metadata: metadata ? { ...metadata, performance: { ...finalPerf, ...metadata.performance || {} } } : { performance: finalPerf }
    };
    this.addToBuffer(event);
  }
  /**
   * Track click event
   */
  trackClick(elementId, elementClass, elementText, coordinates, metadata) {
    if (!this.enabled || !this.config.trackClicks) return;
    const safeElementClass = typeof elementClass === "string" ? elementClass.substring(0, 30) : elementClass;
    const safeElementText = typeof elementText === "string" ? elementText.substring(0, 30) : elementText;
    const event = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.resolveUserId(),
      type: "click",
      path: window.location.pathname,
      mfe: this.detectMFE(),
      elementId,
      elementClass: safeElementClass,
      elementText: safeElementText,
      coordinates,
      metadata
    };
    this.addToBuffer(event);
  }
  truncateString(value, max = 30) {
    if (typeof value !== "string") return value;
    return value.length > max ? value.substring(0, max) : value;
  }
  sanitizeMetadata(metadata, max = 30) {
    if (!metadata) return metadata;
    const out = {};
    for (const k of Object.keys(metadata)) {
      const v = metadata[k];
      if (typeof v === "string") {
        out[k] = this.truncateString(v, max);
      } else if (Array.isArray(v)) {
        out[k] = v.map((item) => typeof item === "string" ? this.truncateString(item, max) : item);
      } else if (v && typeof v === "object") {
        out[k] = v;
      } else {
        out[k] = v;
      }
    }
    return out;
  }
  /**
   * Track custom interactions
   */
  trackInteraction(action, category, label, value, metadata) {
    if (!this.enabled || !this.config.trackInteractions) return;
    const allowedActions = ["form_submit", "button_click"];
    if (!allowedActions.includes(action)) {
      return;
    }
    const safeLabel = this.truncateString(label, 30);
    const safeMetadata = this.sanitizeMetadata(metadata, 30);
    const event = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.resolveUserId(),
      type: "interaction",
      path: window.location.pathname,
      mfe: this.detectMFE(),
      action,
      category: this.truncateString(category, 30),
      label: safeLabel,
      value,
      metadata: safeMetadata
    };
    this.addToBuffer(event);
  }
  /**
   * Query whether a specific tracking category is enabled.
   * Supported keys: 'pageViews', 'clicks', 'interactions', 'logins'
   */
  isTrackingEnabled(key) {
    if (!this.enabled) return false;
    switch (key) {
      case "pageViews":
        return Boolean(this.config.trackPageViews);
      case "clicks":
        return Boolean(this.config.trackClicks);
      case "interactions":
        return Boolean(this.config.trackInteractions);
      case "logins":
        return Boolean(this.config.trackLogins);
      default:
        return false;
    }
  }
  /**
   * Track generic event
   */
  track(event) {
    if (!this.enabled) return;
    const fullEvent = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      path: window.location.pathname,
      mfe: this.detectMFE(),
      userAgent: navigator.userAgent,
      ...event,
      userId: event.userId ?? this.resolveUserId()
    };
    this.addToBuffer(fullEvent);
  }
  /**
   * Register shared API object for consistent URL handling
   */
  static registerSharedAPI(apiInstance) {
    if (typeof window !== "undefined") {
      window.ecpAPI = apiInstance;
    }
  }
  /**
   * Set user identifier and persist to storage (like session ID)
   */
  setUserId(userId) {
    this.userId = userId;
    try {
      if (userId && userId !== "-") {
        sessionStorage.setItem("ecp_analytics_user", JSON.stringify({ id: userId, set: Date.now() }));
      } else {
        sessionStorage.removeItem("ecp_analytics_user");
      }
    } catch {
    }
  }
  /**
   * Enable/disable tracking
   */
  setEnabled(enabled) {
    this.enabled = enabled;
  }
  /**
   * Manually flush buffered events using shared API
   */
  async flush() {
    if (this.buffer.length === 0) return;
    const events = [...this.buffer];
    this.buffer = [];
    try {
      await sendAnalyticsEvents(events);
    } catch (error) {
      this.buffer.unshift(...events);
      console.warn("Analytics flush error:", error);
    }
  }
  /**
   * Get current session information
   */
  getSession() {
    return {
      sessionId: this.sessionId,
      userId: this.userId
    };
  }
  addToBuffer(event) {
    this.buffer.push(event);
    if (this.buffer.length >= this.maxBufferSize) {
      this.flush().catch((error) => {
        console.warn("Buffer flush error:", error);
      });
    }
  }
  setupAutoFlush() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    this.flushTimer = setInterval(() => {
      this.flush().catch((error) => {
        console.warn("Background analytics flush error:", error);
      });
    }, this.flushInterval);
  }
  setupUnloadHandler() {
    window.addEventListener("beforeunload", () => {
      if (this.buffer.length > 0 && navigator.sendBeacon) {
        const data = JSON.stringify({ events: this.buffer });
        navigator.sendBeacon(`${this.baseUrl}/analytics/events`, data);
      }
    });
  }
  generateSessionId() {
    const path = typeof window !== "undefined" && window.location && window.location.pathname ? window.location.pathname : "/";
    const isLoginPath = path === "/" || path.startsWith("/login");
    const existingSession = sessionStorage.getItem("ecp_analytics_session");
    if (existingSession && !isLoginPath) {
      try {
        const sessionData = JSON.parse(existingSession);
        return sessionData.id;
      } catch {
      }
    }
    const newSessionId = `ecp_${Date.now()}`;
    try {
      sessionStorage.setItem("ecp_analytics_session", JSON.stringify({ id: newSessionId, created: Date.now() }));
    } catch {
    }
    return newSessionId;
  }
  /**
   * Explicitly set the session id and optionally persist it.
   */
  setSessionId(sessionId, persist = false) {
    let normalized = sessionId;
    if (typeof sessionId === "string") {
      const m = sessionId.match(/^(ecp_\d{10,})/);
      normalized = m ? m[1] : sessionId;
    }
    this.sessionId = normalized;
    if (persist) {
      try {
        sessionStorage.setItem("ecp_analytics_session", JSON.stringify({ id: normalized, created: Date.now() }));
      } catch {
      }
    }
  }
  /**
   * Create and return a new compact session id. Optionally persist.
   */
  createSessionId(persist = false) {
    const id = `ecp_${Date.now()}`;
    this.setSessionId(id, persist);
    return id;
  }
  /**
   * Clear user ID (same pattern as session management)
   */
  clearUserId() {
    this.userId = void 0;
    try {
      sessionStorage.removeItem("ecp_analytics_user");
    } catch {
    }
  }
  generateEventId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  detectMFE(path) {
    const currentPath = path || window.location.pathname;
    if (currentPath.startsWith("/compute") || currentPath.startsWith("/infra")) return "compute";
    if (currentPath.startsWith("/storage")) return "storage";
    if (currentPath.startsWith("/network") || currentPath.startsWith("/orchestration")) return "network";
    if (currentPath.startsWith("/identity")) return "identity";
    if (currentPath === "/" || currentPath.startsWith("/login") || currentPath.startsWith("/dashboard")) return "portal";
    return "portal";
  }
  // --- Page-ready waiting support for SPA navigations ---
  pendingPageView;
  /**
   * Start waiting for a page-ready signal for the given `path`.
   * Resolves with an object: { status: 'ready'|'timed_out'|'aborted', duration, performance?, startTime, endTime, path }
   * If another pending page view exists it will be aborted first (and that resolver will get an `aborted` status).
   */
  startWaitingForReady(path, timeoutMs) {
    if (this.pendingPageView) {
      try {
        const prev = this.pendingPageView;
        clearTimeout(prev.timer);
        prev.resolve({ status: "aborted", duration: Date.now() - prev.start, startTime: prev.start, endTime: Date.now(), path: prev.path });
      } catch (e) {
      }
      this.pendingPageView = void 0;
    }
    const start = Date.now();
    return new Promise((resolve) => {
      const effectiveTimeout = typeof timeoutMs === "number" ? timeoutMs : 3e4;
      const timer = setTimeout(() => {
        if (this.pendingPageView && this.pendingPageView.path === path) {
          this.pendingPageView = void 0;
        }
        resolve({ status: "timed_out", duration: Date.now() - start, startTime: start, endTime: Date.now(), path });
      }, effectiveTimeout);
      this.pendingPageView = { path, start, resolve, timer };
    });
  }
  /**
   * Mark the current pending page as ready. Optionally supply performance metadata.
   * Returns true if a pending page was resolved.
   */
  markPageReady(performanceMetadata) {
    if (!this.pendingPageView) return false;
    try {
      const { resolve, start, timer, path } = this.pendingPageView;
      clearTimeout(timer);
      const endTime = Date.now();
      resolve({ status: "ready", duration: endTime - start, performance: performanceMetadata, startTime: start, endTime, path });
    } catch (e) {
    }
    this.pendingPageView = void 0;
    return true;
  }
  /**
   * Abort the pending page view if it matches `path` (or abort any if no path provided).
   */
  abortPendingPageViewForPath(path) {
    if (!this.pendingPageView) return false;
    const { resolve, start, timer } = this.pendingPageView;
    if (path && this.pendingPageView.path !== path) return false;
    clearTimeout(timer);
    resolve({ status: "aborted", duration: Date.now() - start, startTime: start, endTime: Date.now(), path: this.pendingPageView.path });
    this.pendingPageView = void 0;
    return true;
  }
  getBaseUrl() {
    return typeof process !== "undefined" && define_process_env_default?.BASE_URL || "http://localhost:8080";
  }
  /**
   * Restore user ID from sessionStorage (same pattern as session ID)
   */
  restoreUserId() {
    const path = typeof window !== "undefined" && window.location && window.location.pathname ? window.location.pathname : "/";
    const isLoginPath = path === "/" || path.startsWith("/login");
    if (isLoginPath) {
      try {
        sessionStorage.removeItem("ecp_analytics_user");
      } catch {
      }
      return void 0;
    }
    try {
      const existingUser = sessionStorage.getItem("ecp_analytics_user");
      if (existingUser) {
        const userData = JSON.parse(existingUser);
        return userData.id;
      }
    } catch {
    }
    return void 0;
  }
  /**
   * Resolve a userId for events - checks memory first, then storage (like session ID)
   */
  resolveUserId() {
    if (this.userId) return this.userId;
    const restored = this.restoreUserId();
    if (restored) {
      this.userId = restored;
      return restored;
    }
    return "-";
  }
}
const analytics = AnalyticsService.getInstance();
class PerformanceTracker {
  /**
   * Track page load performance
   */
  static trackPageLoad() {
    window.addEventListener("load", () => {
      setTimeout(() => {
        const perfData = performance.getEntriesByType("navigation")[0];
        if (perfData) {
          analytics.markPageReady({
            dns_time: perfData.domainLookupEnd - perfData.domainLookupStart,
            connect_time: perfData.connectEnd - perfData.connectStart,
            response_time: perfData.responseEnd - perfData.responseStart,
            dom_ready_time: perfData.domContentLoadedEventEnd - perfData.fetchStart,
            load_complete_time: perfData.loadEventEnd - perfData.fetchStart,
            raw: perfData
          });
        }
      }, 0);
    });
  }
  /**
   * Track custom performance marks
   */
  static mark(name) {
    performance.mark(name);
  }
  /**
   * Measure time between two marks
   */
  static measure(name, startMark, endMark) {
    try {
      performance.measure(name, startMark, endMark);
      const measure = performance.getEntriesByName(name)[0];
    } catch (error) {
      console.warn("Performance measurement failed:", error);
    }
  }
}
if (typeof window !== "undefined") {
  PerformanceTracker.trackPageLoad();
}
var ABSOLUTE_URL_REGEX = /^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i;
var PROTOCOL_RELATIVE_URL_REGEX = /^[\\/]{2}/;
function normalizeProtocolRelativeUrl(url, protocol) {
  return protocol + url.replace(/\\/g, "/");
}
function invariant(value, message) {
  if (value === false || value === null || typeof value === "undefined") {
    throw new Error(message);
  }
}
function warning(cond, message) {
  if (!cond) {
    if (typeof console !== "undefined") console.warn(message);
    try {
      throw new Error(message);
    } catch (e) {
    }
  }
}
function createPath({
  pathname = "/",
  search = "",
  hash = ""
}) {
  if (search && search !== "?")
    pathname += search.charAt(0) === "?" ? search : "?" + search;
  if (hash && hash !== "#")
    pathname += hash.charAt(0) === "#" ? hash : "#" + hash;
  return pathname;
}
function parsePath(path) {
  let parsedPath = {};
  if (path) {
    let hashIndex = path.indexOf("#");
    if (hashIndex >= 0) {
      parsedPath.hash = path.substring(hashIndex);
      path = path.substring(0, hashIndex);
    }
    let searchIndex = path.indexOf("?");
    if (searchIndex >= 0) {
      parsedPath.search = path.substring(searchIndex);
      path = path.substring(0, searchIndex);
    }
    if (path) {
      parsedPath.pathname = path;
    }
  }
  return parsedPath;
}
function matchRoutes(routes, locationArg, basename = "/") {
  return matchRoutesImpl(routes, locationArg, basename, false);
}
function matchRoutesImpl(routes, locationArg, basename, allowPartial, precomputedBranches) {
  let location = typeof locationArg === "string" ? parsePath(locationArg) : locationArg;
  let pathname = stripBasename(location.pathname || "/", basename);
  if (pathname == null) {
    return null;
  }
  let branches = flattenAndRankRoutes(routes);
  let matches = null;
  let decoded = decodePath(pathname);
  for (let i = 0; matches == null && i < branches.length; ++i) {
    matches = matchRouteBranch(
      branches[i],
      decoded,
      allowPartial
    );
  }
  return matches;
}
function flattenAndRankRoutes(routes) {
  let branches = flattenRoutes(routes);
  rankRouteBranches(branches);
  return branches;
}
function flattenRoutes(routes, branches = [], parentsMeta = [], parentPath = "", _hasParentOptionalSegments = false) {
  let flattenRoute = (route, index, hasParentOptionalSegments = _hasParentOptionalSegments, relativePath) => {
    let meta = {
      relativePath: relativePath === void 0 ? route.path || "" : relativePath,
      caseSensitive: route.caseSensitive === true,
      childrenIndex: index,
      route
    };
    if (meta.relativePath.startsWith("/")) {
      if (!meta.relativePath.startsWith(parentPath) && hasParentOptionalSegments) {
        return;
      }
      invariant(
        meta.relativePath.startsWith(parentPath),
        `Absolute route path "${meta.relativePath}" nested under path "${parentPath}" is not valid. An absolute child route path must start with the combined path of all its parent routes.`
      );
      meta.relativePath = meta.relativePath.slice(parentPath.length);
    }
    let path = joinPaths([parentPath, meta.relativePath]);
    let routesMeta = parentsMeta.concat(meta);
    if (route.children && route.children.length > 0) {
      invariant(
        // Our types know better, but runtime JS may not!
        // @ts-expect-error
        route.index !== true,
        `Index routes must not have child routes. Please remove all child routes from route path "${path}".`
      );
      flattenRoutes(
        route.children,
        branches,
        routesMeta,
        path,
        hasParentOptionalSegments
      );
    }
    if (route.path == null && !route.index) {
      return;
    }
    branches.push({
      path,
      score: computeScore(path, route.index),
      routesMeta: routesMeta.map((meta2, i) => {
        let [matcher, params] = compilePath(
          meta2.relativePath,
          meta2.caseSensitive,
          i === routesMeta.length - 1
        );
        return {
          ...meta2,
          matcher,
          compiledParams: params
        };
      })
    });
  };
  routes.forEach((route, index) => {
    if (route.path === "" || !route.path?.includes("?")) {
      flattenRoute(route, index);
    } else {
      for (let exploded of explodeOptionalSegments(route.path)) {
        flattenRoute(route, index, true, exploded);
      }
    }
  });
  return branches;
}
function explodeOptionalSegments(path) {
  let segments = path.split("/");
  if (segments.length === 0) return [];
  let [first, ...rest] = segments;
  let isOptional = first.endsWith("?");
  let required = first.replace(/\?$/, "");
  if (rest.length === 0) {
    return isOptional ? [required, ""] : [required];
  }
  let restExploded = explodeOptionalSegments(rest.join("/"));
  let result = [];
  result.push(
    ...restExploded.map(
      (subpath) => subpath === "" ? required : [required, subpath].join("/")
    )
  );
  if (isOptional) {
    result.push(...restExploded);
  }
  return result.map(
    (exploded) => path.startsWith("/") && exploded === "" ? "/" : exploded
  );
}
function rankRouteBranches(branches) {
  branches.sort(
    (a, b) => a.score !== b.score ? b.score - a.score : compareIndexes(
      a.routesMeta.map((meta) => meta.childrenIndex),
      b.routesMeta.map((meta) => meta.childrenIndex)
    )
  );
}
var paramRe = /^:[\w-]+$/;
var dynamicSegmentValue = 3;
var indexRouteValue = 2;
var emptySegmentValue = 1;
var staticSegmentValue = 10;
var splatPenalty = -2;
var isSplat = (s) => s === "*";
function computeScore(path, index) {
  let segments = path.split("/");
  let initialScore = segments.length;
  if (segments.some(isSplat)) {
    initialScore += splatPenalty;
  }
  if (index) {
    initialScore += indexRouteValue;
  }
  return segments.filter((s) => !isSplat(s)).reduce(
    (score, segment) => score + (paramRe.test(segment) ? dynamicSegmentValue : segment === "" ? emptySegmentValue : staticSegmentValue),
    initialScore
  );
}
function compareIndexes(a, b) {
  let siblings = a.length === b.length && a.slice(0, -1).every((n, i) => n === b[i]);
  return siblings ? (
    // If two routes are siblings, we should try to match the earlier sibling
    // first. This allows people to have fine-grained control over the matching
    // behavior by simply putting routes with identical paths in the order they
    // want them tried.
    a[a.length - 1] - b[b.length - 1]
  ) : (
    // Otherwise, it doesn't really make sense to rank non-siblings by index,
    // so they sort equally.
    0
  );
}
function matchRouteBranch(branch, pathname, allowPartial = false) {
  let { routesMeta } = branch;
  let matchedParams = {};
  let matchedPathname = "/";
  let matches = [];
  for (let i = 0; i < routesMeta.length; ++i) {
    let meta = routesMeta[i];
    let end = i === routesMeta.length - 1;
    let remainingPathname = matchedPathname === "/" ? pathname : pathname.slice(matchedPathname.length) || "/";
    let pattern = {
      path: meta.relativePath,
      caseSensitive: meta.caseSensitive,
      end
    };
    let match = (
      // Use precomputed matcher if it exists
      meta.matcher && meta.compiledParams ? matchPathImpl(
        pattern,
        remainingPathname,
        meta.matcher,
        meta.compiledParams
      ) : matchPath(pattern, remainingPathname)
    );
    let route = meta.route;
    if (!match && end && allowPartial && !routesMeta[routesMeta.length - 1].route.index) {
      match = matchPath(
        {
          path: meta.relativePath,
          caseSensitive: meta.caseSensitive,
          end: false
        },
        remainingPathname
      );
    }
    if (!match) {
      return null;
    }
    Object.assign(matchedParams, match.params);
    matches.push({
      // TODO: Can this as be avoided?
      params: matchedParams,
      pathname: joinPaths([matchedPathname, match.pathname]),
      pathnameBase: normalizePathname(
        joinPaths([matchedPathname, match.pathnameBase])
      ),
      route
    });
    if (match.pathnameBase !== "/") {
      matchedPathname = joinPaths([matchedPathname, match.pathnameBase]);
    }
  }
  return matches;
}
function matchPath(pattern, pathname) {
  if (typeof pattern === "string") {
    pattern = { path: pattern, caseSensitive: false, end: true };
  }
  let [matcher, compiledParams] = compilePath(
    pattern.path,
    pattern.caseSensitive,
    pattern.end
  );
  return matchPathImpl(pattern, pathname, matcher, compiledParams);
}
function matchPathImpl(pattern, pathname, matcher, compiledParams) {
  let match = pathname.match(matcher);
  if (!match) return null;
  let matchedPathname = match[0];
  let pathnameBase = matchedPathname.replace(/(.)\/+$/, "$1");
  let captureGroups = match.slice(1);
  let params = compiledParams.reduce(
    (memo2, { paramName, isOptional }, index) => {
      if (paramName === "*") {
        let splatValue = captureGroups[index] || "";
        pathnameBase = matchedPathname.slice(0, matchedPathname.length - splatValue.length).replace(/(.)\/+$/, "$1");
      }
      const value = captureGroups[index];
      if (isOptional && !value) {
        memo2[paramName] = void 0;
      } else {
        memo2[paramName] = (value || "").replace(/%2F/g, "/");
      }
      return memo2;
    },
    {}
  );
  return {
    params,
    pathname: matchedPathname,
    pathnameBase,
    pattern
  };
}
function compilePath(path, caseSensitive = false, end = true) {
  warning(
    path === "*" || !path.endsWith("*") || path.endsWith("/*"),
    `Route path "${path}" will be treated as if it were "${path.replace(/\*$/, "/*")}" because the \`*\` character must always follow a \`/\` in the pattern. To get rid of this warning, please change the route path to "${path.replace(/\*$/, "/*")}".`
  );
  let params = [];
  let regexpSource = "^" + path.replace(/\/*\*?$/, "").replace(/^\/*/, "/").replace(/[\\.*+^${}|()[\]]/g, "\\$&").replace(
    /\/:([\w-]+)(\?)?/g,
    (match, paramName, isOptional, index, str) => {
      params.push({ paramName, isOptional: isOptional != null });
      if (isOptional) {
        let nextChar = str.charAt(index + match.length);
        if (nextChar && nextChar !== "/") {
          return "/([^\\/]*)";
        }
        return "(?:/([^\\/]*))?";
      }
      return "/([^\\/]+)";
    }
  ).replace(/\/([\w-]+)\?(\/|$)/g, "(/$1)?$2");
  if (path.endsWith("*")) {
    params.push({ paramName: "*" });
    regexpSource += path === "*" || path === "/*" ? "(.*)$" : "(?:\\/(.+)|\\/*)$";
  } else if (end) {
    regexpSource += "\\/*$";
  } else if (path !== "" && path !== "/") {
    regexpSource += "(?:(?=\\/|$))";
  } else ;
  let matcher = new RegExp(regexpSource, caseSensitive ? void 0 : "i");
  return [matcher, params];
}
function decodePath(value) {
  try {
    return value.split("/").map((v) => decodeURIComponent(v).replace(/\//g, "%2F")).join("/");
  } catch (error) {
    warning(
      false,
      `The URL path "${value}" could not be decoded because it is a malformed URL segment. This is probably due to a bad percent encoding (${error}).`
    );
    return value;
  }
}
function stripBasename(pathname, basename) {
  if (basename === "/") return pathname;
  if (!pathname.toLowerCase().startsWith(basename.toLowerCase())) {
    return null;
  }
  let startIndex = basename.endsWith("/") ? basename.length - 1 : basename.length;
  let nextChar = pathname.charAt(startIndex);
  if (nextChar && nextChar !== "/") {
    return null;
  }
  return pathname.slice(startIndex) || "/";
}
function resolvePath(to, fromPathname = "/") {
  let {
    pathname: toPathname,
    search = "",
    hash = ""
  } = typeof to === "string" ? parsePath(to) : to;
  let pathname;
  if (toPathname) {
    toPathname = removeDoubleSlashes(toPathname);
    if (toPathname.startsWith("/")) {
      pathname = resolvePathname(toPathname.substring(1), "/");
    } else {
      pathname = resolvePathname(toPathname, fromPathname);
    }
  } else {
    pathname = fromPathname;
  }
  return {
    pathname,
    search: normalizeSearch(search),
    hash: normalizeHash(hash)
  };
}
function resolvePathname(relativePath, fromPathname) {
  let segments = removeTrailingSlash(fromPathname).split("/");
  let relativeSegments = relativePath.split("/");
  relativeSegments.forEach((segment) => {
    if (segment === "..") {
      if (segments.length > 1) segments.pop();
    } else if (segment !== ".") {
      segments.push(segment);
    }
  });
  return segments.length > 1 ? segments.join("/") : "/";
}
function getInvalidPathError(char, field, dest, path) {
  return `Cannot include a '${char}' character in a manually specified \`to.${field}\` field [${JSON.stringify(
    path
  )}].  Please separate it out to the \`to.${dest}\` field. Alternatively you may provide the full path as a string in <Link to="..."> and the router will parse it for you.`;
}
function getPathContributingMatches(matches) {
  return matches.filter(
    (match, index) => index === 0 || match.route.path && match.route.path.length > 0
  );
}
function getResolveToMatches(matches) {
  let pathMatches = getPathContributingMatches(matches);
  return pathMatches.map(
    (match, idx) => idx === pathMatches.length - 1 ? match.pathname : match.pathnameBase
  );
}
function resolveTo(toArg, routePathnames, locationPathname, isPathRelative = false) {
  let to;
  if (typeof toArg === "string") {
    to = parsePath(toArg);
  } else {
    to = { ...toArg };
    invariant(
      !to.pathname || !to.pathname.includes("?"),
      getInvalidPathError("?", "pathname", "search", to)
    );
    invariant(
      !to.pathname || !to.pathname.includes("#"),
      getInvalidPathError("#", "pathname", "hash", to)
    );
    invariant(
      !to.search || !to.search.includes("#"),
      getInvalidPathError("#", "search", "hash", to)
    );
  }
  let isEmptyPath = toArg === "" || to.pathname === "";
  let toPathname = isEmptyPath ? "/" : to.pathname;
  let from;
  if (toPathname == null) {
    from = locationPathname;
  } else {
    let routePathnameIndex = routePathnames.length - 1;
    if (!isPathRelative && toPathname.startsWith("..")) {
      let toSegments = toPathname.split("/");
      while (toSegments[0] === "..") {
        toSegments.shift();
        routePathnameIndex -= 1;
      }
      to.pathname = toSegments.join("/");
    }
    from = routePathnameIndex >= 0 ? routePathnames[routePathnameIndex] : "/";
  }
  let path = resolvePath(to, from);
  let hasExplicitTrailingSlash = toPathname && toPathname !== "/" && toPathname.endsWith("/");
  let hasCurrentTrailingSlash = (isEmptyPath || toPathname === ".") && locationPathname.endsWith("/");
  if (!path.pathname.endsWith("/") && (hasExplicitTrailingSlash || hasCurrentTrailingSlash)) {
    path.pathname += "/";
  }
  return path;
}
var removeDoubleSlashes = (path) => path.replace(/[\\/]{2,}/g, "/");
var joinPaths = (paths) => removeDoubleSlashes(paths.join("/"));
var removeTrailingSlash = (path) => path.replace(/\/+$/, "");
var normalizePathname = (pathname) => removeTrailingSlash(pathname).replace(/^\/*/, "/");
var normalizeSearch = (search) => !search || search === "?" ? "" : search.startsWith("?") ? search : "?" + search;
var normalizeHash = (hash) => !hash || hash === "#" ? "" : hash.startsWith("#") ? hash : "#" + hash;
var ErrorResponseImpl = class {
  constructor(status, statusText, data2, internal = false) {
    this.status = status;
    this.statusText = statusText || "";
    this.internal = internal;
    if (data2 instanceof Error) {
      this.data = data2.toString();
      this.error = data2;
    } else {
      this.data = data2;
    }
  }
};
function isRouteErrorResponse(error) {
  return error != null && typeof error.status === "number" && typeof error.statusText === "string" && typeof error.internal === "boolean" && "data" in error;
}
function getRoutePattern(matches) {
  let parts = matches.map((m) => m.route.path).filter(Boolean);
  return joinPaths(parts) || "/";
}
var isBrowser = typeof window !== "undefined" && typeof window.document !== "undefined" && typeof window.document.createElement !== "undefined";
function parseToInfo(_to, basename) {
  let to = _to;
  if (typeof to !== "string" || !ABSOLUTE_URL_REGEX.test(to)) {
    return {
      absoluteURL: void 0,
      isExternal: false,
      to
    };
  }
  let absoluteURL = to;
  let isExternal = false;
  if (isBrowser) {
    try {
      let currentUrl = new URL(window.location.href);
      let targetUrl = PROTOCOL_RELATIVE_URL_REGEX.test(to) ? new URL(normalizeProtocolRelativeUrl(to, currentUrl.protocol)) : new URL(to);
      let path = stripBasename(targetUrl.pathname, basename);
      if (targetUrl.origin === currentUrl.origin && path != null) {
        to = path + targetUrl.search + targetUrl.hash;
      } else {
        isExternal = true;
      }
    } catch (e) {
      warning(
        false,
        `<Link to="${to}"> contains an invalid URL which will probably break when clicked - please update to a valid URL path.`
      );
    }
  }
  return {
    absoluteURL,
    isExternal,
    to
  };
}
Object.getOwnPropertyNames(Object.prototype).sort().join("\0");
var validMutationMethodsArr = [
  "POST",
  "PUT",
  "PATCH",
  "DELETE"
];
new Set(
  validMutationMethodsArr
);
var validRequestMethodsArr = [
  "GET",
  ...validMutationMethodsArr
];
new Set(validRequestMethodsArr);
var invalidProtocols = [
  "about:",
  "blob:",
  "chrome:",
  "chrome-untrusted:",
  "content:",
  "data:",
  "devtools:",
  "file:",
  "filesystem:",
  // eslint-disable-next-line no-script-url
  "javascript:"
];
function hasInvalidProtocol(location) {
  try {
    return invalidProtocols.includes(new URL(location).protocol);
  } catch {
    return false;
  }
}
var DataRouterContext = React3.createContext(null);
DataRouterContext.displayName = "DataRouter";
var DataRouterStateContext = React3.createContext(null);
DataRouterStateContext.displayName = "DataRouterState";
var RSCRouterContext = React3.createContext(false);
function useIsRSCRouterContext() {
  return React3.useContext(RSCRouterContext);
}
var ViewTransitionContext = React3.createContext({
  isTransitioning: false
});
ViewTransitionContext.displayName = "ViewTransition";
var FetchersContext = React3.createContext(
  /* @__PURE__ */ new Map()
);
FetchersContext.displayName = "Fetchers";
var AwaitContext = React3.createContext(null);
AwaitContext.displayName = "Await";
var NavigationContext = React3.createContext(
  null
);
NavigationContext.displayName = "Navigation";
var LocationContext = React3.createContext(
  null
);
LocationContext.displayName = "Location";
var RouteContext = React3.createContext({
  outlet: null,
  matches: [],
  isDataRoute: false
});
RouteContext.displayName = "Route";
var RouteErrorContext = React3.createContext(null);
RouteErrorContext.displayName = "RouteError";
var ERROR_DIGEST_BASE = "REACT_ROUTER_ERROR";
var ERROR_DIGEST_REDIRECT = "REDIRECT";
var ERROR_DIGEST_ROUTE_ERROR_RESPONSE = "ROUTE_ERROR_RESPONSE";
function decodeRedirectErrorDigest(digest) {
  if (digest.startsWith(`${ERROR_DIGEST_BASE}:${ERROR_DIGEST_REDIRECT}:{`)) {
    try {
      let parsed = JSON.parse(digest.slice(28));
      if (typeof parsed === "object" && parsed && typeof parsed.status === "number" && typeof parsed.statusText === "string" && typeof parsed.location === "string" && typeof parsed.reloadDocument === "boolean" && typeof parsed.replace === "boolean") {
        return parsed;
      }
    } catch {
    }
  }
}
function decodeRouteErrorResponseDigest(digest) {
  if (digest.startsWith(
    `${ERROR_DIGEST_BASE}:${ERROR_DIGEST_ROUTE_ERROR_RESPONSE}:{`
  )) {
    try {
      let parsed = JSON.parse(digest.slice(40));
      if (typeof parsed === "object" && parsed && typeof parsed.status === "number" && typeof parsed.statusText === "string") {
        return new ErrorResponseImpl(
          parsed.status,
          parsed.statusText,
          parsed.data
        );
      }
    } catch {
    }
  }
}
function useHref(to, { relative } = {}) {
  invariant(
    useInRouterContext(),
    // TODO: This error is probably because they somehow have 2 versions of the
    // router loaded. We can help them understand how to avoid that.
    `useHref() may be used only in the context of a <Router> component.`
  );
  let { basename, navigator: navigator2 } = React3.useContext(NavigationContext);
  let { hash, pathname, search } = useResolvedPath(to, { relative });
  let joinedPathname = pathname;
  if (basename !== "/") {
    joinedPathname = pathname === "/" ? basename : joinPaths([basename, pathname]);
  }
  return navigator2.createHref({ pathname: joinedPathname, search, hash });
}
function useInRouterContext() {
  return React3.useContext(LocationContext) != null;
}
function useLocation() {
  invariant(
    useInRouterContext(),
    // TODO: This error is probably because they somehow have 2 versions of the
    // router loaded. We can help them understand how to avoid that.
    `useLocation() may be used only in the context of a <Router> component.`
  );
  return React3.useContext(LocationContext).location;
}
var navigateEffectWarning = `You should call navigate() in a React.useEffect(), not when your component is first rendered.`;
function useIsomorphicLayoutEffect(cb) {
  let isStatic = React3.useContext(NavigationContext).static;
  if (!isStatic) {
    React3.useLayoutEffect(cb);
  }
}
function useNavigate() {
  let { isDataRoute } = React3.useContext(RouteContext);
  return isDataRoute ? useNavigateStable() : useNavigateUnstable();
}
function useNavigateUnstable() {
  invariant(
    useInRouterContext(),
    // TODO: This error is probably because they somehow have 2 versions of the
    // router loaded. We can help them understand how to avoid that.
    `useNavigate() may be used only in the context of a <Router> component.`
  );
  let dataRouterContext = React3.useContext(DataRouterContext);
  let { basename, navigator: navigator2 } = React3.useContext(NavigationContext);
  let { matches } = React3.useContext(RouteContext);
  let { pathname: locationPathname } = useLocation();
  let routePathnamesJson = JSON.stringify(getResolveToMatches(matches));
  let activeRef = React3.useRef(false);
  useIsomorphicLayoutEffect(() => {
    activeRef.current = true;
  });
  let navigate = React3.useCallback(
    (to, options = {}) => {
      warning(activeRef.current, navigateEffectWarning);
      if (!activeRef.current) return;
      if (typeof to === "number") {
        navigator2.go(to);
        return;
      }
      let path = resolveTo(
        to,
        JSON.parse(routePathnamesJson),
        locationPathname,
        options.relative === "path"
      );
      if (dataRouterContext == null && basename !== "/") {
        path.pathname = path.pathname === "/" ? basename : joinPaths([basename, path.pathname]);
      }
      (!!options.replace ? navigator2.replace : navigator2.push)(
        path,
        options.state,
        options
      );
    },
    [
      basename,
      navigator2,
      routePathnamesJson,
      locationPathname,
      dataRouterContext
    ]
  );
  return navigate;
}
React3.createContext(null);
function useResolvedPath(to, { relative } = {}) {
  let { matches } = React3.useContext(RouteContext);
  let { pathname: locationPathname } = useLocation();
  let routePathnamesJson = JSON.stringify(getResolveToMatches(matches));
  return React3.useMemo(
    () => resolveTo(
      to,
      JSON.parse(routePathnamesJson),
      locationPathname,
      relative === "path"
    ),
    [to, routePathnamesJson, locationPathname, relative]
  );
}
function useRoutesImpl(routes, locationArg, dataRouterOpts) {
  invariant(
    useInRouterContext(),
    // TODO: This error is probably because they somehow have 2 versions of the
    // router loaded. We can help them understand how to avoid that.
    `useRoutes() may be used only in the context of a <Router> component.`
  );
  let { navigator: navigator2 } = React3.useContext(NavigationContext);
  let { matches: parentMatches } = React3.useContext(RouteContext);
  let routeMatch = parentMatches[parentMatches.length - 1];
  let parentParams = routeMatch ? routeMatch.params : {};
  let parentPathname = routeMatch ? routeMatch.pathname : "/";
  let parentPathnameBase = routeMatch ? routeMatch.pathnameBase : "/";
  let parentRoute = routeMatch && routeMatch.route;
  {
    let parentPath = parentRoute && parentRoute.path || "";
    warningOnce(
      parentPathname,
      !parentRoute || parentPath.endsWith("*") || parentPath.endsWith("*?"),
      `You rendered descendant <Routes> (or called \`useRoutes()\`) at "${parentPathname}" (under <Route path="${parentPath}">) but the parent route path has no trailing "*". This means if you navigate deeper, the parent won't match anymore and therefore the child routes will never render.

Please change the parent <Route path="${parentPath}"> to <Route path="${parentPath === "/" ? "*" : `${parentPath}/*`}">.`
    );
  }
  let locationFromContext = useLocation();
  let location;
  {
    location = locationFromContext;
  }
  let pathname = location.pathname || "/";
  let remainingPathname = pathname;
  if (parentPathnameBase !== "/") {
    let parentSegments = parentPathnameBase.replace(/^\//, "").split("/");
    let segments = pathname.replace(/^\//, "").split("/");
    remainingPathname = "/" + segments.slice(parentSegments.length).join("/");
  }
  let matches = dataRouterOpts && dataRouterOpts.state.matches.length ? (
    // If we're in a data router, use the matches we've already identified but ensure
    // we have the latest route instances from the manifest in case elements have changed
    dataRouterOpts.state.matches.map(
      (m) => Object.assign(m, {
        route: dataRouterOpts.manifest[m.route.id] || m.route
      })
    )
  ) : matchRoutes(routes, { pathname: remainingPathname });
  {
    warning(
      parentRoute || matches != null,
      `No routes matched location "${location.pathname}${location.search}${location.hash}" `
    );
    warning(
      matches == null || matches[matches.length - 1].route.element !== void 0 || matches[matches.length - 1].route.Component !== void 0 || matches[matches.length - 1].route.lazy !== void 0,
      `Matched leaf route at location "${location.pathname}${location.search}${location.hash}" does not have an element or Component. This means it will render an <Outlet /> with a null value by default resulting in an "empty" page.`
    );
  }
  let renderedMatches = _renderMatches(
    matches && matches.map(
      (match) => Object.assign({}, match, {
        params: Object.assign({}, parentParams, match.params),
        pathname: joinPaths([
          parentPathnameBase,
          // Re-encode pathnames that were decoded inside matchRoutes.
          // Pre-encode `%`, `?` and `#` ahead of `encodeLocation` because it uses
          // `new URL()` internally and we need to prevent it from treating
          // them as separators
          navigator2.encodeLocation ? navigator2.encodeLocation(
            match.pathname.replace(/%/g, "%25").replace(/\?/g, "%3F").replace(/#/g, "%23")
          ).pathname : match.pathname
        ]),
        pathnameBase: match.pathnameBase === "/" ? parentPathnameBase : joinPaths([
          parentPathnameBase,
          // Re-encode pathnames that were decoded inside matchRoutes
          // Pre-encode `%`, `?` and `#` ahead of `encodeLocation` because it uses
          // `new URL()` internally and we need to prevent it from treating
          // them as separators
          navigator2.encodeLocation ? navigator2.encodeLocation(
            match.pathnameBase.replace(/%/g, "%25").replace(/\?/g, "%3F").replace(/#/g, "%23")
          ).pathname : match.pathnameBase
        ])
      })
    ),
    parentMatches,
    dataRouterOpts
  );
  return renderedMatches;
}
function DefaultErrorComponent() {
  let error = useRouteError();
  let message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : JSON.stringify(error);
  let stack = error instanceof Error ? error.stack : null;
  let lightgrey = "rgba(200,200,200, 0.5)";
  let preStyles = { padding: "0.5rem", backgroundColor: lightgrey };
  let codeStyles = { padding: "2px 4px", backgroundColor: lightgrey };
  let devInfo = null;
  {
    console.error(
      "Error handled by React Router default ErrorBoundary:",
      error
    );
    devInfo = /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("p", null, "💿 Hey developer 👋"), /* @__PURE__ */ React3.createElement("p", null, "You can provide a way better UX than this when your app throws errors by providing your own ", /* @__PURE__ */ React3.createElement("code", { style: codeStyles }, "ErrorBoundary"), " or", " ", /* @__PURE__ */ React3.createElement("code", { style: codeStyles }, "errorElement"), " prop on your route."));
  }
  return /* @__PURE__ */ React3.createElement(React3.Fragment, null, /* @__PURE__ */ React3.createElement("h2", null, "Unexpected Application Error!"), /* @__PURE__ */ React3.createElement("h3", { style: { fontStyle: "italic" } }, message), stack ? /* @__PURE__ */ React3.createElement("pre", { style: preStyles }, stack) : null, devInfo);
}
var defaultErrorElement = /* @__PURE__ */ React3.createElement(DefaultErrorComponent, null);
var RenderErrorBoundary = class extends React3.Component {
  constructor(props) {
    super(props);
    this.state = {
      location: props.location,
      revalidation: props.revalidation,
      error: props.error
    };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  static getDerivedStateFromProps(props, state) {
    if (state.location !== props.location || state.revalidation !== "idle" && props.revalidation === "idle") {
      return {
        error: props.error,
        location: props.location,
        revalidation: props.revalidation
      };
    }
    return {
      error: props.error !== void 0 ? props.error : state.error,
      location: state.location,
      revalidation: props.revalidation || state.revalidation
    };
  }
  componentDidCatch(error, errorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    } else {
      console.error(
        "React Router caught the following error during render",
        error
      );
    }
  }
  render() {
    let error = this.state.error;
    if (this.context && typeof error === "object" && error && "digest" in error && typeof error.digest === "string") {
      const decoded = decodeRouteErrorResponseDigest(error.digest);
      if (decoded) error = decoded;
    }
    let result = error !== void 0 ? /* @__PURE__ */ React3.createElement(RouteContext.Provider, { value: this.props.routeContext }, /* @__PURE__ */ React3.createElement(
      RouteErrorContext.Provider,
      {
        value: error,
        children: this.props.component
      }
    )) : this.props.children;
    if (this.context) {
      return /* @__PURE__ */ React3.createElement(RSCErrorHandler, { error }, result);
    }
    return result;
  }
};
RenderErrorBoundary.contextType = RSCRouterContext;
var errorRedirectHandledMap = /* @__PURE__ */ new WeakMap();
function RSCErrorHandler({
  children,
  error
}) {
  let { basename } = React3.useContext(NavigationContext);
  if (typeof error === "object" && error && "digest" in error && typeof error.digest === "string") {
    let redirect2 = decodeRedirectErrorDigest(error.digest);
    if (redirect2) {
      let existingRedirect = errorRedirectHandledMap.get(error);
      if (existingRedirect) throw existingRedirect;
      let parsed = parseToInfo(redirect2.location, basename);
      let target = parsed.absoluteURL || parsed.to;
      if (hasInvalidProtocol(target)) {
        throw new Error("Invalid redirect location");
      }
      if (isBrowser && !errorRedirectHandledMap.get(error)) {
        if (parsed.isExternal || redirect2.reloadDocument) {
          window.location.href = target;
        } else {
          const redirectPromise = Promise.resolve().then(
            () => window.__reactRouterDataRouter.navigate(parsed.to, {
              replace: redirect2.replace
            })
          );
          errorRedirectHandledMap.set(error, redirectPromise);
          throw redirectPromise;
        }
      }
      return /* @__PURE__ */ React3.createElement("meta", { httpEquiv: "refresh", content: `0;url=${target}` });
    }
  }
  return children;
}
function RenderedRoute({ routeContext, match, children }) {
  let dataRouterContext = React3.useContext(DataRouterContext);
  if (dataRouterContext && dataRouterContext.static && dataRouterContext.staticContext && (match.route.errorElement || match.route.ErrorBoundary)) {
    dataRouterContext.staticContext._deepestRenderedBoundaryId = match.route.id;
  }
  return /* @__PURE__ */ React3.createElement(RouteContext.Provider, { value: routeContext }, children);
}
function _renderMatches(matches, parentMatches = [], dataRouterOpts) {
  let dataRouterState = dataRouterOpts?.state;
  if (matches == null) {
    if (!dataRouterState) {
      return null;
    }
    if (dataRouterState.errors) {
      matches = dataRouterState.matches;
    } else if (parentMatches.length === 0 && !dataRouterState.initialized && dataRouterState.matches.length > 0) {
      matches = dataRouterState.matches;
    } else {
      return null;
    }
  }
  let renderedMatches = matches;
  let errors = dataRouterState?.errors;
  if (errors != null) {
    let errorIndex = renderedMatches.findIndex(
      (m) => m.route.id && errors?.[m.route.id] !== void 0
    );
    invariant(
      errorIndex >= 0,
      `Could not find a matching route for errors on route IDs: ${Object.keys(
        errors
      ).join(",")}`
    );
    renderedMatches = renderedMatches.slice(
      0,
      Math.min(renderedMatches.length, errorIndex + 1)
    );
  }
  let renderFallback = false;
  let fallbackIndex = -1;
  if (dataRouterOpts && dataRouterState) {
    renderFallback = dataRouterState.renderFallback;
    for (let i = 0; i < renderedMatches.length; i++) {
      let match = renderedMatches[i];
      if (match.route.HydrateFallback || match.route.hydrateFallbackElement) {
        fallbackIndex = i;
      }
      if (match.route.id) {
        let { loaderData, errors: errors2 } = dataRouterState;
        let needsToRunLoader = match.route.loader && !loaderData.hasOwnProperty(match.route.id) && (!errors2 || errors2[match.route.id] === void 0);
        if (match.route.lazy || needsToRunLoader) {
          if (dataRouterOpts.isStatic) {
            renderFallback = true;
          }
          if (fallbackIndex >= 0) {
            renderedMatches = renderedMatches.slice(0, fallbackIndex + 1);
          } else {
            renderedMatches = [renderedMatches[0]];
          }
          break;
        }
      }
    }
  }
  let onErrorHandler = dataRouterOpts?.onError;
  let onError = dataRouterState && onErrorHandler ? (error, errorInfo) => {
    onErrorHandler(error, {
      location: dataRouterState.location,
      params: dataRouterState.matches?.[0]?.params ?? {},
      pattern: getRoutePattern(dataRouterState.matches),
      errorInfo
    });
  } : void 0;
  return renderedMatches.reduceRight(
    (outlet, match, index) => {
      let error;
      let shouldRenderHydrateFallback = false;
      let errorElement = null;
      let hydrateFallbackElement = null;
      if (dataRouterState) {
        error = errors && match.route.id ? errors[match.route.id] : void 0;
        errorElement = match.route.errorElement || defaultErrorElement;
        if (renderFallback) {
          if (fallbackIndex < 0 && index === 0) {
            warningOnce(
              "route-fallback",
              false,
              "No `HydrateFallback` element provided to render during initial hydration"
            );
            shouldRenderHydrateFallback = true;
            hydrateFallbackElement = null;
          } else if (fallbackIndex === index) {
            shouldRenderHydrateFallback = true;
            hydrateFallbackElement = match.route.hydrateFallbackElement || null;
          }
        }
      }
      let matches2 = parentMatches.concat(renderedMatches.slice(0, index + 1));
      let getChildren = () => {
        let children;
        if (error) {
          children = errorElement;
        } else if (shouldRenderHydrateFallback) {
          children = hydrateFallbackElement;
        } else if (match.route.Component) {
          children = /* @__PURE__ */ React3.createElement(match.route.Component, null);
        } else if (match.route.element) {
          children = match.route.element;
        } else {
          children = outlet;
        }
        return /* @__PURE__ */ React3.createElement(
          RenderedRoute,
          {
            match,
            routeContext: {
              outlet,
              matches: matches2,
              isDataRoute: dataRouterState != null
            },
            children
          }
        );
      };
      return dataRouterState && (match.route.ErrorBoundary || match.route.errorElement || index === 0) ? /* @__PURE__ */ React3.createElement(
        RenderErrorBoundary,
        {
          location: dataRouterState.location,
          revalidation: dataRouterState.revalidation,
          component: errorElement,
          error,
          children: getChildren(),
          routeContext: { outlet: null, matches: matches2, isDataRoute: true },
          onError
        }
      ) : getChildren();
    },
    null
  );
}
function getDataRouterConsoleError(hookName) {
  return `${hookName} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`;
}
function useDataRouterContext(hookName) {
  let ctx = React3.useContext(DataRouterContext);
  invariant(ctx, getDataRouterConsoleError(hookName));
  return ctx;
}
function useDataRouterState(hookName) {
  let state = React3.useContext(DataRouterStateContext);
  invariant(state, getDataRouterConsoleError(hookName));
  return state;
}
function useRouteContext(hookName) {
  let route = React3.useContext(RouteContext);
  invariant(route, getDataRouterConsoleError(hookName));
  return route;
}
function useCurrentRouteId(hookName) {
  let route = useRouteContext(hookName);
  let thisRoute = route.matches[route.matches.length - 1];
  invariant(
    thisRoute.route.id,
    `${hookName} can only be used on routes that contain a unique "id"`
  );
  return thisRoute.route.id;
}
function useRouteId() {
  return useCurrentRouteId(
    "useRouteId"
    /* UseRouteId */
  );
}
function useRouteError() {
  let error = React3.useContext(RouteErrorContext);
  let state = useDataRouterState(
    "useRouteError"
    /* UseRouteError */
  );
  let routeId = useCurrentRouteId(
    "useRouteError"
    /* UseRouteError */
  );
  if (error !== void 0) {
    return error;
  }
  return state.errors?.[routeId];
}
function useNavigateStable() {
  let { router } = useDataRouterContext(
    "useNavigate"
    /* UseNavigateStable */
  );
  let id = useCurrentRouteId(
    "useNavigate"
    /* UseNavigateStable */
  );
  let activeRef = React3.useRef(false);
  useIsomorphicLayoutEffect(() => {
    activeRef.current = true;
  });
  let navigate = React3.useCallback(
    async (to, options = {}) => {
      warning(activeRef.current, navigateEffectWarning);
      if (!activeRef.current) return;
      if (typeof to === "number") {
        await router.navigate(to);
      } else {
        await router.navigate(to, { fromRouteId: id, ...options });
      }
    },
    [router, id]
  );
  return navigate;
}
var alreadyWarned = {};
function warningOnce(key, cond, message) {
  if (!cond && !alreadyWarned[key]) {
    alreadyWarned[key] = true;
    warning(false, message);
  }
}
React3.memo(DataRoutes2);
function DataRoutes2({
  routes,
  manifest,
  future,
  state,
  isStatic,
  onError
}) {
  return useRoutesImpl(routes, void 0, {
    manifest,
    state,
    isStatic,
    onError
  });
}
var defaultMethod = "get";
var defaultEncType = "application/x-www-form-urlencoded";
function isHtmlElement(object) {
  return typeof HTMLElement !== "undefined" && object instanceof HTMLElement;
}
function isButtonElement(object) {
  return isHtmlElement(object) && object.tagName.toLowerCase() === "button";
}
function isFormElement(object) {
  return isHtmlElement(object) && object.tagName.toLowerCase() === "form";
}
function isInputElement(object) {
  return isHtmlElement(object) && object.tagName.toLowerCase() === "input";
}
function isModifiedEvent(event) {
  return !!(event.metaKey || event.altKey || event.ctrlKey || event.shiftKey);
}
function shouldProcessLinkClick(event, target) {
  return event.button === 0 && // Ignore everything but left clicks
  (!target || target === "_self") && // Let browser handle "target=_blank" etc.
  !isModifiedEvent(event);
}
var _formDataSupportsSubmitter = null;
function isFormDataSubmitterSupported() {
  if (_formDataSupportsSubmitter === null) {
    try {
      new FormData(
        document.createElement("form"),
        // @ts-expect-error if FormData supports the submitter parameter, this will throw
        0
      );
      _formDataSupportsSubmitter = false;
    } catch (e) {
      _formDataSupportsSubmitter = true;
    }
  }
  return _formDataSupportsSubmitter;
}
var supportedFormEncTypes = /* @__PURE__ */ new Set([
  "application/x-www-form-urlencoded",
  "multipart/form-data",
  "text/plain"
]);
function getFormEncType(encType) {
  if (encType != null && !supportedFormEncTypes.has(encType)) {
    warning(
      false,
      `"${encType}" is not a valid \`encType\` for \`<Form>\`/\`<fetcher.Form>\` and will default to "${defaultEncType}"`
    );
    return null;
  }
  return encType;
}
function getFormSubmissionInfo(target, basename) {
  let method;
  let action;
  let encType;
  let formData;
  let body;
  if (isFormElement(target)) {
    let attr = target.getAttribute("action");
    action = attr ? stripBasename(attr, basename) : null;
    method = target.getAttribute("method") || defaultMethod;
    encType = getFormEncType(target.getAttribute("enctype")) || defaultEncType;
    formData = new FormData(target);
  } else if (isButtonElement(target) || isInputElement(target) && (target.type === "submit" || target.type === "image")) {
    let form = target.form;
    if (form == null) {
      throw new Error(
        `Cannot submit a <button> or <input type="submit"> without a <form>`
      );
    }
    let attr = target.getAttribute("formaction") || form.getAttribute("action");
    action = attr ? stripBasename(attr, basename) : null;
    method = target.getAttribute("formmethod") || form.getAttribute("method") || defaultMethod;
    encType = getFormEncType(target.getAttribute("formenctype")) || getFormEncType(form.getAttribute("enctype")) || defaultEncType;
    formData = new FormData(form, target);
    if (!isFormDataSubmitterSupported()) {
      let { name, type, value } = target;
      if (type === "image") {
        let prefix = name ? `${name}.` : "";
        formData.append(`${prefix}x`, "0");
        formData.append(`${prefix}y`, "0");
      } else if (name) {
        formData.append(name, value);
      }
    }
  } else if (isHtmlElement(target)) {
    throw new Error(
      `Cannot submit element that is not <form>, <button>, or <input type="submit|image">`
    );
  } else {
    method = defaultMethod;
    action = null;
    encType = defaultEncType;
    body = target;
  }
  if (formData && encType === "text/plain") {
    body = formData;
    formData = void 0;
  }
  return { action, method: method.toLowerCase(), encType, formData, body };
}
Object.getOwnPropertyNames(Object.prototype).sort().join("\0");
function invariant2(value, message) {
  if (value === false || value === null || typeof value === "undefined") {
    throw new Error(message);
  }
}
function singleFetchUrl(reqUrl, basename, trailingSlashAware, extension) {
  let url = typeof reqUrl === "string" ? new URL(
    reqUrl,
    // This can be called during the SSR flow via PrefetchPageLinksImpl so
    // don't assume window is available
    typeof window === "undefined" ? "server://singlefetch/" : window.location.origin
  ) : reqUrl;
  if (trailingSlashAware) {
    if (url.pathname.endsWith("/")) {
      url.pathname = `${url.pathname}_.${extension}`;
    } else {
      url.pathname = `${url.pathname}.${extension}`;
    }
  } else {
    if (url.pathname === "/") {
      url.pathname = `_root.${extension}`;
    } else if (basename && stripBasename(url.pathname, basename) === "/") {
      url.pathname = `${removeTrailingSlash(basename)}/_root.${extension}`;
    } else {
      url.pathname = `${removeTrailingSlash(url.pathname)}.${extension}`;
    }
  }
  return url;
}
async function loadRouteModule(route, routeModulesCache) {
  if (route.id in routeModulesCache) {
    return routeModulesCache[route.id];
  }
  try {
    let routeModule = await import(
      /* @vite-ignore */
      /* webpackIgnore: true */
      route.module
    );
    routeModulesCache[route.id] = routeModule;
    return routeModule;
  } catch (error) {
    console.error(
      `Error loading route module \`${route.module}\`, reloading page...`
    );
    console.error(error);
    if (window.__reactRouterContext && window.__reactRouterContext.isSpaMode && // @ts-expect-error
    void 0) ;
    window.location.reload();
    return new Promise(() => {
    });
  }
}
function isHtmlLinkDescriptor(object) {
  if (object == null) {
    return false;
  }
  if (object.href == null) {
    return object.rel === "preload" && typeof object.imageSrcSet === "string" && typeof object.imageSizes === "string";
  }
  return typeof object.rel === "string" && typeof object.href === "string";
}
async function getKeyedPrefetchLinks(matches, manifest, routeModules) {
  let links = await Promise.all(
    matches.map(async (match) => {
      let route = manifest.routes[match.route.id];
      if (route) {
        let mod = await loadRouteModule(route, routeModules);
        return mod.links ? mod.links() : [];
      }
      return [];
    })
  );
  return dedupeLinkDescriptors(
    links.flat(1).filter(isHtmlLinkDescriptor).filter((link) => link.rel === "stylesheet" || link.rel === "preload").map(
      (link) => link.rel === "stylesheet" ? { ...link, rel: "prefetch", as: "style" } : { ...link, rel: "prefetch" }
    )
  );
}
function getNewMatchesForLinks(page, nextMatches, currentMatches, manifest, location, mode) {
  let isNew = (match, index) => {
    if (!currentMatches[index]) return true;
    return match.route.id !== currentMatches[index].route.id;
  };
  let matchPathChanged = (match, index) => {
    return (
      // param change, /users/123 -> /users/456
      currentMatches[index].pathname !== match.pathname || // splat param changed, which is not present in match.path
      // e.g. /files/images/avatar.jpg -> files/finances.xls
      currentMatches[index].route.path?.endsWith("*") && currentMatches[index].params["*"] !== match.params["*"]
    );
  };
  if (mode === "assets") {
    return nextMatches.filter(
      (match, index) => isNew(match, index) || matchPathChanged(match, index)
    );
  }
  if (mode === "data") {
    return nextMatches.filter((match, index) => {
      let manifestRoute = manifest.routes[match.route.id];
      if (!manifestRoute || !manifestRoute.hasLoader) {
        return false;
      }
      if (isNew(match, index) || matchPathChanged(match, index)) {
        return true;
      }
      if (match.route.shouldRevalidate) {
        let routeChoice = match.route.shouldRevalidate({
          currentUrl: new URL(
            location.pathname + location.search + location.hash,
            window.origin
          ),
          currentParams: currentMatches[0]?.params || {},
          nextUrl: new URL(page, window.origin),
          nextParams: match.params,
          defaultShouldRevalidate: true
        });
        if (typeof routeChoice === "boolean") {
          return routeChoice;
        }
      }
      return true;
    });
  }
  return [];
}
function getModuleLinkHrefs(matches, manifest, { includeHydrateFallback } = {}) {
  return dedupeHrefs(
    matches.map((match) => {
      let route = manifest.routes[match.route.id];
      if (!route) return [];
      let hrefs = [route.module];
      if (route.clientActionModule) {
        hrefs = hrefs.concat(route.clientActionModule);
      }
      if (route.clientLoaderModule) {
        hrefs = hrefs.concat(route.clientLoaderModule);
      }
      if (includeHydrateFallback && route.hydrateFallbackModule) {
        hrefs = hrefs.concat(route.hydrateFallbackModule);
      }
      if (route.imports) {
        hrefs = hrefs.concat(route.imports);
      }
      return hrefs;
    }).flat(1)
  );
}
function dedupeHrefs(hrefs) {
  return [...new Set(hrefs)];
}
function sortKeys(obj) {
  let sorted = {};
  let keys = Object.keys(obj).sort();
  for (let key of keys) {
    sorted[key] = obj[key];
  }
  return sorted;
}
function dedupeLinkDescriptors(descriptors, preloads) {
  let set = /* @__PURE__ */ new Set();
  new Set(preloads);
  return descriptors.reduce((deduped, descriptor) => {
    let key = JSON.stringify(sortKeys(descriptor));
    if (!set.has(key)) {
      set.add(key);
      deduped.push({ key, link: descriptor });
    }
    return deduped;
  }, []);
}
function useDataRouterContext2() {
  let context = React3.useContext(DataRouterContext);
  invariant2(
    context,
    "You must render this element inside a <DataRouterContext.Provider> element"
  );
  return context;
}
function useDataRouterStateContext() {
  let context = React3.useContext(DataRouterStateContext);
  invariant2(
    context,
    "You must render this element inside a <DataRouterStateContext.Provider> element"
  );
  return context;
}
var FrameworkContext = React3.createContext(void 0);
FrameworkContext.displayName = "FrameworkContext";
function useFrameworkContext() {
  let context = React3.useContext(FrameworkContext);
  invariant2(
    context,
    "You must render this element inside a <HydratedRouter> element"
  );
  return context;
}
function usePrefetchBehavior(prefetch, theirElementProps) {
  let frameworkContext = React3.useContext(FrameworkContext);
  let [maybePrefetch, setMaybePrefetch] = React3.useState(false);
  let [shouldPrefetch, setShouldPrefetch] = React3.useState(false);
  let { onFocus, onBlur, onMouseEnter, onMouseLeave, onTouchStart } = theirElementProps;
  let ref = React3.useRef(null);
  React3.useEffect(() => {
    if (prefetch === "render") {
      setShouldPrefetch(true);
    }
    if (prefetch === "viewport") {
      let callback = (entries) => {
        entries.forEach((entry) => {
          setShouldPrefetch(entry.isIntersecting);
        });
      };
      let observer = new IntersectionObserver(callback, { threshold: 0.5 });
      if (ref.current) observer.observe(ref.current);
      return () => {
        observer.disconnect();
      };
    }
  }, [prefetch]);
  React3.useEffect(() => {
    if (maybePrefetch) {
      let id = setTimeout(() => {
        setShouldPrefetch(true);
      }, 100);
      return () => {
        clearTimeout(id);
      };
    }
  }, [maybePrefetch]);
  let setIntent = () => {
    setMaybePrefetch(true);
  };
  let cancelIntent = () => {
    setMaybePrefetch(false);
    setShouldPrefetch(false);
  };
  if (!frameworkContext) {
    return [false, ref, {}];
  }
  if (prefetch !== "intent") {
    return [shouldPrefetch, ref, {}];
  }
  return [
    shouldPrefetch,
    ref,
    {
      onFocus: composeEventHandlers(onFocus, setIntent),
      onBlur: composeEventHandlers(onBlur, cancelIntent),
      onMouseEnter: composeEventHandlers(onMouseEnter, setIntent),
      onMouseLeave: composeEventHandlers(onMouseLeave, cancelIntent),
      onTouchStart: composeEventHandlers(onTouchStart, setIntent)
    }
  ];
}
function composeEventHandlers(theirHandler, ourHandler) {
  return (event) => {
    theirHandler && theirHandler(event);
    if (!event.defaultPrevented) {
      ourHandler(event);
    }
  };
}
function PrefetchPageLinks({ page, ...linkProps }) {
  let rsc = useIsRSCRouterContext();
  let { nonce: contextNonce } = useFrameworkContext();
  let { router } = useDataRouterContext2();
  let matches = React3.useMemo(
    () => matchRoutes(router.routes, page, router.basename),
    [router.routes, page, router.basename]
  );
  if (!matches) {
    return null;
  }
  if (linkProps.nonce == null && contextNonce) {
    linkProps = { ...linkProps, nonce: contextNonce };
  }
  if (rsc) {
    return /* @__PURE__ */ React3.createElement(RSCPrefetchPageLinksImpl, { page, matches, ...linkProps });
  }
  return /* @__PURE__ */ React3.createElement(PrefetchPageLinksImpl, { page, matches, ...linkProps });
}
function useKeyedPrefetchLinks(matches) {
  let { manifest, routeModules } = useFrameworkContext();
  let [keyedPrefetchLinks, setKeyedPrefetchLinks] = React3.useState([]);
  React3.useEffect(() => {
    let interrupted = false;
    void getKeyedPrefetchLinks(matches, manifest, routeModules).then(
      (links) => {
        if (!interrupted) {
          setKeyedPrefetchLinks(links);
        }
      }
    );
    return () => {
      interrupted = true;
    };
  }, [matches, manifest, routeModules]);
  return keyedPrefetchLinks;
}
function RSCPrefetchPageLinksImpl({
  page,
  matches: nextMatches,
  ...linkProps
}) {
  let location = useLocation();
  let { future } = useFrameworkContext();
  let { basename } = useDataRouterContext2();
  let dataHrefs = React3.useMemo(() => {
    if (page === location.pathname + location.search + location.hash) {
      return [];
    }
    let url = singleFetchUrl(
      page,
      basename,
      future.v8_trailingSlashAwareDataRequests,
      "rsc"
    );
    let hasSomeRoutesWithShouldRevalidate = false;
    let targetRoutes = [];
    for (let match of nextMatches) {
      if (typeof match.route.shouldRevalidate === "function") {
        hasSomeRoutesWithShouldRevalidate = true;
      } else {
        targetRoutes.push(match.route.id);
      }
    }
    if (hasSomeRoutesWithShouldRevalidate && targetRoutes.length > 0) {
      url.searchParams.set("_routes", targetRoutes.join(","));
    }
    return [url.pathname + url.search];
  }, [
    basename,
    future.v8_trailingSlashAwareDataRequests,
    page,
    location,
    nextMatches
  ]);
  return /* @__PURE__ */ React3.createElement(React3.Fragment, null, dataHrefs.map((href) => /* @__PURE__ */ React3.createElement("link", { key: href, rel: "prefetch", as: "fetch", href, ...linkProps })));
}
function PrefetchPageLinksImpl({
  page,
  matches: nextMatches,
  ...linkProps
}) {
  let location = useLocation();
  let { future, manifest, routeModules } = useFrameworkContext();
  let { basename } = useDataRouterContext2();
  let { loaderData, matches } = useDataRouterStateContext();
  let newMatchesForData = React3.useMemo(
    () => getNewMatchesForLinks(
      page,
      nextMatches,
      matches,
      manifest,
      location,
      "data"
    ),
    [page, nextMatches, matches, manifest, location]
  );
  let newMatchesForAssets = React3.useMemo(
    () => getNewMatchesForLinks(
      page,
      nextMatches,
      matches,
      manifest,
      location,
      "assets"
    ),
    [page, nextMatches, matches, manifest, location]
  );
  let dataHrefs = React3.useMemo(() => {
    if (page === location.pathname + location.search + location.hash) {
      return [];
    }
    let routesParams = /* @__PURE__ */ new Set();
    let foundOptOutRoute = false;
    nextMatches.forEach((m) => {
      let manifestRoute = manifest.routes[m.route.id];
      if (!manifestRoute || !manifestRoute.hasLoader) {
        return;
      }
      if (!newMatchesForData.some((m2) => m2.route.id === m.route.id) && m.route.id in loaderData && routeModules[m.route.id]?.shouldRevalidate) {
        foundOptOutRoute = true;
      } else if (manifestRoute.hasClientLoader) {
        foundOptOutRoute = true;
      } else {
        routesParams.add(m.route.id);
      }
    });
    if (routesParams.size === 0) {
      return [];
    }
    let url = singleFetchUrl(
      page,
      basename,
      future.v8_trailingSlashAwareDataRequests,
      "data"
    );
    if (foundOptOutRoute && routesParams.size > 0) {
      url.searchParams.set(
        "_routes",
        nextMatches.filter((m) => routesParams.has(m.route.id)).map((m) => m.route.id).join(",")
      );
    }
    return [url.pathname + url.search];
  }, [
    basename,
    future.v8_trailingSlashAwareDataRequests,
    loaderData,
    location,
    manifest,
    newMatchesForData,
    nextMatches,
    page,
    routeModules
  ]);
  let moduleHrefs = React3.useMemo(
    () => getModuleLinkHrefs(newMatchesForAssets, manifest),
    [newMatchesForAssets, manifest]
  );
  let keyedPrefetchLinks = useKeyedPrefetchLinks(newMatchesForAssets);
  return /* @__PURE__ */ React3.createElement(React3.Fragment, null, dataHrefs.map((href) => /* @__PURE__ */ React3.createElement("link", { key: href, rel: "prefetch", as: "fetch", href, ...linkProps })), moduleHrefs.map((href) => /* @__PURE__ */ React3.createElement("link", { key: href, rel: "modulepreload", href, ...linkProps })), keyedPrefetchLinks.map(({ key, link }) => (
    // these don't spread `linkProps` because they are full link descriptors
    // already with their own props
    /* @__PURE__ */ React3.createElement(
      "link",
      {
        key,
        nonce: linkProps.nonce,
        ...link,
        crossOrigin: link.crossOrigin ?? linkProps.crossOrigin
      }
    )
  )));
}
function mergeRefs(...refs) {
  return (value) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") {
        ref(value);
      } else if (ref != null) {
        ref.current = value;
      }
    });
  };
}
var isBrowser2 = typeof window !== "undefined" && typeof window.document !== "undefined" && typeof window.document.createElement !== "undefined";
try {
  if (isBrowser2) {
    window.__reactRouterVersion = // @ts-expect-error
    "7.18.2";
  }
} catch (e) {
}
var Link = React3.forwardRef(
  function LinkWithRef({
    onClick,
    discover = "render",
    prefetch = "none",
    relative,
    reloadDocument,
    replace: replace2,
    mask,
    state,
    target,
    to,
    preventScrollReset,
    viewTransition,
    defaultShouldRevalidate,
    ...rest
  }, forwardedRef) {
    let { basename, navigator: navigator2, useTransitions } = React3.useContext(NavigationContext);
    let isAbsolute = typeof to === "string" && ABSOLUTE_URL_REGEX.test(to);
    let parsed = parseToInfo(to, basename);
    to = parsed.to;
    let href = useHref(to, { relative });
    let location = useLocation();
    let maskedHref = null;
    if (mask) {
      let resolved = resolveTo(
        mask,
        [],
        location.mask ? location.mask.pathname : "/",
        true
      );
      if (basename !== "/") {
        resolved.pathname = resolved.pathname === "/" ? basename : joinPaths([basename, resolved.pathname]);
      }
      maskedHref = navigator2.createHref(resolved);
    }
    let [shouldPrefetch, prefetchRef, prefetchHandlers] = usePrefetchBehavior(
      prefetch,
      rest
    );
    let internalOnClick = useLinkClickHandler(to, {
      replace: replace2,
      mask,
      state,
      target,
      preventScrollReset,
      relative,
      viewTransition,
      defaultShouldRevalidate,
      useTransitions
    });
    function handleClick(event) {
      if (onClick) onClick(event);
      if (!event.defaultPrevented) {
        internalOnClick(event);
      }
    }
    let isSpaLink = !(parsed.isExternal || reloadDocument);
    let link = (
      // eslint-disable-next-line jsx-a11y/anchor-has-content
      /* @__PURE__ */ React3.createElement(
        "a",
        {
          ...rest,
          ...prefetchHandlers,
          href: (isSpaLink ? maskedHref : void 0) || parsed.absoluteURL || href,
          onClick: isSpaLink ? handleClick : onClick,
          ref: mergeRefs(forwardedRef, prefetchRef),
          target,
          "data-discover": !isAbsolute && discover === "render" ? "true" : void 0
        }
      )
    );
    return shouldPrefetch && !isAbsolute ? /* @__PURE__ */ React3.createElement(React3.Fragment, null, link, /* @__PURE__ */ React3.createElement(PrefetchPageLinks, { page: href })) : link;
  }
);
Link.displayName = "Link";
var NavLink = React3.forwardRef(
  function NavLinkWithRef({
    "aria-current": ariaCurrentProp = "page",
    caseSensitive = false,
    className: classNameProp = "",
    end = false,
    style: styleProp,
    to,
    viewTransition,
    children,
    ...rest
  }, ref) {
    let path = useResolvedPath(to, { relative: rest.relative });
    let location = useLocation();
    let routerState = React3.useContext(DataRouterStateContext);
    let { navigator: navigator2, basename } = React3.useContext(NavigationContext);
    let isTransitioning = routerState != null && // Conditional usage is OK here because the usage of a data router is static
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useViewTransitionState(path) && viewTransition === true;
    let toPathname = navigator2.encodeLocation ? navigator2.encodeLocation(path).pathname : path.pathname;
    let locationPathname = location.pathname;
    let nextLocationPathname = routerState && routerState.navigation && routerState.navigation.location ? routerState.navigation.location.pathname : null;
    if (!caseSensitive) {
      locationPathname = locationPathname.toLowerCase();
      nextLocationPathname = nextLocationPathname ? nextLocationPathname.toLowerCase() : null;
      toPathname = toPathname.toLowerCase();
    }
    if (nextLocationPathname && basename) {
      nextLocationPathname = stripBasename(nextLocationPathname, basename) || nextLocationPathname;
    }
    const endSlashPosition = toPathname !== "/" && toPathname.endsWith("/") ? toPathname.length - 1 : toPathname.length;
    let isActive = locationPathname === toPathname || !end && locationPathname.startsWith(toPathname) && locationPathname.charAt(endSlashPosition) === "/";
    let isPending = nextLocationPathname != null && (nextLocationPathname === toPathname || !end && nextLocationPathname.startsWith(toPathname) && nextLocationPathname.charAt(toPathname.length) === "/");
    let renderProps = {
      isActive,
      isPending,
      isTransitioning
    };
    let ariaCurrent = isActive ? ariaCurrentProp : void 0;
    let className;
    if (typeof classNameProp === "function") {
      className = classNameProp(renderProps);
    } else {
      className = [
        classNameProp,
        isActive ? "active" : null,
        isPending ? "pending" : null,
        isTransitioning ? "transitioning" : null
      ].filter(Boolean).join(" ");
    }
    let style = typeof styleProp === "function" ? styleProp(renderProps) : styleProp;
    return /* @__PURE__ */ React3.createElement(
      Link,
      {
        ...rest,
        "aria-current": ariaCurrent,
        className,
        ref,
        style,
        to,
        viewTransition
      },
      typeof children === "function" ? children(renderProps) : children
    );
  }
);
NavLink.displayName = "NavLink";
var Form = React3.forwardRef(
  ({
    discover = "render",
    fetcherKey,
    navigate,
    reloadDocument,
    replace: replace2,
    state,
    method = defaultMethod,
    action,
    onSubmit,
    relative,
    preventScrollReset,
    viewTransition,
    defaultShouldRevalidate,
    ...props
  }, forwardedRef) => {
    let { useTransitions } = React3.useContext(NavigationContext);
    let submit = useSubmit();
    let formAction = useFormAction(action, { relative });
    let formMethod = method.toLowerCase() === "get" ? "get" : "post";
    let isAbsolute = typeof action === "string" && ABSOLUTE_URL_REGEX.test(action);
    let submitHandler = (event) => {
      onSubmit && onSubmit(event);
      if (event.defaultPrevented) return;
      event.preventDefault();
      let submitter = event.nativeEvent.submitter;
      let submitMethod = submitter?.getAttribute("formmethod") || method;
      let doSubmit = () => submit(submitter || event.currentTarget, {
        fetcherKey,
        method: submitMethod,
        navigate,
        replace: replace2,
        state,
        relative,
        preventScrollReset,
        viewTransition,
        defaultShouldRevalidate
      });
      if (useTransitions && navigate !== false) {
        React3.startTransition(() => doSubmit());
      } else {
        doSubmit();
      }
    };
    return /* @__PURE__ */ React3.createElement(
      "form",
      {
        ref: forwardedRef,
        method: formMethod,
        action: formAction,
        onSubmit: reloadDocument ? onSubmit : submitHandler,
        ...props,
        "data-discover": !isAbsolute && discover === "render" ? "true" : void 0
      }
    );
  }
);
Form.displayName = "Form";
function getDataRouterConsoleError2(hookName) {
  return `${hookName} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`;
}
function useDataRouterContext3(hookName) {
  let ctx = React3.useContext(DataRouterContext);
  invariant(ctx, getDataRouterConsoleError2(hookName));
  return ctx;
}
function useLinkClickHandler(to, {
  target,
  replace: replaceProp,
  mask,
  state,
  preventScrollReset,
  relative,
  viewTransition,
  defaultShouldRevalidate,
  useTransitions
} = {}) {
  let navigate = useNavigate();
  let location = useLocation();
  let path = useResolvedPath(to, { relative });
  return React3.useCallback(
    (event) => {
      if (shouldProcessLinkClick(event, target)) {
        event.preventDefault();
        let replace2 = replaceProp !== void 0 ? replaceProp : createPath(location) === createPath(path);
        let doNavigate = () => navigate(to, {
          replace: replace2,
          mask,
          state,
          preventScrollReset,
          relative,
          viewTransition,
          defaultShouldRevalidate
        });
        if (useTransitions) {
          React3.startTransition(() => doNavigate());
        } else {
          doNavigate();
        }
      }
    },
    [
      location,
      navigate,
      path,
      replaceProp,
      mask,
      state,
      target,
      to,
      preventScrollReset,
      relative,
      viewTransition,
      defaultShouldRevalidate,
      useTransitions
    ]
  );
}
var fetcherId = 0;
var getUniqueFetcherId = () => `__${String(++fetcherId)}__`;
function useSubmit() {
  let { router } = useDataRouterContext3(
    "useSubmit"
    /* UseSubmit */
  );
  let { basename } = React3.useContext(NavigationContext);
  let currentRouteId = useRouteId();
  let routerFetch = router.fetch;
  let routerNavigate = router.navigate;
  return React3.useCallback(
    async (target, options = {}) => {
      let { action, method, encType, formData, body } = getFormSubmissionInfo(
        target,
        basename
      );
      if (options.navigate === false) {
        let key = options.fetcherKey || getUniqueFetcherId();
        await routerFetch(key, currentRouteId, options.action || action, {
          defaultShouldRevalidate: options.defaultShouldRevalidate,
          preventScrollReset: options.preventScrollReset,
          formData,
          body,
          formMethod: options.method || method,
          formEncType: options.encType || encType,
          flushSync: options.flushSync
        });
      } else {
        await routerNavigate(options.action || action, {
          defaultShouldRevalidate: options.defaultShouldRevalidate,
          preventScrollReset: options.preventScrollReset,
          formData,
          body,
          formMethod: options.method || method,
          formEncType: options.encType || encType,
          replace: options.replace,
          state: options.state,
          fromRouteId: currentRouteId,
          flushSync: options.flushSync,
          viewTransition: options.viewTransition
        });
      }
    },
    [routerFetch, routerNavigate, basename, currentRouteId]
  );
}
function useFormAction(action, { relative } = {}) {
  let { basename } = React3.useContext(NavigationContext);
  let routeContext = React3.useContext(RouteContext);
  invariant(routeContext, "useFormAction must be used inside a RouteContext");
  let [match] = routeContext.matches.slice(-1);
  let path = { ...useResolvedPath(action ? action : ".", { relative }) };
  let location = useLocation();
  if (action == null) {
    path.search = location.search;
    let params = new URLSearchParams(path.search);
    let indexValues = params.getAll("index");
    let hasNakedIndexParam = indexValues.some((v) => v === "");
    if (hasNakedIndexParam) {
      params.delete("index");
      indexValues.filter((v) => v).forEach((v) => params.append("index", v));
      let qs = params.toString();
      path.search = qs ? `?${qs}` : "";
    }
  }
  if ((!action || action === ".") && match.route.index) {
    path.search = path.search ? path.search.replace(/^\?/, "?index&") : "?index";
  }
  if (basename !== "/") {
    path.pathname = path.pathname === "/" ? basename : joinPaths([basename, path.pathname]);
  }
  return createPath(path);
}
function useViewTransitionState(to, { relative } = {}) {
  let vtContext = React3.useContext(ViewTransitionContext);
  invariant(
    vtContext != null,
    "`useViewTransitionState` must be used within `react-router-dom`'s `RouterProvider`.  Did you accidentally import `RouterProvider` from `react-router`?"
  );
  let { basename } = useDataRouterContext3(
    "useViewTransitionState"
    /* useViewTransitionState */
  );
  let path = useResolvedPath(to, { relative });
  if (!vtContext.isTransitioning) {
    return false;
  }
  let currentPath = stripBasename(vtContext.currentLocation.pathname, basename) || vtContext.currentLocation.pathname;
  let nextPath = stripBasename(vtContext.nextLocation.pathname, basename) || vtContext.nextLocation.pathname;
  return matchPath(path.pathname, nextPath) != null || matchPath(path.pathname, currentPath) != null;
}

const __federation_var_ecpstorestore = await __federation_method_getRemote("ecp-store" , "./store");
 let store = __federation_method_unwrapDefault(__federation_var_ecpstorestore); 
 let {setStore} = __federation_var_ecpstorestore;
const STORE_PERSISTENCE_KEY = "ecp-store-persistence";
let isStoreRestorationComplete = false;
let storeRestorationPromise = null;
let resolveStoreRestoration = null;
async function waitForStoreRestoration() {
  if (isStoreRestorationComplete) {
    return Promise.resolve();
  }
  if (!storeRestorationPromise) {
    storeRestorationPromise = new Promise((resolve) => {
      resolveStoreRestoration = resolve;
    });
  }
  return storeRestorationPromise;
}
const clearAllECPData = async () => {
  try {
    localStorage.clear();
    setStore(RootReducer);
  } catch (error) {
    console.error("Failed to reset ECP data:", error);
    localStorage.clear();
  }
};
function saveStateOnRefresh() {
  try {
    const state = store.getState();
    localStorage.setItem(STORE_PERSISTENCE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Error saving state on refresh:", error);
  }
}
function restoreStateAfterRefresh() {
  try {
    if (!storeRestorationPromise) {
      storeRestorationPromise = new Promise((resolve) => {
        resolveStoreRestoration = resolve;
      });
    }
    let navigationType = "navigate";
    if ("performance" in window && "getEntriesByType" in performance) {
      const performanceNavigation = performance.getEntriesByType("navigation")[0];
      navigationType = performanceNavigation && performanceNavigation.type || "navigate";
    } else {
      navigationType = performance.navigation?.type === 1 ? "reload" : "navigate";
    }
    const currentPath = window.location.pathname;
    const isLoginPage = currentPath === "/" || currentPath === "/login" || currentPath.includes("login");
    const persistedState = localStorage.getItem(STORE_PERSISTENCE_KEY);
    const parsedStateKey = JSON.parse(persistedState);
    const oldParseUserId = parsedStateKey?.loginReducer?.items?.user_id;
    const userAuthData = localStorage.getItem("userAuthData");
    const parsedUserData = JSON.parse(userAuthData);
    const ShouldsameUSerID = oldParseUserId === parsedUserData?.user_id ? true : false;
    const shouldRestore = navigationType === "reload" || navigationType === "navigate" || navigationType === "back_forward" || // Duplicate tab scenario with browser compatibility check
    document.referrer && document.referrer !== "" && navigationType === "back_forward" && !isLoginPage && window.location && window.location.origin && document.referrer.includes(window.location.origin);
    if (shouldRestore && !isLoginPage && ShouldsameUSerID) {
      if (persistedState) {
        const parsedState = JSON.parse(persistedState);
        const hasValidAuth = parsedState?.loginReducer?.items && parsedState?.loginReducer?.status === "succeeded" && parsedState?.loginReducer?.items?.username;
        if (hasValidAuth) {
          const restoreReducer = () => parsedState;
          store.replaceReducer(restoreReducer);
          Promise.resolve().then(async () => {
            const { RootReducer: RootReducer2 } = await __vitePreload(async () => { const { RootReducer: RootReducer2 } = await import('./root-reducer-C4lwCjQu.js').then(n => n.W);return { RootReducer: RootReducer2 }},true              ?[]:void 0);
            setStore(RootReducer2);
          });
        } else {
          localStorage.removeItem(STORE_PERSISTENCE_KEY);
        }
      }
    }
    isStoreRestorationComplete = true;
    if (resolveStoreRestoration) {
      resolveStoreRestoration();
      resolveStoreRestoration = null;
    }
    console.log("Store state after refresh restoration:", store.getState());
  } catch (error) {
    console.error("Error restoring state after refresh:", error);
    localStorage.clear();
    isStoreRestorationComplete = true;
    if (resolveStoreRestoration) {
      resolveStoreRestoration();
      resolveStoreRestoration = null;
    }
  }
}
function setupRefreshPersistence() {
  window.addEventListener("beforeunload", saveStateOnRefresh);
}

export { Utils as U, applyClientSideFilters as a, applyPagination as b, analytics as c, restoreStateAfterRefresh as d, setupRefreshPersistence as e, fetchAnalyticsConfig as f, clearAllECPData as g, registerAnalyticsAPI as r, sortTableData as s, trackLogin as t, waitForStoreRestoration as w };
