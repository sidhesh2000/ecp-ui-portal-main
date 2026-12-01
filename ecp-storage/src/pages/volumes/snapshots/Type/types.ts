export type ModalType = "edit_snapshot" | "update_MetaData" | "singleDelete" | "bulkDelete" | null;

//edit moda types
export interface EditInputType {
  name?: string;
  description?: string;
  metadata?: {
    enc: string;
  }
}


//api response types

export interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

export interface VolumeSnapshotListType {
  id: string;
  name: string;
  description: string;
  size: string;
  status: string;
  group_snapshot_id: string;
  group_snapshot_name: string;
  group_snapshot: string;
  volume_name: string;
  volume_id: string;
  bootable?: string;
  metadata?: {
    enc: string;
  }
}

export interface VolumeSnapshotRowType extends VolumeSnapshotListType {
  actionButton: React.ReactNode;
}

// Define API response structure
export interface VolumeSnapshotResponse {
  data: VolumeSnapshotListType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

export interface VolumeSnapshotState {
  items: VolumeSnapshotResponse | null;
  details: Record<string, VolumeSnapshotListType | null>;
  status: {
    volSnapshotListStatus: "idle" | "loading" | "succeeded" | "failed";
    volSnapShotDetailsStatus: "idle" | "loading" | "succeeded" | "failed";
    volSnapShotEditStatus: "idle" | "loading" | "succeeded" | "failed";
    volSnapShotUpdateMetadata: "idle" | "loading" | "succeeded" | "failed";
    volSnapShotSingleDeleteStatus: "idle" | "loading" | "succeeded" | "failed";
    volSnapShotBulkDeleteStatus: "idle" | "loading" | "succeeded" | "failed";
  };
  error: string | null;
  subTab: number;
}

export interface EditVolSanpshotType {
  snapshotId: string;
  editPayload: { name?: string; description?: string };
}

export type UpdateMetadataPayload = {
  snapshot_id: string;
  payload: {
    add: Record<string, string>;
    update: Record<string, string>;
    remove: string[];
  };
};

export type bulkDelVolSnapshotPayload = {
  snapshot_ids: string[];
};
