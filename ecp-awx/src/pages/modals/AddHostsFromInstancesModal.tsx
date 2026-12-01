// @ts-nocheck
import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTypography,
  ECPButton,
  ECPAlert,
  ECPBackdrop,
  ECPTable,
  ECPTableSearch,
  ECPChip,
  ECPCheckbox,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  fetchAvailableInstances,
  addHostsFromInstances,
  resetSourceHostStatus,
} from "../../slices/awx-source-host-slice";

interface AddHostsFromInstancesModalProps {
  open: boolean;
  inventoryId: number | string;
  onClose: () => void;
  onSuccess: () => void;
}

// Table columns that render JSX (or truncated text) are searched/sorted
// on their raw counterparts, same idea as name -> rawName in AwxInventoriesList
const RAW_COLUMN_MAP: Record<string, string> = {
  name: "rawName",
  status: "rawStatus",
};

// Defined outside the component so the references stay stable across renders
const COLUMNS = [
  { id: "select", label: "Select", type: "text", disablePadding: false },
  { id: "name", label: "Instance Name", type: "text", disablePadding: false },
  { id: "status", label: "Status", type: "text", disablePadding: false },
  { id: "ip_address", label: "IP Address", type: "text", disablePadding: false },
];

// Select checkbox column isn't searchable
const SEARCH_COLUMNS = COLUMNS.filter((col) => col.id !== "select");

export default function AddHostsFromInstancesModal({
  open,
  inventoryId,
  onClose,
  onSuccess,
}: AddHostsFromInstancesModalProps) {
  const dispatch = useDispatch();

  type RootState = ReturnType<typeof store.getState>;

  const availableInstances = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.items?.availableInstances || []
  );
  const loadingInstances = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.status?.availableInstancesStatus === "loading"
  );
  const addStatus = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.status?.addHostsFromInstancesStatus
  );

  const [selectedInstances, setSelectedInstances] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Table state (same shape as AwxInventoriesList)
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [sortConfig, setSortConfig] = useState<{ orderBy: string; order: string }>({
    orderBy: "",
    order: "asc",
  });

  useEffect(() => {
    if (open) {
      setSelectedInstances([]);
      setErrorMsg("");
      setActiveFilters([]);
      setPageNumber(1);
      setSortConfig({ orderBy: "", order: "asc" });
      dispatch(fetchAvailableInstances({ page: 1, page_size: 25 }));
    }
  }, [open, dispatch]);

  const toggleInstance = useCallback((instanceId: string) => {
    setSelectedInstances((prev) =>
      prev.includes(instanceId)
        ? prev.filter((id) => id !== instanceId)
        : [...prev, instanceId]
    );
  }, []);

  // All rows (unfiltered). Raw* fields hold plain values for search and sort.
  const allTableData = useMemo(
    () =>
      availableInstances.map((inst) => ({
        id: inst.instance_id,
        select: (
          <ECPCheckbox
            size="small"
            checked={selectedInstances.includes(inst.instance_id)}
            onClick={(e) => e.stopPropagation()}
            onChange={() => toggleInstance(inst.instance_id)}
            inputProps={{ "aria-label": `select ${inst.name}` }}
          />
        ),
        name: inst.name,
        rawName: inst.name,
        status: (
          <ECPChip
            label={inst.status}
            size="small"
            color={inst.status === "ACTIVE" ? "success" : "default"}
            sx={{
              textTransform: "capitalize",
              fontWeight: 600,
            }}
          />
        ),
        rawStatus: inst.status,
        ip_address: inst.ip_address || "-",
      })),
    [availableInstances, selectedInstances, toggleInstance]
  );

  // Client-side filtering
  const filteredData = useMemo(
    () => applyClientSideFilters(allTableData, activeFilters),
    [allTableData, activeFilters]
  );

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortConfig.orderBy) return filteredData;
    const sortKey = RAW_COLUMN_MAP[sortConfig.orderBy] || sortConfig.orderBy;
    return sortTableData(filteredData, sortConfig.order, sortKey);
  }, [filteredData, sortConfig]);

  // Pagination
  const tableData = useMemo(
    () => applyPagination(sortedData, pageNumber, rowsPerPage),
    [sortedData, pageNumber, rowsPerPage]
  );

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    newPageNumber: number,
    newRowsPerPage: string
  ) => {
    setRowsPerPage(Number(newRowsPerPage));
    setPageNumber(Number(newPageNumber));
    setSortConfig({ orderBy, order });
  };

  const getSearchDetail = useCallback((data: any) => {
    if (!data || data.length === 0) {
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: RAW_COLUMN_MAP[item.column] || item.column,
      value: item.value,
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  }, []);

  const loadData = () => {
    dispatch(fetchAvailableInstances({ page: 1, page_size: 25 }));
  };

  const handleAddHosts = async () => {
    if (selectedInstances.length === 0) {
      setErrorMsg("Please select at least one instance");
      return;
    }

    setErrorMsg("");
    try {
      const res = await dispatch(
        addHostsFromInstances({
          inventoryId,
          instanceIds: selectedInstances,
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to add hosts from instances";
        throw new Error(errorMsg);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to add hosts from instances");
    } finally {
      dispatch(resetSourceHostStatus());
    }
  };

  return (
    <ECPDialog
      open={open}
      onClose={onClose}
      title="Add Hosts from Instances"
      maxWidth="xl"
      sx={{
        "& .MuiDialog-paper": {
          width: "min(1100px, 96vw)",
          maxWidth: "96vw",
          maxHeight: "70vh",
          borderRadius: "12px",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        },
      }}
      body={
        <ECPBox sx={{ padding: "16px 8px" }}>
          <ECPBackdrop open={loadingInstances || addStatus === "loading"} />
          {errorMsg && (
            <ECPBox sx={{ mb: 2 }}>
              <ECPAlert severity="error">{errorMsg}</ECPAlert>
            </ECPBox>
          )}

          <ECPBox sx={{ mb: 2 }}>
            <ECPTypography variant="body2" sx={{ mb: 1 }}>
              Selected: <strong>{selectedInstances.length}</strong> instances
            </ECPTypography>
          </ECPBox>

          {/* Searching */}
          <ECPGrid size={12}>
            <ECPTableSearch
              columns={SEARCH_COLUMNS}
              data={tableData}
              label="Column"
              allowEmpty={false}
              onFilter={getSearchDetail}
            />
          </ECPGrid>

          {/* Table */}
          <ECPGrid size={12}>
            <ECPTable
              columns={COLUMNS}
              rows={tableData}
              showRefreshButton
              doRefresh={loadData}
              showActionButton={false}
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={pageNumber}
              perPage={rowsPerPage}
              totalItem={filteredData.length}
              pageSize={Utils?.constants?.pageSize}
              getRowData={(row) => toggleInstance(row.id)}
            />
          </ECPGrid>

          <ECPBox
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              marginTop: "24px",
              paddingTop: "12px",
              borderTop: "1px solid #E0E0E0",
            }}
          >
            <ECPButton
              variant="outlined"
              label="Cancel"
              onClick={onClose}
              disabled={addStatus === "loading"}
            />
            <ECPButton
              variant="contained"
              label={addStatus === "loading" ? "Adding..." : "Add Hosts"}
              onClick={handleAddHosts}
              disabled={selectedInstances.length === 0 || addStatus === "loading"}
              sx={{
                background: "#0081A7",
                color: "#FFFFFF",
                "&:hover": { background: "#006b87" },
              }}
            />
          </ECPBox>
        </ECPBox>
      }
    />
  );
}