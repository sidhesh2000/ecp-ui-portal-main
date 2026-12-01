export interface ListAttachmentsType {
  attachment_id: string | null;
  server_id: string | null;
  server_name: string;
  device: string;
}
export interface ListAttachmentsApiRespType {
  data: ListAttachmentsType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

export interface ServerListType {
  server_id: string;
  server_name: string;
}
export interface ServerListApiResType {
  data: ServerListType[];
  status?: { code: number; message: string };
  error?: string | null;
}
export interface DiskFormatListType {
  value: string;
  label: string;
}
export interface snapshotSummaryType {
  title: string;
  max: string;
  percent: string;
  current: string;
  remaining: string;
  subtitle: string;
}
export interface DiskFormatListApiResType {
  data: DiskFormatListType[];
  status?: { code: number; message: string };
  error?: string | null;
}

export interface SnapshotSummaryApiResType {
  data: snapshotSummaryType[];
  status?: { code: number; message: string };
  error?: string | null;
}

export type UpdateMetadataPayload = {
  volume_id: string;
  payload: {
    add: Record<string, string>;
    update: Record<string, string>;
    remove: string[];
  };
};

export interface VolumeInitialStateType {
  items: {
    attachmentsList: ListAttachmentsApiRespType | null;
    serverAttachmentList: ServerListApiResType | null;
    diskFormatList: DiskFormatListApiResType | null;
    snapshotSummary: SnapshotSummaryApiResType | null,
  };

  status: {
    editVolumeStatus: "idle" | "loading" | "succeeded" | "failed";
    extendVolumeStatus: "idle" | "loading" | "succeeded" | "failed";
    deleteVolumeStatus: "idle" | "loading" | "succeeded" | "failed";
    attachmentsListStatus: "idle" | "loading" | "succeeded" | "failed";
    detachVolumeStatus: "idle" | "loading" | "succeeded" | "failed";
    attachVolumeStatus: "idle" | "loading" | "succeeded" | "failed";
    serverAttachListStatus: "idle" | "loading" | "succeeded" | "failed";
    diskFormatListStatus: "idle" | "loading" | "succeeded" | "failed";
    createVolumeTypeStatus: "idle" | "loading" | "succeeded" | "failed";
    uploadVolumeToImageStatus: "idle" | "loading" | "succeeded" | "failed";
    ceateVolumeSnapshotStatus: "idle" | "loading" | "succeeded" | "failed";
    snapshotSummaryStatus: "idle" | "loading" | "succeeded" | "failed";
    updateMetaDataStatus: "idle" | "loading" | "succeeded" | "failed";
  };
  error: string | null;
}

export type volume_id = string;

export interface editVolumeType {
  name: string;
  description: string;
  bootable: boolean;
}

export interface extendVolumeType {
  new_size: number;
}

export interface editVolumeArg {
  editVolumePayload: editVolumeType;
  volume_id: string;
}

export interface extendVolumeArg {
  extendVolumePayload: extendVolumeType;
  volume_id: string;
}

export interface detachVolumeArg {
  detachVolumePayload: detachVolumeType;
  volume_id: string;
}

export interface attachVolumeArg {
  attachVolumePayload: attachVolumeType;
  volume_id: string;
}

export interface createVolumeTypeArg {
  createVolumeTypePayload: createVolumeTypes;
  volume_id: string;
}

export interface uploadVolumeToImageArg {
  uploadVolumeToImagePayload: uploadVolumeImagePayload;
  volume_id: string;
}
export interface createVolumeSnapshotArg {
  snapshotPayload: snapshotPayload;
  volume_id: string;
}

export interface snapshotPayload {
  name: string;
  description: string;
  metadata: {
    enc: string;
  }
}
export interface createVolumeTypes {
  new_type: string;
  migration_policy: string;
}

export interface detachVolumeType {
  server_id: string;
}

export interface attachVolumeType {
  server_id: string;
}

export interface uploadVolumeImagePayload {
  image_name: string;
  disk_format: string;
  force: boolean;
}
