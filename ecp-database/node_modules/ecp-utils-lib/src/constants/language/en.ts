const LabelKeyConfig = {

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
            'nextCaps': "NEXT",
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
            'launchInstanceCaps': "LAUNCH INSTANCE",
            'reviewAndLaunch': "REVIEW & LAUNCH",
            'LaunchBaremetal': "LAUNCH BARE METAL",
            'details': "Details",
            'resources': "Resources",
            'networking': "Networking",
            'optional': "Optional",
            'vmNameCannotContainMetal': "VM name cannot contain the word 'Metal'",
            'baremetalBootSourceInfo': "Important: For Bare Metal provisioning, Image is the only supported boot source. Options such as Volume, Volume Snapshot, and Instance Snapshot are not available. Additional data volumes can be attached separately if supported by the environment."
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
        'imageOverview': {
            "image": "Image",
            "id": "ID",
            "name": "Name",
            "status": "Status",
            "active": "Active",
            "size": "Size",
            'minRAM': 'Min RAM',
            'diskFormat': "Disk Format",
            'containerFormat': "Container Format",
            'createdAt': "Created At",
            'updatedAt': "Updated At",
            "security": "Security",
            "owner": "Owner",
            "filename": "File Name",
            "visibility": "Visibility",
            "protected": "Protected",
            "checksum": "Check Sum",
            "customProperties": "Custom Properties",
            "type": "Type",
            "minDisk": "Min Disk",
            "notAvailable": "No data available.",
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
            'name': 'Name',
            'subnetAssociated': 'Subnet Associated',
            'shared': 'Shared',
            'external': 'External',
            'status': 'Status',
            'adminStateUp': 'Admin State',
            'networkSummary': 'Network Summary',
            'totalNetworks': 'Total Networks',
            'active': 'Active',
            'down': 'Down',
            'error': 'Error'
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
            'name': 'Name',
            'adminState': 'Admin State',
            "id": "ID",
            "projectId": "Project ID",
            "shared": "Shared",
            "externalNetworks": "External Networks",
            "MTU": "MTU",
        },
        'subnets': {
            'name': 'Name',
            'networkAddress': 'Network Address',
            'IPVersion': 'IP Version',
            'gateWayIP': 'Gateway IP',
        },
        "ports": {
            'name': 'Name',
            'fixedIps': 'Fixed IPs',
            'macAddress': 'MAC Address',
            'attachedDevice': 'Attached Device',
            'status': 'Status',
            'adminState': 'Admin State'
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
            "releaseBulkIPModalTitle": "Confirm Release Floating IPs",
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
            "resourceType": "Type",
        },


        "resourceTypeDetailsDataFound": {
            "resourceDetailsLoadErrorDetails": "Error loading Resource Details",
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
            "canceldBtn": "Cancel",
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
            "cancelBtn": "Cancel",
        },
        "shareSnapshot": {
            "title": "Create Share Snapshot",
            "subTitle": "Share Snapshots Are Used For Storing Share Changes And Creating Shares.",
            "shareName": "Share Name",
            "snapshotName": "Share Snapshot Name",
            "description": "Description",
            "createBtn": "Create Snapshot",
            "cancelBtn": "Cancel",
            'graphTitleTwo': "Number of Share Snapshot",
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
            "PwdPlaceholder": "Add Password here",
        },

        "share_group_snapshot": {

            "muiltipleDelBtn": "DELETE SHARE GROUP SNAPSHOT",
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
}

export default LabelKeyConfig;