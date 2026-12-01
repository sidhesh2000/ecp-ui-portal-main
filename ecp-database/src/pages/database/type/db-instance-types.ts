export type StatusType = "idle" | "loading" | "succeeded" | "failed";
export type AlertType = "success" | "error" | "info" | "warning" | null;
export type DialogType = "" | "deleteSingle" | "deleteBulk";

export interface RootState {
  dbInstanceReducer: any;
  availabilityZonesReducer: any;
  launchInstanceReducer: any;
  flavorReducer: any;
  datastoreReducer: any;
  configGroupReducer: any;
  dbBackupReducer: any;
}
