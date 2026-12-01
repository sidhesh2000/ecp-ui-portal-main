// ✅ Single source of truth
export const BASIC_ACTIONS_BY_STATUS = {
    ACTIVE: [
        "associate_floating_ip",
        "attach_interface",
        "attach_volume",
        "console",
        "create_snapshot",
        "delete_instance",
        "detach_interface",
        "detach_volume",
        "disassociate_floating_ip",
        "edit_instance",
        "edit_port_security_group",
        "edit_security_groups",
        "hard_reboot",
        "lock_instance",
        "pause_instance",
        "rebuild_instance",
        "resize_instance",
        "rescue_instance",
        "shelve_instance",
        "soft_reboot",
        "stop_instance",
        "suspend_instance",
        "unlock_instance",
        "update_metadata",
        "view_log",
    ],

    SHUTOFF: [
        "associate_floating_ip",
        "attach_interface",
        "create_snapshot",
        "delete_instance",
        "detach_interface",
        "disassociate_floating_ip",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "rebuild_instance",
        "resize_instance",
        "shelve_instance",
        "start_instance",
        "unlock_instance",
        "update_metadata",
    ],

    PAUSED: [
        "associate_floating_ip",
        "create_snapshot",
        "delete_instance",
        "disassociate_floating_ip",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "resume_instance",
        "shelve_instance",
        "unlock_instance",
        "update_metadata",
    ],

    SUSPENDED: [
        "associate_floating_ip",
        "delete_instance",
        "disassociate_floating_ip",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "resume_instance",
        "shelve_instance",
        "unlock_instance",
        "update_metadata",
    ],

    SHELVED: [
        "delete_instance",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "unshelve_instance",
        "update_metadata",
    ],

    SHELVED_OFFLOADED: [
        "delete_instance",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "unshelve_instance",
        "update_metadata",
    ],

    RESCUED: [
        "delete_instance",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "unrescue_instance",
        "update_metadata",
    ],

    ERROR: [
        "delete_instance",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
    ],

    REBOOT: [
        "associate_floating_ip",
        "delete_instance",
        "disassociate_floating_ip",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "shutoff_instance",
        "unlock_instance",
        "update_metadata",
    ],

    "HARD REBOOT": [
        "associate_floating_ip",
        "delete_instance",
        "disassociate_floating_ip",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "shutoff_instance",
        "unlock_instance",
        "update_metadata",
    ],

    "RESIZE/MIGRATE": [
        "associate_floating_ip",
        "delete_instance",
        "disassociate_floating_ip",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "shutoff_instance",
        "unlock_instance",
        "update_metadata",
    ],

    "CONFIRM OR REVERT RESIZE/MIGRATE": [
        "associate_floating_ip",
        "confirm_resize",
        "delete_instance",
        "disassociate_floating_ip",
        "edit_instance",
        "edit_port_security_group",
        "lock_instance",
        "revert_resize",
        "shutoff_instance",
        "unlock_instance",
        "update_metadata",
    ],
    "VERIFY_RESIZE": [
        "confirm_resize",
        "revert_resize",
        "associate_floating_ip",
        "disassociate_floating_ip",
        "edit_instance",
        "update_metadata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "shutoff_instance",
        "delete_instance",
    ],
    "BUILD": [
        "associate_floating_ip",
        "disassociate_floating_ip",
        "edit_instance",
        "update_metdata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "delete_instance",
    ],
    "BUILDING": [
        "associate_floating_ip",
        "disassociate_floating_ip",
        "edit_instance",
        "update_metdata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "delete_instance",
    ],
    "STOPPED": [
        "start_instance",
        "create_snapshot",
        "associate_floating_ip",
        "disassociate_floating_ip",
        "attach_interface",
        "detach_interface",
        "edit_instance",
        "update_metadata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "resize_instance",
        "rebuild_instance",
        "delete_instance",
    ],
    "RESCUE": [
        "edit_instance",
        "update_metdata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "unrescue_instance",
        "delete_instance",
    ],
    "RESIZE": [
        "associate_floating_ip",
        "disassociate_floating_ip",
        "edit_instance",
        "update_metdata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "shutoff_instance",
        "delete_instance",
    ],
    "RESIZED": [
        "associate_floating_ip",
        "disassociate_floating_ip",
        "edit_instance",
        "update_metdata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "shutoff_instance",
        "delete_instance",
    ],
    "MIGRATE": [
        "associate_floating_ip",
        "disassociate_floating_ip",
        "edit_instance",
        "update_metdata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "shutoff_instance",
        "delete_instance",
    ],
    "MIGRATING": [
        "console",
        "view_log",
        // "associate_floating_ip",
        // "disassociate_floating_ip",
        // "edit_instance",
        // "update_metdata",
        // "edit_port_security_group",
        // "lock_instance",
        // "unlock_instance",
        // "shutoff_instance",
        // "delete_instance",
    ],
    "REVERT_RESIZE": [
        "confirm_resize",
        "revert_resize",
        "associate_floating_ip",
        "disassociate_floating_ip",
        "edit_instance",
        "update_metdata",
        "edit_port_security_group",
        "lock_instance",
        "unlock_instance",
        "shutoff_instance",
        "delete_instance",
    ],
    "PASSWORD": [
        "view_log",
    ],
    "SOFT_DELETE": [
        "delete_instance",
    ]
} as const;

/**
 *  Status type inferred automatically
 */
export type InstanceStatus = keyof typeof BASIC_ACTIONS_BY_STATUS;

/**
 *  Getter with ACTIVE as default if status is empty / invalid
 */

