import { store } from "ecp-store/store";
export type RootState = ReturnType<typeof store.getState>;

export interface FloatinfIpsDataType {
  address: string;
  description: string;
  mapped_fixed_ip_address: string;
  pool: string;
  status: string;
}
export type AlertType = "success" | "error" | "info" | "warning" | null;

export type DialogType =
  | "associate"
  | "disassociate"
  | "releaseIP"
  | "releaseBulkIP";

export interface selectInputType {
  label: string;
  value: string;
}

// slice types

export interface FloatinfIpsType {
  address: string;
  description: string;
  mapped_fixed_ip_address: string;
  pool: string;
  status: string;
  server_id: string | null;
}
export interface FloatingIPPoolType {
  id: string;
  name: string;
}
// Define API response structure
export interface FloatingIpsListApiRespType {
  data: FloatinfIpsType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}
export interface FloatingIpPoolListResType {
  data: FloatingIPPoolType[];
  status?: { code: number; message: string };
  error?: string | null;
}
export interface FipAssociatePortList {
  port_id: string;
  server_id: string;
  server_name: string | null;
  ip_address: string | null;
  label: string;
}
export interface FipAssociatePortListResType {
  data: FipAssociatePortList[];
  status?: { code: number; message: string };
  error?: string | null;
}

export interface FIpsInitialStateType {
  items: {
    floatingIPList: FloatingIpsListApiRespType | null;
    poolsList: FloatingIpPoolListResType | null;
    fipAssociatePortList: FipAssociatePortListResType | null;
  };
  status: {
    floatingIPListStatus: "idle" | "loading" | "succeeded" | "failed";
    poolListStatus: "idle" | "loading" | "succeeded" | "failed";
    allocateIPStatus: "idle" | "loading" | "succeeded" | "failed";
    fetchAssociateIPStatus: "idle" | "loading" | "succeeded" | "failed";
    associateStatus: "idle" | "loading" | "succeeded" | "failed";
    disassociateStatus: "idle" | "loading" | "succeeded" | "failed";
    releaseIPStatus: "idle" | "loading" | "succeeded" | "failed";
    releaseAllipStatus: "idle" | "loading" | "succeeded" | "failed";
  };
  error: string | null;
}

// payload types
export interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

export interface allocateIpType {
  pool_id: string;
  description?: string;
}

export type AssociateIPPayload = {
  floating_ip_address: string;
  port_id: string;
};

export type DisassociatePayload = {
  floating_ip_address: string;
};

export type releaseFIPPayload = {
  floating_ip_address: string;
};

export type releaseBulkFIPPayload = {
  floating_ip_addresses: string[];
};
