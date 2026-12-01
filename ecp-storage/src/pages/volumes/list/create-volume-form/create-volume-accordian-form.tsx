import { useEffect, useMemo, useState } from "react";
import {
  ECPBarChart,
  ECPBox,
  ECPButton,
  ECPGrid,
  ECPMuiIcon,
  ECPPaper,
  ECPSelect,
  ECPTextField,
  ECPTooltip,
  ECPTypography,
  ECPNumberField,
  ECPRadioGroup,
  ECPAlert,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { createVolume, resetCreateVolume } from "../../../../slices/create-volume-slice";
import "./create-volume-accordian-form.scss";
import { store } from "ecp-store/store";
import { useLocation } from "react-router-dom";
import { fetchAccFormVolumeList, fetchVolumeSummary } from "../../../../slices/accordian-volume-list-dropdown-slice";

interface SelectOption {
  label: string;
  value: string | number;
}

interface volumeListPayloadType {
  per_page: number;
}

interface CreateVolumeFormType {
  name: string;
  description: string;
  volume_source: string;
  image_id: string;
  source_volume_id: string;
  snapshot_id: string;
  volume_type: string;
  size_gib: number;
  availability_zone: string;
  group_id: string;
}
interface RefreshAccordianVolumeListParam {
  sort: string;
}

interface CreateVolumeFormProps {
  availabilityZoneList: SelectOption[];
  selectVolumeTypeList: SelectOption[];
  selectGroupList: SelectOption[];
  selectSnapShotList: SelectOption[];
  selectImageList: SelectOption[];
  selectVolumeList: SelectOption[];
  volumeSourceListParam: RefreshAccordianVolumeListParam;
  showAlert: (message: any, type: any) => void;
  handleRefresh: () => void;
  setExpand: (el: boolean) => void;
  isImageSrc: boolean;
}

interface PayloadType {
  name: string;
  size_gib: number;
  description: string;
  volume_type: string;
  availability_zone: string;
  group_id: string;
  image_id: string;
  source_volume_id: string;
  snapshot_id: string;
}



const CreateVolumeForm = ({
  availabilityZoneList,
  selectVolumeTypeList,
  selectGroupList,
  selectSnapShotList,
  selectImageList,
  // selectVolumeList,  
  showAlert,
  handleRefresh,
  setExpand,
  isImageSrc
}: CreateVolumeFormProps) => {
  const dispatch = useDispatch();
  let timeout: any;
  const { state } = useLocation()

  const volumeSourceOptions: SelectOption[] = [
    { label: "No Source, Empty Volume", value: "empty" },
    { label: "Snapshot", value: "snapshot" },
    ...(isImageSrc ? [{ label: "Image", value: "image" }] : []),
    { label: "Volume", value: "volume" },
  ];

  const initialValues = {
    name: "",
    description: "",
    volume_source: "empty",
    image_id: "",
    source_volume_id: "",
    snapshot_id: "",
    volume_type: "",
    size_gib: 1,
    availability_zone: "",
    group_id: "",
  };



  const [formData, setFormData] = useState<CreateVolumeFormType>(initialValues);
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const [isNameTouched, setIsNameTouched] = useState<boolean>(false);
  const [encryption, setEncryption] = useState<boolean>(false);

  type RootState = ReturnType<typeof store.getState>;
  const volumeSnapshotListData = useSelector(
    (state: RootState) => state.volumeSnapshotReducer?.items?.data
  );
  const accordianVolumeList = useSelector(
    (state: RootState) => state.accordianFormVolumeListReducer?.volumesListOptionsitems
  );
  const imageList = useSelector((state: RootState) => state.glanceSliceReducer?.items);

  // Get volume summary data from dashboard slice for chart
  const volumeSummaryData = useSelector(
    (state: RootState) => state.dashboardReducer?.volumeSummary?.data || []
  );

  const [formKey, setFormKey] = useState(0);

  const isEmpty = formData.volume_source === "empty";
  const isVolume = formData.volume_source === "volume";
  const isSnapshot = formData.volume_source === "snapshot";
  const isImage = formData.volume_source === "image";

  const showAvailabilityZone = isEmpty || isImage;
  const showUseImageSource = isImage;
  const showUseVolumeSource = isVolume;
  const showUseSnapshotSource = isSnapshot;
  const showVolumeType = !(isSnapshot || isVolume);
  const descRowHt: number = isEmpty ? 3.8 : 6.2;

  useEffect(() => {
    const payload: volumeListPayloadType = {
      per_page: 0
    }
    if (isVolume) {
      dispatch(fetchAccFormVolumeList(payload))
    }
  }, [isVolume])

  // Fetch volume summary data when component mounts
  useEffect(() => {
    dispatch(fetchVolumeSummary({ refresh: false }));
  }, [dispatch]);





  const selectVolumeOption = useMemo(() => {
    const selectVlOption = accordianVolumeList?.data?.map((item: any) => ({ label: `${item?.name} ( ${item?.size} )`, value: item?.id, encrypted: item?.encrypted })) ?? [];
    return selectVlOption;
  }, [accordianVolumeList]);

  const handleChange =
    (key: keyof CreateVolumeFormType) =>
      (e: React.ChangeEvent<HTMLInputElement> | any) => {
        const value = typeof e === "number" ? e : e?.target?.value;
        setFormData((prev) => ({
          ...prev,
          [key]: key === "size_gib" ? Number(value) : value,
        }));
        if (key === 'name') {
          setIsNameTouched(true);
        }
      };


  const handleCancel = () => {
    setFormData(initialValues);
    setExpand(false);
    setIsDisabled(false);
    setIsNameTouched(false);
    setFormKey((prev) => prev + 1);
  }




  const calculateSizeGB = (size?: string | number): number => {
    if (!size) return 1;

    const sizeStr = String(size).toUpperCase().trim();
    let num = parseFloat(sizeStr.replace(/[^0-9.]/g, ""));

    if (isNaN(num) || num <= 0) return 1;

    // Check string for unit indicators
    if (sizeStr.includes("B") && !sizeStr.includes("KB") && !sizeStr.includes("MB") && !sizeStr.includes("GB")) {
      // Pure bytes (B or BYTE)
      num = num / (1024 * 1024 * 1024); // Convert bytes to GB
    } else if (sizeStr.includes("KB")) {
      // Kilobytes
      num = num / (1024 * 1024); // Convert KB to GB
    } else if (sizeStr.includes("MB")) {
      // Megabytes
      num = num / 1024; // Convert MB to GB
    } else if (sizeStr.includes("GB")) {
      // Already in GB, no conversion needed
      // num stays as-is
    } else if (sizeStr.includes("TB")) {
      // Terabytes
      num = num * 1024; // Convert TB to GB
    } else {
      // No unit indicator - infer from numeric range
      if (num > 1000000) {
        // Likely bytes (> 1 million usually indicates bytes)
        num = num / (1024 * 1024 * 1024); // Convert bytes to GB
      } else if (num >= 1 && num < 1024) {
        // Likely MB (range 1-1023)
        num = num / 1024; // Convert MB to GB
      }
      // Otherwise assume already in GB
    }

    // If result is less than 1 GB, round up to 1 GB
    if (num < 1) {
      return 1;
    }

    // Otherwise return the GB value as-is
    return Math.ceil(num);
  };



  useEffect(() => {
    let sourceSize: any;

    // Snapshot source
    if (formData?.snapshot_id) {
      sourceSize = volumeSnapshotListData?.find(
        (el: any) => el.id === formData.snapshot_id
      )?.size;
    }

    // Volume source
    else if (formData?.source_volume_id) {
      sourceSize = accordianVolumeList?.data?.find(
        (el: any) => el.id === formData.source_volume_id
      )?.size;
    }

    // Image source
    else if (formData?.image_id) {
      sourceSize = imageList?.data?.find(
        (el: any) => el.id === formData.image_id
      )?.size;
    }

    if (sourceSize) {
      setFormData((prev) => ({
        ...prev,
        size_gib: calculateSizeGB(sourceSize),
      }));
    }
  }, [
    formData.snapshot_id,
    formData.source_volume_id,
    formData.image_id,
    volumeSnapshotListData,
    accordianVolumeList,
    imageList,
  ]);

  const filteredVolumeTypeList = useMemo(() => {
    if (!selectVolumeTypeList || selectVolumeTypeList.length === 0) {
      return [];
    }

    // Step 1: Filter by Availability Zone
    const zoneFiltered = selectVolumeTypeList.filter((type: SelectOption) => {
      const label = String(type.label).toLowerCase();

      if (formData.availability_zone === 'zone1') {
        // For zone1, keep only types that contain "az1"
        return label.includes("az1");
      } else if (formData.availability_zone === 'zone2') {
        // For zone2, keep only types that contain "az2"
        return label.includes("az2");
      }

      // If no zone selected, return all
      return true;
    });

    // Step 2: Filter by Encryption
    if (encryption) {
      // If encryption is enabled, show only encrypted types (contain "enc")
      return zoneFiltered.filter((type: SelectOption) =>
        String(type.label).toLowerCase().includes("enc")
      );
    } else {
      // If encryption is disabled  exclude encrypted types
      return zoneFiltered.filter((type: SelectOption) =>
        !String(type.label).toLowerCase().includes("enc")
      );
    }
  }, [selectVolumeTypeList, formData.availability_zone, encryption]);

  // Reset volume_type when availability_zone changes
  useEffect(() => {
    if (formData.availability_zone && formData.volume_type) {
      setFormData((prev) => ({
        ...prev,
        volume_type: "",
      }));
    }
  }, [formData.availability_zone]);

  const handleCreateVolume = async () => {
    if (timeout) {
      clearTimeout(timeout);
    }

    const payload: PayloadType = {
      name: formData?.name,
      size_gib: formData?.size_gib,
      description: formData?.description,
      // volume_type: (isSnapshot || isImage || isVolume) ? "" : formData?.volume_type,
      volume_type: (isSnapshot || isVolume) ? "" : formData?.volume_type,
      availability_zone: (isSnapshot || isVolume) ? '' : formData?.availability_zone ? formData.availability_zone : filteredVolumeTypeList.find((item) => item.value === formData.volume_type)?.label.toLowerCase().includes('az1') ? 'zone1' : filteredVolumeTypeList.find((item) => item.value === formData.volume_type)?.label.toLowerCase().includes('az2') ? 'zone2' : '',
      group_id: formData?.group_id,
      image_id: isImage ? formData?.image_id : "",
      source_volume_id: isVolume ? formData?.source_volume_id : "",
      snapshot_id: isSnapshot ? formData?.snapshot_id : "",
    };

    try {
      const res = await dispatch(createVolume(payload)).unwrap();
      handleRefresh();
      if (res?.status?.code !== 200) {
        showAlert("Unable to Create Volume", "error");
        timeout = setTimeout(() => {
          resetCreateVolume();
        }, 5000);
      } else {
        showAlert(res?.status?.message, "success");
        timeout = setTimeout(() => {
          resetCreateVolume();
        }, 5000);
      }

    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Failed to create volume",
        "error"
      );
    } finally {
      handleCancel();
    }
  };

  //snapshot and image redirect create volume logic
  useEffect(() => {
    if (state?.openAccordion === "create") {
      setExpand(true);
      if (state?.snapshotDetails) {
        setIsDisabled(true);
        setFormData(prev => {
          return { ...prev, name: state?.snapshotDetails?.snapshotName, volume_source: state?.snapshotDetails?.volumeSourceOption, snapshot_id: state?.snapshotDetails?.snapshotId }
        })
      }
    }
    if (state?.isImgredirect?.openAccordion === "create") {
      setExpand(true);
      setIsDisabled(true);
      setFormData(prev => {
        return { ...prev, name: state?.isImgredirect?.imageName, volume_source: state?.isImgredirect?.volumeSourceOption, image_id: state?.isImgredirect?.imageId, availability_zone: state?.isImgredirect?.availabilityZone }
      })
    }
  }, [])


  return (
    <ECPGrid container spacing={2}>
      <ECPGrid size={12}>
        <ECPGrid size={12}>
          <ECPGrid container spacing={2}>
            <ECPGrid size={6}>
              <ECPTypography className="topText">
                Volumes are block devices that can be attached to instances.
              </ECPTypography>
            </ECPGrid>

          </ECPGrid>
        </ECPGrid>
        <ECPGrid size={12} sx={{ marginTop: "1rem" }}>
          <ECPGrid container spacing={2}>
            <ECPGrid size={6}>
              <ECPGrid container spacing={2}>
                <ECPGrid size={12}>
                  <ECPTextField
                    key={formKey}
                    variant="outlined"
                    //innerText="BareMetal"
                    label="Volume Name"
                    fullWidth
                    required
                    value={formData?.name ?? ""}
                    //ishelpertext={false} 
                    onChange={handleChange("name")}
                    size="small"
                    error={!formData?.name && isNameTouched}
                    className="text-field-width"
                  />
                </ECPGrid>
                <ECPGrid size={12}>
                  <ECPTextField
                    label="Description"
                    variant="outlined"

                    fullWidth
                    multiline
                    value={formData?.description}
                    rows={descRowHt}
                    size="small"
                    onChange={handleChange("description")}
                    ishelpertext={false}
                    className="text-field-width"
                  />
                </ECPGrid>
                <ECPGrid size={12}>
                  <ECPSelect
                    className="text-field-width"
                    // required
                    options={volumeSourceOptions}
                    label="Volume Source"
                    value={formData?.volume_source}
                    fullWidth
                    size="small"
                    onChange={handleChange("volume_source")}
                  />
                </ECPGrid>
                {showAvailabilityZone && (
                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      options={availabilityZoneList || []}
                      label="Available Zone"
                      fullWidth
                      placeholder="Any Availability Zone"
                      value={formData.availability_zone}
                      onChange={handleChange("availability_zone")}
                      size="small"
                    />
                  </ECPGrid>
                )}
              </ECPGrid>
            </ECPGrid>
            <ECPGrid size={6}>
              <ECPGrid container spacing={2}>
                <ECPGrid size={12}>
                  <ECPPaper elevation={2} className="volume-graphBar-wrap">
                    <ECPTypography variant="h3" className="graph-title">
                      Volume Limit
                    </ECPTypography>

                    <ECPBarChart
                      labelRight={volumeSummaryData[1]?.subtitle}
                      leftTitle={volumeSummaryData[1]?.title}
                      value1={parseInt(volumeSummaryData[1]?.current)}
                      value2={parseInt(volumeSummaryData[1]?.max)}
                      height={60}
                      graphMargin={{ top: 0, right: 0, left: -60, bottom: 0 }}
                    />

                    <ECPBarChart
                      leftTitle={volumeSummaryData[0]?.title}
                      labelRight={volumeSummaryData[0]?.subtitle}
                      value1={parseInt(volumeSummaryData[0]?.current)}
                      value2={parseInt(volumeSummaryData[0]?.max)}
                      height={60}
                      graphMargin={{ top: 0, right: 0, left: -60, bottom: 0 }}
                    />
                  </ECPPaper>
                </ECPGrid>
                {showUseImageSource && (
                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      options={selectImageList || []}
                      value={formData?.image_id}
                      label="Use Image as a Source*"
                      placeholder="Choose an image"
                      fullWidth
                      size="small"
                      disabled={isDisabled}
                      onChange={handleChange("image_id")}
                    />
                  </ECPGrid>
                )}
                {showUseVolumeSource && (
                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      options={selectVolumeOption || []}
                      label="Use Volume as a Source*"
                      placeholder="Choose a volume"
                      value={formData?.source_volume_id}
                      fullWidth
                      onChange={handleChange("source_volume_id")}
                      size="small"
                      showImage={true}
                    />
                  </ECPGrid>
                )}
                {showUseSnapshotSource && (
                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      options={selectSnapShotList || []}
                      label="Use Snapshot a as Source*"
                      value={formData?.snapshot_id}
                      placeholder="Choose a snapshot"
                      fullWidth
                      size="small"
                      onChange={handleChange("snapshot_id")}
                      showImage={true}
                      disabled={isDisabled}
                    />
                  </ECPGrid>
                )}
                {showVolumeType && (
                  <ECPGrid size={12} sx={{ display: 'flex', justifyContent: 'start', alignItems: 'center', gap: '10%' }}>
                    <ECPTypography>Enable Encryption For This Volume </ECPTypography>

                    <ECPRadioGroup
                      row
                      value={encryption ? "yes" : "no"}
                      options={[
                        { value: "yes", label: "Yes" },
                        { value: "no", label: "No" }
                      ]}
                      onChange={(event: any) => {
                        setEncryption(event?.target?.value === "yes")
                      }}

                    ></ECPRadioGroup>
                  </ECPGrid>
                )}
              </ECPGrid>
            </ECPGrid>
          </ECPGrid>
        </ECPGrid>
        {

          ((isEmpty && encryption) ||
            (isImage && encryption) ||
            (isSnapshot && formData?.snapshot_id && (() => {
              const snapshotId = typeof (formData?.snapshot_id as any) === 'string' ? formData?.snapshot_id : (formData?.snapshot_id as any)?.value;
              const snapshot = volumeSnapshotListData?.find((el: any) => el.id === snapshotId);
              const isEncrypted = snapshot?.encrypted?.toString().toLowerCase() === "yes" || snapshot?.metadata?.enc?.toString().toLowerCase() === "yes";
              return !!snapshot && isEncrypted;
            })()) ||
            (isVolume && formData?.source_volume_id && (() => {
              const volumeId = typeof (formData?.source_volume_id as any) === 'string' ? formData?.source_volume_id : (formData?.source_volume_id as any)?.value;
              const volume = accordianVolumeList?.data?.find((el: any) => el.id === volumeId);
              const isEncrypted = volume?.encrypted?.toString().toLowerCase() === "yes" || volume?.metadata?.enc?.toString().toLowerCase() === "yes";
              return !!volume && isEncrypted;
            })())
          ) && (
            <ECPGrid size={12} sx={{ marginTop: "1rem" }}>
              <ECPAlert
                message="You Have Selected An Encrypted Volume. Once The Volume Is Created. The Encryption Setting And Volume Type Cannot Be Changed"
                showCloseButton={false} />
            </ECPGrid>
          )
        }

        <ECPGrid size={12} sx={{ marginTop: "1rem" }}>
          <ECPGrid container spacing={2}>
            <ECPGrid size={6}>
              <ECPGrid container spacing={2}>
                {showVolumeType && (

                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      required
                      options={filteredVolumeTypeList || []}
                      label="Volume Type"
                      fullWidth
                      value={formData.volume_type}
                      onChange={handleChange("volume_type")}
                      size="small"
                      error={filteredVolumeTypeList.length === 0}
                      helperText={filteredVolumeTypeList.length === 0 ? "No volume types available for the selected combination. please change preference ( zone / Encryption )." : ""}

                    />
                  </ECPGrid>
                )}
                <ECPGrid size={12}>
                  <ECPGrid container spacing={2} className="group-container" sx={{ justifyContent: "center", alignItems: "center" }}>
                    <ECPGrid size={11}>
                      <ECPSelect
                        className="text-field-width"
                        options={selectGroupList || []}
                        label="Group"
                        placeholder="No group"
                        value={formData.group_id}
                        fullWidth
                        onChange={handleChange("group_id")}
                        size="small"
                      />
                    </ECPGrid>
                    <ECPGrid size={1}>
                      <ECPTooltip
                        title="Group with new volume belongs to. Choose 'No Group' if the new volume belongs to no group."
                        placement="left"
                        arrow
                      >
                        <span className="inline-flex align-middle">
                          <ECPMuiIcon
                            iconName="InfoOutline"
                            className="iconColor"
                          />
                        </span>
                      </ECPTooltip>
                    </ECPGrid>


                  </ECPGrid>
                </ECPGrid>

              </ECPGrid>
            </ECPGrid>
            <ECPGrid size={6}>
              <ECPGrid container spacing={2}>
                <ECPGrid size={12}>
                  <ECPNumberField
                    id="count"
                    label="Size (GB)*"
                    className="text-field-width"
                    value={formData.size_gib}
                    fullWidth
                    min={formData.size_gib}
                    //max={100}
                    size="small"
                    error={formData.size_gib < 1}
                    helperText={formData.size_gib < 1 ? "Size should be a positive integer" : ""}
                    onChange={handleChange("size_gib")}
                  />
                </ECPGrid>
                <ECPGrid size={12}></ECPGrid>
                <ECPGrid size={12} sx={{ marginTop: "2rem", alignContent: "flex-end" }}>
                  <ECPBox className="create-volume-buttons">
                    <ECPButton
                      label="CREATE"
                      variant="contained"
                      //className="createBtn"
                      onClick={handleCreateVolume}
                      disabled={
                        (showUseSnapshotSource && !formData?.snapshot_id) ||
                        (showUseImageSource && !formData.image_id) ||
                        (showUseVolumeSource && !formData.source_volume_id) ||
                        !formData.name ||
                        !formData.size_gib ||
                        (showVolumeType && !formData?.volume_type)
                      }
                    />
                    <ECPButton
                      label="CANCEL"
                      variant="outlined"
                     // className="cancelBtn"
                      onClick={handleCancel}
                    />
                  </ECPBox>
                </ECPGrid>

              </ECPGrid>
            </ECPGrid>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </ECPGrid>
  );
};

export default CreateVolumeForm;
