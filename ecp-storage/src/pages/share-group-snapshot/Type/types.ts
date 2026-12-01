export type ModalType = "edit_snapshot" | "singleDelete" | "bulkDelete" | null;

export type bulkDeleteShareGroupSnapshotPayload = {
  snapshot_ids: string[];
};

export interface ShareGroupSnapshotType {
  id: string;
  name: string;
  description: string;
  created_at: string;
  status: string;
  source_share_group_id: string;
  share_group_name: string;
}