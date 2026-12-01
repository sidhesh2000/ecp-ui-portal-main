export type AttachMethod = "byNetwork" | "byPort";
export type TabKey = "attach" | "detach";

export interface SelectOption {
  value: string;
  label: string;
}
export interface NetworkList{
      id: string;
      name: string;
      subnets_associated: string;
      shared: string;
      external: string;
      status: string;
      admin_state: string;
}

export interface PortList {
      id: string;
      name: string;
      ip: string;
      admin_state: string;
      status: string;
      project_id: string;
      network_id:string;
      network_name: string;
      vnic_type:string;
    }

export type NetworkPaylod={
      net_id:string;
      fixed_ip?:string;
    }

export type PortPayload={
      port_id:string;
    }

export interface InterfaceList{
      port_id: string;
      name: string;
      network: string;
      fixed_ips: string;
      mac_address: string;
      status: string;
      admin_state: string;
}