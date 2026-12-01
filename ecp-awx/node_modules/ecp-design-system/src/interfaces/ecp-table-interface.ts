import * as React from "react";
import { GridColDef } from "@mui/x-data-grid/models/colDef";

export type Order = "asc" | "desc";

export type MoreAction = {
  id:string;
  label: React.ReactNode;
  /** Callback invoked when the item is clicked */
  onClick?: (event: React.MouseEvent<HTMLElement>, data: number) => void | Promise<void>;
  /** Optional icon on the left side */
  icon?: React.ReactNode;
  //item list color
  itemListColor?:string;
  /** Disable the menu item */
  isDisabled?: boolean;
  /** Insert a divider *before* this item */
  dividerBefore?: boolean;
}

export interface EnhancedTableProps {
  headCells: Array<any>;
  numSelected: number;
  onRequestSort: (event: React.MouseEvent<unknown>, property: string) => void;
  onSelectAllClick: (event: React.ChangeEvent<HTMLInputElement>) => void;
  order: Order;
  orderBy: string;
  rowCount: number;
  showCheckBox: boolean | undefined;
  showExpandableRow: boolean | undefined;
}

export interface TableProps {
  [x: string]: any;
  columns: Array<GridColDef>;
  rows: any;
  showRefreshButton?: boolean;
  showDeleteButton?: boolean;
  showKeyPairDelete?: boolean;
  showMoreActionButton?: boolean;
  showCheckBox?: boolean;
  showLockIcon?: boolean;
  showRowDeleteButton?: boolean;
  showActionButton?: boolean;
  showEditButton?: boolean;
  moreActions?: Array<{ id: string; label: string }>;
  getRowData?: (property: keyof any) => void;
  expandedDetails?: Record<string | number, any>;
  doRowAction?: (rowInfo: keyof any, action: keyof any) => void;
  doRefresh?: (event: React.MouseEvent<unknown>) => void;
  doDelete?: (property: readonly number[]) => void;
  doMoreAction?: (
    event: React.MouseEvent<unknown>,
    property: keyof any
  ) => void;
  doClickCellLink?: (row: keyof any, col: keyof any) => void;
  doSortingByAPI?: (orderBy: string, order: string) => void;
  doBulkDelete?: (property: readonly number[]) => void;
  tableType?: string; // Add this line
  actionType?: string;
  rowBtnLabel?: string;
  showExpandableRow?: boolean;
  deleteButtonLabel?: string;
  expandableFields?: { label: string; value: string | number }[];
  doRowDelete?: (row: any) => void;
  onRowExpand?: (rowId: string | number) => Promise<void>;
  rowDelete?: (row: any) => void;
  showDynamicRightButton?: boolean;
  dynamicBtnColor?: string;
  dynamicIcon?: string;
  dynamicBtnLabel?: string;
  moreButtonOptions?: MoreAction[];
  actionButtonStartIcon?: React.ReactNode;
  actionButtonEndIcon?: React.ReactNode;
  actionButtonBG?: string;
  //onOpenMoreActionMenu?: (property: readonly number[]) => void
  passSelectedDataToStack?: (property: readonly number[]) => void;
}
