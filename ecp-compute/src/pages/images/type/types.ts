import type { FileWithStatus } from "ecp-design-system";
import { store } from "ecp-store/store";

export type ModalType =
  | "update_MetaData"
  | "singleDelete"
  | "bulkDelete"
  | null;

export type AlertType = "success" | "error" | "info" | "warning" | null;

export type RootState = ReturnType<typeof store.getState>;

//slice types
export interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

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

export interface ImageType {
  id: string;
  name: string;
  type: string;
  status: string;
  visibility: string;
  protected: string;
  disk_format: string;
  size: string;
  min_disk: string;
  min_ram: string;
  updated_at: string;
}

export interface CreateImageInputType {
  name: string;
  description?: string;
  format: string;
  os: string;
  kernel?: string;
  ramdisk?: string;
  architecture?: string;
  minDisk: number;
  minRam: number;
  visibility: string;
  protected: string;
  metadata?: MetadataSelectionInfo[];
}

export interface UnsavedFormInfo {
  formInfo:Partial<CreateImageInputType>;
  fileInfo?:FileWithStatus;
  activeTab:number;
  stepStatus:Array<{ label: string; isError: boolean; completed: boolean }>
}

export interface KernelType {
  id: string;
  name: string;
}

export interface RamdiskType {
  id: string;
  name: string;
}

export interface ImageFormatType {
  value: string;
  label: string;
}

interface VisibilityType {
  value: string;
  label: string;
}
// Define API response structure
export interface ImageApiResponse {
  data: ImageType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

export interface OSTypeSummaryResponse {
  data: any;
  status?: { code: number; message: string };
  error?: string | null;
}

export interface BootAssetsResponse {
  data: { kernels: KernelType[]; ramdisks: RamdiskType[] };
  status?: { code: number; message: string };
  error?: string | null;
}

export interface ImageChoiceResponse {
  data: { image_formats: ImageFormatType[]; visibility: VisibilityType[] };
  status?: { code: number; message: string };
  error?: string | null;
}
export interface ImageState {
  items: ImageApiResponse | null;
  imageDetails: any | null; // Add imageDetails to store the detailed response
  OSTypeSummary: OSTypeSummaryResponse | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  imgDetailstatus: "idle" | "loading" | "succeeded" | "failed";
  OSTypeSummaryStatus: "idle" | "loading" | "succeeded" | "failed";
  apiStatus: {
    bootAsset: "idle" | "loading" | "succeeded" | "failed";
    imageChoice: "idle" | "loading" | "succeeded" | "failed";
    createImage: "idle" | "loading" | "succeeded" | "failed";
    editImage: "idle" | "loading" | "succeeded" | "failed";
    updateMetaDataImage: "idle" | "loading" | "succeeded" | "failed";
    deleteImg: "idle" | "loading" | "succeeded" | "failed";
    bulkDeleteImg: "idle" | "loading" | "succeeded" | "failed";
  };
  bootAssetItem: BootAssetsResponse | null;
  imageChoiceItem: ImageChoiceResponse | null;
  unsavedFormInfo: UnsavedFormInfo |null ,
  error: string | null;
  mainTab: number;
  subTab: number;
  pageNumber: number;
  rowsPerPage: number;
}

//api payload
export interface CreateImagePayload {
  image_name: string;
  image_description?: string | null;
  disk_format: string;
  min_disk: number;
  min_ram: number;
  os_type: string;
  file: File;
  container_format?: string;
  architecture?: string | null;
  kernel_id?: string | null;
  ramdisk_id?: string | null;
  visibility?: string;
  protected?: boolean;
  metadata?: string | null;
}

export type EditImagePayload = {
  image_id: string;
  payload: {
    name?: string;
    visibility?: string;
    protected?: boolean;
    min_disk?: number;
    min_ram?: number;
  };
};

export type UpdateImgMetadataPayload = {
  image_id: string;
  payload: {
    add: Record<string, string>;
    update: Record<string, string>;
    remove: string[];
  };
};
export type BulkDeleteImgPayload = {
  image_ids: string[];
};
