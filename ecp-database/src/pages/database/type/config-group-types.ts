export type StatusType = "idle" | "loading" | "succeeded" | "failed";
export type AlertType = "success" | "error" | "info" | "warning" | null;
export type DialogType = "" | "deleteSingle" | "deleteBulk" | "update" | "duplicate";

export interface DataItemType {
  refresh?: boolean;
}

export interface ConfigGroupType {
  id: string;
  name: string;
  description: string;
  datastore_name: string;
  datastore_version_name: string;
}

export interface ConfigGroupDataType {
  id: string;
  name: string;
  configGroupName: any;
  description: string;
  dataStore: string;
  dataStoreVersion: string;
  actionButton: any;
}

export interface CreateConfigGroupPayload {
  name: string;
  description?: string;
  datastore_id: string;
  datastore_version_id: string;
}

export interface DeleteConfigGroupPayload {
  ids: string[];
}

export interface UpdateConfigGroupPayload {
  configuration_id: string;
  name: string;
  description: string;
}

export interface DuplicateConfigGroupPayload {
  configuration_id: string;
  name: string;
  description: string;
}

export interface DatastoreOptionType {
  label: string;
  datastore_id: string;
  datastore_version_id: string;
}

export interface ConfigGroupInitialStateType {
  items: { configGroupList: { data: ConfigGroupType[] } | null };
  status: {
    configGroupListStatus: StatusType;
    createConfigGroupStatus: StatusType;
    deleteConfigGroupStatus: StatusType;
    updateConfigGroupStatus: StatusType;
    duplicateConfigGroupStatus: StatusType;
  };
  error: string | null;
}

export interface RootState {
  configGroupReducer: ConfigGroupInitialStateType;
  datastoreReducer: any;
}