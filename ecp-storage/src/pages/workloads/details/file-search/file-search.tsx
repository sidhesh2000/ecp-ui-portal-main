import {
  ECPBox,
  ECPButton,
  ECPGrid,
  ECPMuiIcon,
  ECPNumberField,
  ECPRadioGroup,
  ECPSelect,
  ECPTextField,
  ECPTooltip,
  ECPTypography,
} from "ecp-design-system";
import "./file-search.scss";
import VmListDetails from "./vm-list";
import { useState, useEffect, useMemo } from "react";
import { store } from "ecp-store/store";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchFileSearchList } from "../../../../slices/workloads-file-search-slice";

type Props = {
  workloadId: string;
};
const FileSearch = ({ workloadId }: Props) => {
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;
  // const [filterType, setFilterType] = useState<string>("all");
  // const [endDateType, setEndDateType] = useState<string>("");
  // const [customSnapshotCount, setCustomSnapshotCount] = useState<number | "">(
  //   ""
  // );

  const initialState = {
    vmId: "",
    filePath: "",
    filterType: "all",
    endDateType: "",
    customSnapshotCount: "" as number | "",   
    startDate: "", 
    endDate: "" 

  };

  const [formData, setFormData] = useState(initialState);
  const [tableData, setTableData] = useState<any[]>([]);

  const fileSearchList = useSelector(
    (state: RootState) => state.workLoadsFileSearchReducer?.items
  );
  const fileSearchStatus = useSelector(
    (state: RootState) => state.workLoadsFileSearchReducer?.status
  );

  useEffect(() => {
    if (fileSearchStatus === "idle") {
      dispatch(fetchFileSearchList(workloadId));
    }
  }, [fileSearchStatus]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    //VM selection controls table visibility + data
    if (name === "vmId") {
      setTableData(mockSnapshotMap[value] || []);
    }
  };

  console.log("fielsearchlist>> ", fileSearchList);

  const vmNameOption = useMemo(() => {
    const selectVmOption =
      fileSearchList?.data?.map((item: any) => ({
        label: item?.vm_name,
        value: item?.id,
      })) ?? [];
    return selectVmOption;
  }, [fileSearchList]);

  const mockSnapshotMap: Record<string, any[]> = {
    "39fbdb7e-03e1-49ea-8580-0a41cc349e39": [
      {
        createdAt: "06/06/2024 - 01:21:51 PM",
        snapshotId: "cbed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
        name: "Snapshot",
        type: "Full",
        size: "1.5 GB",
        description: "-",
      },
      {
        createdAt: "07/06/2024 - 10:12:30 AM",
        snapshotId: "a2d4c9ef-248e-4f89-91a7-9b76fdc3471f",
        name: "Snapshot",
        type: "Incremental",
        size: "800 MB",
        description: "Auto snapshot",
      },
      {
        createdAt: "07/06/2024 - 10:12:30 AM",
        snapshotId: "a2d4c9ef-248e-4985g-91a7-9b76fdc3471f",
        name: "Snapshot",
        type: "Decremental",
        size: "700 MB",
        description: "Auto snapshot",
      },
    ],

    "a5c92ea4-b7c1-4d1f-bc6d-9e3e0d7b6481": [
      {
        createdAt: "04/06/2024 - 09:05:11 AM",
        snapshotId: "9d18f87e-33c4-4fa9-bb43-c932f84ab88a",
        name: "Snapshot",
        type: "Full",
        size: "2.1 GB",
        description: "Prod backup",
      },
    ],
  };

  return (
    <>
      <ECPGrid size={12} sx={{height:"calc(100vh - 204px)"}}>
        <ECPGrid container spacing={2} className="container-file-search">
          <ECPGrid size={7}>
            <ECPSelect
              name="vmId"
              label="VM Name/ ID"
              options={vmNameOption || []}
              value={formData.vmId}
              onChange={handleChange}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPGrid
              container
              direction="row"
              spacing={2}
              className="container-file-path"
            >
              <ECPGrid size={7}>
                <ECPTextField
                  name="filePath"
                  label="File Path"
                  placeholder="Add file path here"
                  variant="outlined"
                  size="small"
                  fullWidth
                  required
                  ishelpertext={false}
                  onChange={handleChange}
                />
              </ECPGrid>
              <ECPGrid size={1} className="icon-grid-tootip">
                <ECPBox className="icon-tooltip-wrap">
                  <ECPTooltip
                    title="Sample Paths: For Linux - To search in /var -> /var/* . For Windows - To search in C:/windows ->; /windows/*"
                    placement="right"
                    arrow
                  >
                    <ECPMuiIcon iconName="InfoOutline" className="info-icon" />
                  </ECPTooltip>
                </ECPBox>
              </ECPGrid>
            </ECPGrid>
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPBox>
              <ECPTypography variant="h6" className="filter-snapshot-text">
                Filter Snapshots By
              </ECPTypography>

              <ECPBox>
                {/* First part */}
                <ECPRadioGroup
                  name="filterType"
                  value={formData.filterType}
                  onChange={handleChange}
                  options={[
                    { label: "All Snapshot", value: "all" },
                    { label: "Latest Snapshots", value: "latest" },
                  ]}
                  direction="column"
                />

                {/* Latest Snapshots dependent controls */}
                {formData.filterType === "latest" && (
                  <ECPBox className="latest-snapshots-end-date ">
                    <ECPGrid container spacing={2} alignItems="flex-start">
                      <ECPGrid size={3}>
                        <ECPSelect
                          name="endDateType"
                          label="End Date"
                          value={formData.endDateType}
                          onChange={handleChange}
                          options={[
                            { label: "Last 5 Snapshots", value: "5" },
                            { label: "Last 25 Snapshots", value: "25" },
                            { label: "Last 50 Snapshots", value: "50" },
                            { label: "Custom Selection", value: "custom" },
                          ]}
                          helperText="Please Note: Latest snapshot numbered as 1"
                          className="selectFiled_helperTxt"
                        />
                      </ECPGrid>

                      {/* Custom Number Field */}
                      {formData.endDateType === "custom" && (
                        <ECPGrid size={1}>
                          <ECPNumberField
                            name="customSnapshotCount"
                            id="snapshotnumber"
                            label=""
                            min={1}
                            value={formData.customSnapshotCount}
                            onChange={handleChange}
                            className="snapshot-number-field"
                          />
                        </ECPGrid>
                      )}

                      <ECPGrid size={2}>
                        <ECPButton
                          label="apply"
                          variant="outlined"
                          className="applyBtn"
                        >
                          APPLY
                        </ECPButton>
                      </ECPGrid>
                    </ECPGrid>
                  </ECPBox>
                )}

                {/* Remaining radio */}
                <ECPRadioGroup
                  name="filterType"
                  value={formData.filterType}
                  onChange={handleChange}
                  options={[{ label: "Date Range", value: "range" }]}
                  direction="column"
                />
                {formData.filterType === "range" && (
                  <ECPBox className="date-range-layout">
                    <ECPGrid container spacing={2} alignItems="flex-start">
                      {/* Start Date */}
                      <ECPGrid size={3}>
                        <ECPTextField
                          name="startDate"
                          variant="outlined"
                          label="Start Date"
                          type="text"
                          size="small"
                          fullWidth
                          value={formData.startDate}
                          onChange={handleChange}
                          // InputLabelProps={{ shrink: true }}
                        />
                      </ECPGrid>

                      {/* End Date */}
                      <ECPGrid size={3}>
                        <ECPTextField
                          name="endDate"
                          variant="outlined"
                          label="End Date"
                          type="text"
                          size="small"
                          fullWidth
                          value={formData.endDate}
                          onChange={handleChange}
                          // InputLabelProps={{ shrink: true }}
                        />
                      </ECPGrid>

                      {/* Apply Button */}
                      <ECPGrid size={2}>
                        <ECPButton
                          label="apply"
                          variant="outlined"
                          className="applyBtn"
                        >
                          APPLY
                        </ECPButton>
                      </ECPGrid>
                    </ECPGrid>
                  </ECPBox>
                )}
              </ECPBox>
            </ECPBox>
          </ECPGrid>
          <ECPGrid size={12} className="button-group">
            <ECPButton label="reset" variant="outlined" className="reset-btn">
              RESET
            </ECPButton>

            <ECPButton
              label="search"
              variant="contained"
              className="search-btn"
              disabled={!formData.filePath}
            >
              SEARCH
            </ECPButton>
          </ECPGrid>
          {formData.vmId && tableData.length > 0 && (
            <VmListDetails data={tableData} />
          )}
          {/* <SearchResults /> */}
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default FileSearch;
