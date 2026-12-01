import { useEffect, useState } from "react";
import {
  ECPAlert,
  ECPBarChart,
  ECPBox,
  ECPButton,
  ECPGrid,
  ECPMetadataSelection,
  ECPMuiIcon,
  ECPPaper,
  ECPSelect,
  ECPTextField,
  ECPTypography,
  type SelectOption,
} from "ecp-design-system";
import { fetchSharesAZList, fetchSharesGroupList, fetchSharesNetworkList, fetchSharesSnapshotList, fetchSharesTypeList, fetchSharesProtocolList } from "../../../slices/shares-list-slice";
import "./create-share-form.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { metaDataObjtoArrConvert } from "../../common/utils/helper";

interface CreateShareFormProps {
  mode: 'create' | 'edit';
  shareData: any;
  setShareData: (data: any) => void;
  onCreate: () => void;
  onCancel: () => void;
  onHelp: () => void;
  existingPortsData?: any[]; // Add existing ports data for duplicate validation in create mode
  readOnly?: boolean;
  expanded: boolean;
}
export interface MetadataSelectionInfo {
  key?: string;
  value?: string;
  isSelect?: boolean;
}

const CreateShareForm = ({
  mode,
  shareData,
  setShareData,
  onCreate,
  onCancel,
  onHelp,
  readOnly = false,
  expanded,

}: CreateShareFormProps) => {
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;
  const storeData = useSelector(
    (state: RootState) => state.sharesListReducer
  );
  const buttonLabel = mode === 'edit' ? 'Update' : 'Create';
  const [metaDataVal, setMetaDataVal] = useState<MetadataSelectionInfo[]>([]);
  const [segmentationId, setSegmentationId] = useState<string>("");
  const [errors, setErrors] = useState<any>({});
  const [protocolOptions, setProctocolOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [AZOptions, setAZOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [shareGroupOptions, setShareGroupOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [shareNetworkOptions, setShareNetworkOptions] = useState<Array<{ label: string; value: string; segmentation_id?: string }>>([]);
  const [shareTypeOptions, setShareTypeOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [shareSnapshotOptions, setShareSnapshotOptions] = useState<Array<{ label: string; value: string }>>([]);

  const shareSource: SelectOption[] = [
    {
      label: 'No source, empty share',
      value: 'empty'
    },
    {
      label: "Snapshot",
      value: 'snapshot'
    }
  ];


  // All dropdown
  useEffect(() => {
    if (storeData?.protocolStatus === 'succeeded') {
      const dataList = storeData?.protocolItems?.data?.protocols?.map((list: any) => {
        return {
          label: list?.label,
          value: list?.value,
        }
      });
      setProctocolOptions(dataList || []);
    }

    if (storeData?.AZStatus === 'succeeded') {
      const dataList = storeData?.AZItems?.data?.map((list: any) => {
        return {
          label: list?.name,
          value: list?.id,
        }
      });
      setAZOptions(dataList || []);
    }

    if (storeData?.shareGroupStatus === 'succeeded') {
      const dataList = storeData?.shareGroupItems?.data?.map((list: any) => {
        return {
          label: list?.name,
          value: list?.id,
        }
      });
      setShareGroupOptions(dataList || []);
    }

    if (storeData?.shareNetworkStatus === 'succeeded') {
      const dataList = storeData?.shareNetworkItems?.data?.map((list: any) => {
        return {
          label: list?.name,
          value: list?.share_network_id,
        }
      });
      setShareNetworkOptions(dataList || []);
    }

    if (storeData?.shareTypeStatus === 'succeeded') {
      const dataList = storeData?.shareTypeItems?.data?.map((list: any) => {
        return {
          label: list?.name,
          value: list?.id,
        }
      });
      setShareTypeOptions(dataList || []);
    }

    if (storeData?.shareSnapshotStatus === 'succeeded') {
      const dataList = storeData?.shareSnapshotItems?.data?.map((list: any) => {
        return {
          label: list?.name,
          value: list?.id,
        }
      });
      setShareSnapshotOptions(dataList || []);
    }

  }, [storeData?.protocolStatus,
  storeData?.AZStatus,
  storeData?.shareGroupStatus,
  storeData?.shareNetworkStatus,
  storeData?.shareTypeStatus,
  storeData?.shareSnapshotStatus,]);

  // Fetch security groups when accordion is expanded
  useEffect(() => {
    if (storeData?.protocolStatus === 'idle' && expanded) {
      dispatch(fetchSharesProtocolList());
    } else if (storeData?.AZStatus === 'idle' && expanded) {
      dispatch(fetchSharesAZList());
    } else if (storeData?.shareNetworkStatus === 'idle' && expanded) {
      dispatch(fetchSharesNetworkList());
    } else if (storeData?.shareGroupStatus === 'idle' && expanded) {
      dispatch(fetchSharesGroupList());
    } else if (storeData?.shareTypeStatus === 'idle' && expanded) {
      dispatch(fetchSharesTypeList());
    } else if (storeData?.shareSnapshotStatus === 'idle' && expanded) {
      dispatch(fetchSharesSnapshotList());
    }
  }, [expanded,
    storeData?.protocolStatus,
    storeData?.AZStatus,
    storeData?.shareGroupStatus,
    storeData?.shareNetworkStatus,
    storeData?.shareTypeStatus,
    storeData?.shareSnapshotStatus,
    dispatch]);

  const handleSubmit = () => {
    const isValidFields = validateFormFields();
    const isFormComplete = isFormValid();
    if (isValidFields && isFormComplete) {
      onCreate();
      // Clear metadata after successful submit in create mode
      if (mode !== 'edit') {
        setTimeout(() => {
          clearMetadata();
        }, 100);
      }
    }
  };

 
const isFormValid = () => {
  if (!shareData?.name || !shareData?.name?.trim()) return false;
  if (!shareData?.share_protocol) return false;
  if (!shareData?.availability_zone) return false;

  if (!shareData?.share_network_id) return false;
  if (!shareData?.availability_zone) return false; // This is duplicated
  if (!shareData?.share_network_id) return false; // This is duplicated
  if (!shareData?.share_type_id) return false;
  if (!shareData?.share_source) return false;
  if (shareData?.share_source === 'snapshot' && !shareData?.snapshot_id) return false;
  return true;
};

  const validateName = (name: string) => {
    if (!name.trim()) return 'Name is required';
    if (name.length < 1) return 'Name must be at least 2 characters';
    return null;
  };

  const validateSize = (size: string | number) => {
    if (!size) return 'Size is required';
    const numSize = Number(size);
    if (isNaN(numSize)) return 'Size must be a number';
    if (numSize < 1) return 'Size must be at least 1 GB';
    if (numSize > 1024) return 'Size cannot exceed 1024 GB';
    return null;
  };

  const validateFormFields = () => {
    const newErrors: any = {};

    // Validate name
    const nameError = validateName(shareData?.name || '');
    if (nameError) newErrors.name = nameError;

    // Validate required fields
    if (!shareData?.share_protocol) newErrors.share_protocol = 'Share Protocol is required';

    // Validate size with range check
    const sizeError = validateSize(shareData?.size_gib || '');
    if (sizeError) newErrors.size_gib = sizeError;

    if (!shareData?.availability_zone) newErrors.availability_zone = 'Availability Zone is required';
    if (!shareData?.share_network_id) newErrors.share_network_id = 'Share Network is required';
    if (!shareData?.share_type_id) newErrors.share_type_id = 'Share Type is required';
    if (!shareData?.share_source) newErrors.share_source = 'Share Source is required';
    if (shareData?.share_source === 'snapshot' && !shareData?.snapshot_id) {
      newErrors.snapshot_id = 'Snapshot is required when source is snapshot';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onMetadataSelect = (info: MetadataSelectionInfo[]) => {
    const metadataArray = info
      .filter(item => item?.key && item?.value)
      .map(item => ({
        key: item?.key!,
        value: item?.value!
      }));

    setShareData((prev: any) => ({
      ...prev,
      metadata: metadataArray
    }));
  };

  useEffect(() => {
    let resMetaData: MetadataSelectionInfo[] = [];
    // If metadata is already an array of objects with key/value
    if (Array.isArray(shareData?.metadata)) {
      resMetaData = shareData?.metadata.map((item: any) => ({
        key: item?.key,
        value: item?.value,
        isSelect: false
      }));
    }
    else if (shareData?.metadata && typeof shareData?.metadata === 'object') {
      // If metadata is an object, convert it
      resMetaData = metaDataObjtoArrConvert(shareData?.metadata);
    }
    setMetaDataVal(resMetaData);
  }, [shareData?.metadata, mode]);

  const clearMetadata = () => {
    if (mode === 'create') {
      setMetaDataVal([]);
      setShareData((prev: any) => ({
        ...prev,
        metadata: []
      }));
    }
  };

  useEffect(() => {
    if (expanded && mode === 'create') {
      clearMetadata();
    }
  }, [expanded, mode]);

  return (
    <>

      <ECPGrid container spacing={2}>
        <ECPGrid size={12}>
          

          {/* Text fields */}
          <ECPGrid className="mainContainer" size={12}>
            <ECPGrid container spacing={2}>
              <ECPGrid size={6}>
                <ECPGrid container spacing={2}>
                  <ECPGrid size={12}>
                    <ECPTextField
                      className="text-field-width"
                      id="name"
                      label="Name"
                      value={shareData?.name || ''}
                      size="small"
                      variant='outlined'
                      ishelpertext={true}
                      onChange={(e) => {
                        setShareData((prev: any) => ({ ...prev, name: e.target.value }))
                        const nameError = validateName(e.target.value);
                        setErrors((prev: any) => ({ ...prev, name: nameError }));
                      }}
                      error={!!errors.name}
                      required
                    />
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPTextField
                      className="text-field-width"
                      id="description"
                      label="Description"
                      name="description"
                      value={shareData?.description || ''}
                      size="small"
                      variant='outlined'
                      ishelpertext={false}
                      multiline
                      minRows={4}
                      onChange={(e) => {
                        setShareData((prev: any) => ({ ...prev, description: e.target.value }))
                      }}
                    />
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPGrid container spacing={2}>
                      <ECPGrid size={6}>
                        <ECPSelect
                          className="text-field-width"
                          options={protocolOptions}
                          label="Share Protocol"
                          value={shareData?.share_protocol}
                          required
                          displayEmpty
                          disabled={readOnly}
                          size="small"
                          onChange={(e) => {
                            setShareData((prev: any) => ({ ...prev, share_protocol: e.target.value }))
                            setErrors((prev: any) => ({ ...prev, share_protocol: null }));
                          }}
                          error={!!errors.share_protocol}
                        />
                      </ECPGrid>
                      <ECPGrid size={6} >
                        <ECPTextField
                          type="number"
                          className="text-field-width"
                          label="Size (GB)"
                          value={shareData?.size_gib || ''}
                          variant="outlined"
                          fullWidth
                          size="small"
                          disabled={readOnly}
                          ishelpertext={false}
                          inputProps={{ min: 1, max: 1024 }}
                          onChange={(e) => {
                            const value = e.target.value;
                            const numValue = Number(value);

                            // Allow empty value or valid range
                            if (value === '' || (numValue >= 1 && numValue <= 1024)) {
                              setShareData((prev: any) => ({ ...prev, size_gib: value }))
                            }

                            const sizeError = validateSize(value);
                            setErrors((prev: any) => ({ ...prev, size_gib: sizeError }));
                          }}
                          error={!!errors.size_gib}
                        />
                      </ECPGrid>
                    </ECPGrid>
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      options={AZOptions}
                      label="Availability Zone"
                      value={shareData?.availability_zone}
                      required
                      displayEmpty
                      disabled={readOnly}
                      fullWidth
                      size="small"
                      onChange={(e) => {
                        setShareData((prev: any) => ({ ...prev, availability_zone: e.target.value }))
                        setErrors((prev: any) => ({ ...prev, availability_zone: null }));
                      }}
                      error={!!errors.availability_zone}
                    />
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      options={shareGroupOptions}
                      label="Share Group"
                      value={shareData?.share_group_id}
                      displayEmpty
                      disabled={readOnly}
                      fullWidth
                      size="small"
                      onChange={(e) => {
                        setShareData((prev: any) => ({ ...prev, share_group_id: e.target.value }))
                        setErrors((prev: any) => ({ ...prev, share_group_id: null }));
                      }}
                      error={!!errors.share_group_id}
                    />
                  </ECPGrid>
                  {shareData?.share_source === 'snapshot' ?
                    <ECPGrid size={12}>
                      <ECPSelect
                        className="text-field-width"
                        options={shareSnapshotOptions}
                        label="Snapshot"
                        value={shareData?.snapshot_id}
                        required
                        displayEmpty
                        disabled={readOnly}
                        fullWidth
                        size="small"
                        onChange={(e) => {
                          setShareData((prev: any) => ({ ...prev, snapshot_id: e.target.value }))
                          setErrors((prev: any) => ({ ...prev, snapshot_id: null }));
                        }}
                        error={!!errors.snapshot_id}
                      />
                    </ECPGrid> :
                    <ECPGrid size={12}>
                      <ECPSelect
                        className="text-field-width"
                        options={shareNetworkOptions}
                        label="Share Network"
                        value={shareData?.share_network_id}
                        required
                        displayEmpty
                        disabled={readOnly}
                        fullWidth
                        size="small"
                        onChange={(e) => {
                          const selectedNetwork = shareNetworkOptions.find(option => option.value === e.target.value);
                          const segId = selectedNetwork?.segmentation_id || "";
                          setShareData((prev: any) => ({ ...prev, share_network_id: e.target.value }))
                          setSegmentationId(segId)
                          setErrors((prev: any) => ({ ...prev, share_network_id: null }));
                        }
                        }
                        error={!!errors.share_network_id}
                      />
                    </ECPGrid>
                  }

                </ECPGrid>
              </ECPGrid>
              <ECPGrid size={6}>
                <ECPGrid container spacing={2}>
                  <ECPGrid size={12}>
                    <ECPPaper elevation={2} className="share-graphBar-wrap">
                      <ECPTypography variant="h3" className="share-graph-title"
                      >
                        Share Limit
                      </ECPTypography>
                      <ECPBarChart
                        leftTitle={`Total Gibibytes `}
                        labelRight={`400 GB of 1000 GB USED`}
                        value1={400}
                        value2={1000}
                        height={60}
                        graphMargin={{ top: 0, right: 0, left: -60, bottom: 0 }}
                      />
                      <ECPBarChart
                        leftTitle={`Number of Volumes `}
                        labelRight={`6 of 100 USED`}
                        value1={6}
                        value2={100}
                        height={60}
                        graphMargin={{ top: 0, right: 0, left: -60, bottom: 0 }}
                      />
                    </ECPPaper>
                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      options={shareTypeOptions}
                      label="Share Type"
                      value={shareData?.share_type_id}
                      required
                      displayEmpty
                      disabled={readOnly}
                      fullWidth
                      size="small"
                      onChange={(e) => {
                        setShareData((prev: any) => ({ ...prev, share_type_id: e.target.value }))
                        setErrors((prev: any) => ({ ...prev, share_type_id: null }));
                      }}
                      error={!!errors.share_type_id}
                    />

                  </ECPGrid>
                  <ECPGrid size={12}>
                    <ECPSelect
                      className="text-field-width"
                      options={shareSource}
                      label="Share Source"
                      value={shareData?.share_source}
                      required
                      displayEmpty
                      disabled={readOnly}
                      fullWidth
                      size="small"
                      onChange={(e) => {
                        setShareData((prev: any) => ({ ...prev, share_source: e.target.value }))
                        setErrors((prev: any) => ({ ...prev, share_source: null }));
                      }}
                      error={!!errors.share_source}
                    />

                  </ECPGrid>

                  {
                    shareData?.share_source !== 'empty' &&
                    <ECPGrid size={12}>
                      <ECPSelect
                        className="text-field-width"
                        options={shareNetworkOptions}
                        label="Share Network"
                        value={shareData?.share_network_id}
                        required
                        displayEmpty
                        disabled={readOnly}
                        fullWidth
                        size="small"
                        onChange={(e) => {
                          const selectedNetwork = shareNetworkOptions.find(option => option.value === e.target.value);
                          const segId = selectedNetwork?.segmentation_id || "";
                          setShareData((prev: any) => ({ ...prev, share_network_id: e.target.value }))
                          setSegmentationId(segId)
                          setErrors((prev: any) => ({ ...prev, share_network_id: null }));
                        }
                        }
                        error={!!errors.share_network_id}
                      />
                    </ECPGrid>
                  }
                  {
                    shareData?.share_network_id &&
                    shareData?.share_source !== 'snapshot' &&
                    (segmentationId == '-' || segmentationId === '') &&
                    <ECPGrid size={12}>
                      <ECPAlert
                        severity="info"
                        message="Ensure segmentation ID is set by platform team before using this network."
                        showCloseButton={false}
                      />
                    </ECPGrid>
                  }
                </ECPGrid>
              </ECPGrid>
            </ECPGrid>
          </ECPGrid>

          {
            shareData?.share_network_id &&
            shareData?.share_source === 'snapshot' &&
            (segmentationId == '-' || segmentationId === '') &&
            <ECPGrid className="segmentaion-alert" size={12}>
              <ECPAlert
                severity="info"
                message="Ensure segmentation ID is set by platform team before using this network."
                showCloseButton={false}
              />
            </ECPGrid>
          }

          {/* Meta Data */}
          <ECPGrid size={12} className="meta-data">
            <ECPTypography className="metadata-title"
            >
              Metadata
            </ECPTypography>
            <ECPBox>
              <ECPMetadataSelection
                onMetadataSelect={onMetadataSelect}
                metadataList={metaDataVal}
                isDisabled={mode === 'edit'}
                key={`metadata-selection-${mode}-${metaDataVal?.length}`}
              />
            </ECPBox>
          </ECPGrid>

          {/* Action Button */}
          <ECPGrid size={12}>
            <ECPBox className="create-share-form-buttons">
              <ECPButton
                variant="contained"
                label={buttonLabel}
                onClick={handleSubmit}
                disabled={!isFormValid()}
                className={`submit-btn ${!isFormValid() ? 'disabled' : 'enabled'}`}
              />
              <ECPButton
                variant="outlined"
                label='Cancel'
                className="cancel-btn"
                onClick={() => {
                  clearMetadata();
                  onCancel();
                }}>
              </ECPButton>
                          
        <div style={{display:"none"}}>
              <ECPButton
                variant="outlined"
                label='Help'
                className="help-btn"
                onClick={onHelp}
                startIcon={<ECPMuiIcon iconName='HelpOutline' />}
              />
              </div>
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default CreateShareForm;