export const getActionsByStatus = (status?: string, lockStatus?: string | boolean, floatingIpAssociated?: boolean): string[] => {
    const normalizedStatus =
        status && (status as keyof typeof BASIC_ACTIONS_BY_STATUS) in BASIC_ACTIONS_BY_STATUS
            ? (status as keyof typeof BASIC_ACTIONS_BY_STATUS)
            : "ACTIVE";

    // Get base actions for the status
    const baseActions = [...BASIC_ACTIONS_BY_STATUS[normalizedStatus]];
    
    // Filter actions based on lock status
    const isLocked = lockStatus === "Locked" || lockStatus === true;
    
    return baseActions.filter(action => {
        // If instance is locked, only show unlock_instance (remove lock_instance)
        if (isLocked && action === "lock_instance") {
            return false;
        }
        // If instance is unlocked, only show lock_instance (remove unlock_instance)
        if (!isLocked && action === "unlock_instance") {
            return false;
        }
        
        // Floating IP association logic
        if (floatingIpAssociated !== undefined) {
            // If floating IP is already associated, only show disassociate (remove associate)
            if (floatingIpAssociated && action === "associate_floating_ip") {
                return false;
            }
            // If floating IP is not associated, only show associate (remove disassociate)
            if (!floatingIpAssociated && action === "disassociate_floating_ip") {
                return false;
            }
        }
        
        return true;
    });
};


type ActionItem = {
    id: string;
    label: string;
    baremetalLabel?: string; // Optional baremetal-specific label
};

const myArray: ActionItem[] = [
    {
        "id": "create_snapshot",
        "label": "Create Snapshot"
    },
    {
        "id": "associate_floating_ip",
        "label": "Associate Floating IP"
    },
    {
        "id": "disassociate_floating_ip",
        "label": "Disassociate Floating IP"
    },
    {
        "id": "attach_interface",
        "label": "Attach Interface"
    },
    {
        "id": "detach_interface",
        "label": "Detach Interface"
    },
    {
        "id": "edit_instance",
        "label": "Edit Instance",
        "baremetalLabel": "Edit Baremetal"
    },
    {
        "id": "attach_volume",
        "label": "Attach Volume"
    },
    {
        "id": "detach_volume",
        "label": "Detach Volume"
    },
    {
        "id": "update_metadata",
        "label": "Update Metadata"
    },
    {
        "id": "edit_security_groups",
        "label": "Edit Security Groups"
    },
    {
        "id": "edit_port_security_groups",
        "label": "Edit Port Security Groups"
    },
    {
        "id": "remove_security_groups",
        "label": "Remove Security Groups"
    },
    {
        "id": "console",
        "label": "Console"
    },
    {
        "id": "view_log",
        "label": "View Log"
    },
    {
        "id": "rescue_instance",
        "label": "Rescue Instance",
        "baremetalLabel": "Rescue Baremetal"
    },
    {
        "id": "pause_instance",
        "label": "Pause Instance",
        "baremetalLabel": "Pause Baremetal"
    },
    {
        "id": "suspend_instance",
        "label": "Suspend Instance",
        "baremetalLabel": "Suspend Baremetal"
    },
    {
        "id": "shelve_instance",
        "label": "Shelve Instance",
        "baremetalLabel": "Shelve Baremetal"
    },
    {
        "id": "resize_instance",
        "label": "Resize Instance",
        "baremetalLabel": "Resize Baremetal"
    },
    {
        "id": "lock_instance",
        "label": "Lock Instance",
        "baremetalLabel": "Lock Baremetal"
    },
    {
        "id": "soft_reboot",
        "label": "Soft Reboot Instance",
        "baremetalLabel": "Soft Reboot Baremetal"
    },
    {
        "id": "hard_reboot",
        "label": "Hard Reboot Instance",
        "baremetalLabel": "Hard Reboot Baremetal"
    },
    {
        "id": "start_instance",
        "label": "Start Instance",
        "baremetalLabel": "Start Baremetal"
    },
    {
        "id": "stop_instance",
        "label": "Shut Off Instance",
        "baremetalLabel": "Shut Off Baremetal"
    },
    {
        "id": "rebuild_instance",
        "label": "Rebuild Instance",
        "baremetalLabel": "Rebuild Baremetal"
    },
    {
        "id": "delete_instance",
        "label": "Delete Instance",
        "baremetalLabel": "Delete Baremetal"
    },
    {
        "id": "unpause_instance",
        "label": "Unpause Instance",
        "baremetalLabel": "Unpause Baremetal"
    },
    {
        "id": "resume_instance",
        "label": "Resume Instance",
        "baremetalLabel": "Resume Baremetal"
    },
    {
        "id": "unshelve_instance",
        "label": "Unshelve Instance",
        "baremetalLabel": "Unshelve Baremetal"
    },
    {
        "id": "unlock_instance",
        "label": "Unlock Instance",
        "baremetalLabel": "Unlock Baremetal"
    },
    {
        "id": "unrescue_instance",
        "label": "Unrescue Instance",
        "baremetalLabel": "Unrescue Baremetal"
    },
    {
        "id": "confirm_resize",
        "label": "Confirm Resize"
    },
    {
        "id": "revert_resize",
        "label": "Revert Resize"
    },
    {
        "id": "update_metdata",
        "label": "Update Metdata"
    }
]


export const getLabelById = (id: string, isBaremetal?: boolean): string | undefined => {
    const item = myArray.find(item => item.id === id);
    if (!item) return undefined;
    
    // Return baremetal-specific label if requested and available
    if (isBaremetal && item.baremetalLabel) {
        return item.baremetalLabel;
    }
    
    return item.label;
};