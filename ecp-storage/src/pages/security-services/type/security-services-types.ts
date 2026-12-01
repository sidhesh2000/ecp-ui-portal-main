import type React from "react";

export interface createSecuritySrvcInputType {
  name: string;
  dnsIp: string;
  server: string;
  domain: string;
  type: string;
  description?: string;
  userName: string;
  addPassword: string;
  confirmPassword: string;
}
export type FormErrors = Partial<
  Record<keyof createSecuritySrvcInputType, string>
>;

export interface SecurityServicesListRowType {
  id: string;
  name: string;
  dns_ip: string;
  server: string;
  domain: string;
  user: string;
  actionButton: React.ReactNode;
}

export interface SecurityServicesListType {
  security_service_id: string;
  name: string;
  dns_ip: string;
  server: string;
  domain: string;
  user: string;
}

export interface SecurityServicesListRespType {
  data: SecurityServicesListType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

export interface SecurityServicesDetailsType {
  id: string;
  name: string;
  description: string;
  service_type: string;
  created_at: string;
  dns_ip: string;
  server: string;
  domain: string;
  user: string;
}

export interface SecurityServicesDetailsRespType {
  data: { core: SecurityServicesDetailsType };
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

//security services drop down types Type
export interface SecurityServicesTypes {
  value: string;
  label: string;
}

export interface SecurityServicesTypesResp {
  data: { types: SecurityServicesTypes[] };
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

// initial state type
export interface SecurityServicesInitialStateType {
  items: {
    securityServicesList: SecurityServicesListRespType | null;
    securityServicesDetails: SecurityServicesDetailsRespType | null;
    securityServicesTypes: SecurityServicesTypesResp | null;
  };
  status: {
    securityServicesListStatus: "idle" | "loading" | "succeeded" | "failed";
    sslDetailsStatus: "idle" | "loading" | "succeeded" | "failed";
    secServcCreateStatus: "idle" | "loading" | "succeeded" | "failed";
    secServcEditStatus: "idle" | "loading" | "succeeded" | "failed";
    secServcTypesStatus: "idle" | "loading" | "succeeded" | "failed";
    secServcSingleDeleteStatus: "idle" | "loading" | "succeeded" | "failed";
    secServcBulkDeleteStatus: "idle" | "loading" | "succeeded" | "failed";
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

export type security_service_id = string;

export interface securityservicesCreatePayload {
  name: string;
  dns_ip: string;
  server: string;
  domain: string;
  user: string;
  password: string;
  confirm_password: string;
  type: string;
  description?: string;
}

type editSecurityServicesPayload = {
  name: string;
  description?: string;
};
export interface editPayloadType {
  security_service_id: string;
  payload: editSecurityServicesPayload;
}

export type bulkDelSecSrvcsPayload = {
  security_service_ids: string[];
};
