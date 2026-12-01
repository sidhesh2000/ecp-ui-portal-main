import { store } from "ecp-store/store";
export type RootState = ReturnType<typeof store.getState>;

export interface rowFieldType {
  label: string;
  value: string;
}
export type AlertType = "success" | "error" | "info" | "warning" | null;
export type DeleteMode = "singleDelete" | "bulkDelete";
export type DialogType = "delete_type" | "delete_confirm" | null;

export interface MetadataSelectionInfo {
  key?: string;
  value?: string;
  isSelect?: boolean;
}

export interface Metadata {
  key: string;
  value: string;
  isSelect?: boolean;
}

export type metaDataInput = Record<string, string>;
