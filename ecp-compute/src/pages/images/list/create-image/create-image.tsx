import {
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPFileUploader,
  ECPGrid,
  ECPPageHeader,
  ECPPageStepper,
  ECPRadioGroup,
  ECPSelect,
  ECPSnackbar,
  ECPTextField,
  ECPTypography,
  UnsavedChangesDialog,
  type FileWithStatus,
} from "ecp-design-system";
import "./create-image.scss";
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import type {
  AlertType,
  CreateImageInputType,
  ImageFormatType,
  KernelType,
  MetadataSelectionInfo,
  RamdiskType,
  RootState,
} from "../../type/types";
import {
  createImage,
  editImage,
  fetchBootAssets,
  fetchImageDetails,
  fetchImgChoices,
  resetUnsavedImgFormInfo,
  setUnsavedImgFormInfo,
} from "../../../../slices/image-list-slice";
import { registerTab, setUnsavedChanges } from "ecp-store/unsaved-changes-slice";
import CreateMetaData from "./create-meta-data";
import {
  metaDataObjtoArrConvert,
  metaDataStringConvert,
} from "../../utils/helper";

const initialValue = {
  name: "",
  description: "",
  format: "",
  os: "",
  kernel: "",
  ramdisk: "",
  architecture: "",
  minDisk: 0,
  minRam: 0,
  visibility: "shared",
  protected: "no",
};
export type FormErrors = Partial<Record<keyof CreateImageInputType, string>>;

const CreateImage: React.FC = () => {
  // Get breadcrumbList from store (pages should provide breadcrumbList state)
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { imgId } = useParams();
  const location = useLocation();

  //edit state
  const [isEdit, setIsEdit] = useState<boolean>(false);

  const [steps, setSteps] = useState<
    Array<{ label: string; isError: boolean; completed: boolean }>
  >([
    { label: "Details", isError: false, completed: false },
    { label: "Metadata", isError: false, completed: false },
  ]);

  const [stepOneValid, setStepOneValid] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(0);

  const [cancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);

  // Validation confirmation dialog states
  const [showValidationConfirm, setShowValidationConfirm] = useState<boolean>(false);
  const [nextStepOnConfirm, setNextStepOnConfirm] = useState<boolean>(false);
  const [validationMessages, setValidationMessages] = useState<string[]>([]);

  //form states
  const [form, setForm] = useState<CreateImageInputType>(initialValue);
  const [file, setFile] = useState<FileWithStatus[]>([]);
  const [touched, setTouched] = useState({ format: false, os: false });

  // Get current tab ID from tab manager
  const activeTabId = useSelector(
    (state: RootState) => state.tabManagerReducer?.activeTabId
  );

  const savedFormInfo = useMemo(
    () => ({
      formInfo: form,
      fileInfo: file,
      activeTab: activeStep,
      stepStatus: steps,
    }),
    [form, file, activeStep, steps]
  );
  const latestRef = useRef(savedFormInfo);
  const skipAutoSaveRef = useRef(false);
// Add this helper function inside your CreateImage component
const resetFormToInitialState = () => {
    // Reset form to initial values
    setForm(initialValue);
    
    // Clear file uploads
    setFile([]);
    
    // Reset touched state
    setTouched({ format: false, os: false });
    
    // Reset step state
    setActiveStep(0);
    setStepOneValid(false);
    setSteps([
        { label: "Details", isError: false, completed: false },
        { label: "Metadata", isError: false, completed: false },
    ]);

    // Clear any validation dialogs
    setShowValidationConfirm(false);
    setValidationMessages([]);
    setNextStepOnConfirm(false);
};
  // Register this tab for unsaved changes tracking
 useEffect(() => {
    if (activeTabId) {
        dispatch(registerTab({
            tabId: activeTabId,
            url: location.pathname,
            tabName: 'Create Image',
            cleanupAction: () => {
               resetFormToInitialState()
                console.log('Cleaning up create image form');
                dispatch(resetUnsavedImgFormInfo());
            }
        }));
    }

    return () => {
        // DO NOT UNREGISTER HERE
        console.log('CreateImage component unmounting, keeping tab data for:', activeTabId);
    };
}, [activeTabId, dispatch, location.pathname]);
  // Function to check if form has unsaved changes
  const hasUnsavedChanges = useMemo(() => {
    const initialArr = Object.values(initialValue);
    const newArr = Object.values(form);
    
    const hasFormChanges =
      newArr.length !== initialArr.length ||
      JSON.stringify(initialArr) !== JSON.stringify(newArr);
    
    const hasFileChanges = file.length > 0;

    return hasFormChanges || hasFileChanges;
  }, [form, file]);

  // Update unsaved changes status in store whenever form changes
  useEffect(() => {
    if (activeTabId) {
      dispatch(
        setUnsavedChanges({
          tabId: activeTabId,
          hasUnsavedChanges: hasUnsavedChanges,
        })
      );
    }
  }, [hasUnsavedChanges, activeTabId, dispatch]);

  // for alert generation
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });

  //selector state from store
  const breadcrumbList = useSelector(
    (state: RootState) =>
      state.breadcrumbList ?? [
        { name: "Compute", path: "compute" },
        { name: "Image", path: "images" },
        {
          name: isEdit ? "Image Update" : "Image Creation",
          path: isEdit ? "image-update" : "image-creation",
        },
      ]
  );
  const bootAssetStatus = useSelector(
    (state: RootState) => state.imageListReducer?.apiStatus?.bootAsset
  );
  const imageChoiceStatus = useSelector(
    (state: RootState) => state.imageListReducer?.apiStatus?.imageChoice
  );
  const bootAssetItem = useSelector(
    (state: RootState) => state.imageListReducer?.bootAssetItem?.data
  );
  const imageChoiceItem = useSelector(
    (state: RootState) => state.imageListReducer?.imageChoiceItem?.data
  );

  const createImageStatus = useSelector(
    (state: RootState) => state.imageListReducer?.apiStatus?.createImage
  );

  const editImageStatus = useSelector(
    (state: RootState) => state.imageListReducer?.apiStatus?.editImage
  );
  const imageDetails = useSelector(
    (state: RootState) => state.imageListReducer?.imageDetails?.data[0]
  );

  const imgDetailstatus = useSelector(
    (state: RootState) => state.imageListReducer?.imgDetailstatus
  );

  const unsavedFormInfo = useSelector(
    (state: RootState) => state.imageListReducer?.unsavedFormInfo
  );

  const osTypeOptions = useMemo(
    () => [
      { label: "Linux", value: "linux" },
      { label: "Windows", value: "windows" },
    ],
    []
  );

  const kernalOptions = useMemo(() => {
    return bootAssetItem?.kernels?.map((el: KernelType) => {
      return { label: el.name, value: el.id };
    });
  }, [bootAssetStatus]);

  const ramDiskOptions = useMemo(() => {
    return bootAssetItem?.ramdisks?.map((el: RamdiskType) => {
      return { label: el.name, value: el.id };
    });
  }, [bootAssetStatus]);

  const imageFormatOptions = imageChoiceItem?.image_formats;
  const visibilityOption = imageChoiceItem?.visibility;

  const loadingStatus =
    bootAssetStatus === "loading" ||
    imageChoiceStatus === "loading" ||
    createImageStatus === "loading" ||
    editImageStatus === "loading" ||
    imgDetailstatus === "loading";

  const { name, os, format, minDisk, minRam } = form;

  const isValid =
    name !== "" &&
    os !== "" &&
    format !== "" &&
    minDisk >= 0 &&
    minRam >= 0 &&
    file[0]?.status === "complete"
      ? true
      : false;
  //handler
  const onCancel = () => setCancelDialogOpen(true);

  const onCancelConfirm = () => {
    setCancelDialogOpen(false);
    skipAutoSaveRef.current = true;
    // Clear unsaved changes status when cancelling
    if (activeTabId) {
      dispatch(
        setUnsavedChanges({
          tabId: activeTabId,
          hasUnsavedChanges: false,
        })
      );
    }
    resetFormToInitialState();
    setTimeout(() => {
      dispatch(resetUnsavedImgFormInfo());
    }, 1000);
    setForm(initialValue);
    navigate("/compute/images");
  };

  const onCancelDismiss = () => setCancelDialogOpen(false);

  const onBack = () => {
    setSteps([
      {
        label: "Details",
        isError: isEdit ? true : !stepOneValid,
        completed: isEdit ? true : stepOneValid,
      },
      { label: "Metadata", isError: false, completed: true },
    ]);
    setActiveStep((s) => Math.max(0, s - 1));
  };

  // Function to handle proceeding to next step (extracted logic)
  const proceedToNextStep = () => {
    setSteps([
      {
        label: "Details",
        isError: isEdit ? false : !stepOneValid,
        completed: isEdit ? true : stepOneValid,
      },
      { label: "Metadata", isError: false, completed: false },
    ]);
    setActiveStep((s) => Math.min(1, s + 1));
    setTouched({ format: false, os: false });
  };

  const onNext = () => {
    const missingFields: string[] = [];

    if (activeStep === 0) {
      // Step 1 validation - Details
      if (form.name === "") {
        missingFields.push("Image Name");
      }
      if (!isEdit) {
        if (file.length === 0) {
          missingFields.push("Image File");
        } else if (file[0]?.status !== "complete") {
          missingFields.push("Image File (upload must be completed)");
        }
      }
      if (form.format === "") {
        missingFields.push("Format");
      }
      if (form.os === "") {
        missingFields.push("OS Name");
      }
      if (String(form.minDisk ?? "") === "") {
        missingFields.push("Minimum Disk (GB)");
      }
      if (String(form.minRam ?? "") === "") {
        missingFields.push("Minimum RAM (MB)");
      }

      if (missingFields.length > 0) {
        setValidationMessages(missingFields);
        setShowValidationConfirm(true);
        setNextStepOnConfirm(true);

        // Update step error state
        setSteps([
          { label: "Details", isError: true, completed: false },
          { label: "Metadata", isError: false, completed: false },
        ]);
        return;
      }
    }

    // If validation passed, proceed to next step
    proceedToNextStep();
  };

  const onCreateImage = async () => {
    if (!isValid) return;
    try {
      const formData = new FormData();
      formData.append("image_name", name);
      if (form.description) {
        formData.append("image_description", form.description);
      }
      formData.append("disk_format", format);
      formData.append("min_disk", String(minDisk));
      formData.append("min_ram", String(minRam));
      formData.append("os_type", os);
      formData.append("file", file[0]?.file);

      if (form.architecture) {
        formData.append("architecture", form.architecture);
      }
      if (form.kernel) {
        formData.append("kernel_id", form.kernel);
      }
      if (form.ramdisk) {
        formData.append("ramdisk_id", form.ramdisk);
      }
      formData.append("visibility", form.visibility);
      formData.append(
        "protected",
        String(form.protected === "yes" ? true : false)
      );
      if (form.metadata) {
        const metaData = metaDataStringConvert(form.metadata);
        formData.append("metadata", metaData);
      }
      const res = await dispatch(createImage(formData)).unwrap();
      
      // Clear unsaved changes status after successful creation
      if (activeTabId) {
        dispatch(
          setUnsavedChanges({
            tabId: activeTabId,
            hasUnsavedChanges: false,
          })
        );
      }
      
      skipAutoSaveRef.current = true;
      dispatch(resetUnsavedImgFormInfo());
      navigate("/compute/images", {
        state: {
          refresh: true,
          successMsg: `${res?.data[0]?.name} ${res?.status?.message}`,
        },
      });
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details
          : err?.status?.message;
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${errorMsg}`
          : "Unable to create Image",
        "error"
      );
    }
  };

  const onUpdateImage = async () => {
    if (!imgId) return;
    try {
      const payload = {
        name,
        visibility: form.visibility,
        protected: form.protected === "yes" ? true : false,
        min_disk: form.minDisk,
        min_ram: form.minRam,
      };
      const input = { image_id: imgId, payload };
      const res = await dispatch(editImage(input)).unwrap();
      
      // Clear unsaved changes status after successful update
      if (activeTabId) {
        dispatch(
          setUnsavedChanges({
            tabId: activeTabId,
            hasUnsavedChanges: false,
          })
        );
      }
      
      skipAutoSaveRef.current = true;
      dispatch(resetUnsavedImgFormInfo());
      navigate("/compute/images", {
        state: {
          refresh: true,
          successMsg: `${res?.data?.name} ${res?.status?.message}`,
        },
      });
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details?.includes("ForbiddenException")
            ? "Forbidden. Insufficient permissions of the requested operation"
            : err?.error?.details
          : err?.status?.message;
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${errorMsg}`
          : "Unable to create Image",
        "error"
      );
    }
  };

  // const handleStepClick = (index: number) => setActiveStep(index);

  const handleFileChange = (files: FileWithStatus[]) => {
    if (files.length > 0) {
      setFile(files);
      const detectFileType =
        files[0]?.file?.name?.split(".").pop()?.toLocaleLowerCase() || "";
      const isFormat: boolean = imageFormatOptions?.some(
        (el: ImageFormatType) => el.value === detectFileType
      );
      setForm((prev) => ({
        ...prev,
        format: isFormat ? detectFileType : "raw",
      }));
    } else {
      setFile([]);
      setForm((prev) => ({
        ...prev,
        format: "",
      }));
    }
  };

  const handleChange =
    (key: keyof CreateImageInputType) =>
    (e: React.ChangeEvent<HTMLInputElement> | any) => {
      const value = (e as any)?.target?.value ?? e;
      setForm((prev) => ({ ...prev, [key]: value }));
    };

  const handleBlur = (key: keyof CreateImageInputType) => {
    // keep touched true on blur; errors already updated via handleChange
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  //alert logic
  // Show success/error Status notification alert
  const showAlert = useCallback(
    (message: string, type: AlertType) => {
      setAlert({ message, type });
    },
    [alert]
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (!loadingStatus && alert.message) {
      if (alert.type === "success") {
        timer = setTimeout(() => {
          setAlert({ message: "", type: null });
        }, 5000);
      } else if (alert.type === "error") {
        timer = setTimeout(() => {
          setAlert({ message: "", type: null });
        }, 60000);
      }
    }
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [loadingStatus, alert.message]);

  const headerActions = [
    { id: "cancel", 
      label: "Cancel",
       onClick: onCancel, 
      variant: "outlined",
       color:"error",
      width:"auto" },
    activeStep === 1
      ? {
          id: "previous",
          label: "Previous",
          iconName: "ArrowBackIos",
          iconPosition: "before" as const,
          onClick: onBack,
          variant: "outlined",
           width:"auto"
        }
      : {
          id: "next",
          label: "Next",
          iconName: "ArrowForwardIos",
          iconPosition: "after" as const,
          onClick: onNext,
          variant: "outlined",
          width:"auto"
        },
    {
      id: isEdit ? "Update" : "create",
      label: isEdit ? "Update image" : "Create image",
      iconName: "add-circle-outline",
      iconPosition: "before" as const,
      onClick: isEdit ? onUpdateImage : onCreateImage,
      variant: "contained",
      disabled: isEdit ? false : !stepOneValid,
       width:"auto"
    },
  ].filter(Boolean) as any;

  //data fetch for os type,kernel type,format type,ramdisk type
  const fethData = async () => {
    try {
      const arr = [dispatch(fetchBootAssets()), dispatch(fetchImgChoices())];
      await Promise.all(arr);
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to fetch Image options",
        "error"
      );
    }
  };

  useEffect(() => {
    if (bootAssetStatus === "idle" || imageChoiceStatus === "idle") {
      fethData();
    }
  }, [bootAssetStatus, imageChoiceStatus, imgId]);

  //validation check for fields
  useEffect(() => {
    if (isValid && !isEdit) {
      setStepOneValid(true);
      setSteps((prev) => {
        return prev.map((el) =>
          el.label === "Details"
            ? { ...el, isError: false, completed: stepOneValid }
            : el
        );
      });
    } else {
      setStepOneValid(false);
      setSteps((prev) => {
        return prev.map((el) =>
          el.label === "Details"
            ? { ...el, isError: true, completed: false }
            : el
        );
      });
    }
  }, [isValid, isEdit, stepOneValid]);

  const fetchImgDetails = (id: string) => {
    try {
      dispatch(fetchImageDetails(id));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to fetch Image details",
        "error"
      );
    }
  };
  //edit field
  useEffect(() => {
    if (imgId && imgDetailstatus === "idle") {
      fetchImgDetails(imgId);
      setIsEdit(true);
    }
    if (imgId && imageDetails) {
      setIsEdit(true);
    }
  }, [imgId, isEdit]);

  useEffect(() => {
    if (isEdit && imageDetails?.image?.name) {
      const image = imageDetails.image;
      const security = imageDetails.security;
      const custom_properties = imageDetails.custom_properties;
      const resMetaData: MetadataSelectionInfo[] = metaDataObjtoArrConvert(
        custom_properties?.metadata
      );
      const editedData = {
        name: image?.name,
        format: image?.disk_format.toLowerCase(),
        kernel:
          custom_properties?.kernel_id !== "-"
            ? custom_properties?.kernel_id
            : "",
        ramdisk:
          custom_properties?.ramdisk_id !== "-"
            ? custom_properties?.ramdisk_id
            : "",
        minDisk: image?.min_disk,
        minRam: image?.min_ram,
        visibility: security?.visibility.toLowerCase(),
        protected: security?.protected?.toLowerCase(),
        os: custom_properties.os_type,
        metadata: resMetaData,
      };
      if (unsavedFormInfo) {
        setForm(unsavedFormInfo.formInfo);
      } else {
        setForm((prev) => ({
          ...prev,
          ...editedData,
        }));
      }
    }
  }, [isEdit, imgId, imageDetails, imgDetailstatus]);

  //value persistence on tab change
  useEffect(() => {
    latestRef.current = savedFormInfo;
  }, [savedFormInfo]);

  useEffect(() => {
    if (unsavedFormInfo) {
      setForm(unsavedFormInfo.formInfo);
      setActiveStep(unsavedFormInfo.activeTab);
      setSteps(unsavedFormInfo.stepStatus);
      setFile(unsavedFormInfo?.fileInfo);
    }
    return () => {
      if (skipAutoSaveRef.current) {
        return;
      }
      dispatch(setUnsavedImgFormInfo(latestRef.current));
    };
  }, []);

  const initialArr = Object.values(initialValue);
  const newArr = Object.values(form);

  return (
    <>
      <ECPSnackbar
        open={!loadingStatus && !!alert.message}
        autoHideDuration={60000}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <ECPGrid size={alert.message.length > 90 ? 8 : 5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
            variant="filled"
          />
        </ECPGrid>
      </ECPSnackbar>
      <ECPBackdrop open={loadingStatus ? true : false} />
      <ECPGrid container size={12} rowSpacing={0}>
        <ECPPageHeader
          breadcrumbList={breadcrumbList}
          pageHeadingName={isEdit ? "Update Image" : "Create Image"}
          onNavigate={(path: string) => {
            if (
              newArr.length !== initialArr.length ||
              JSON.stringify(initialArr) !== JSON.stringify(newArr)
            ) {
              onCancel();
            } else {
              skipAutoSaveRef.current = true;
              setTimeout(() => {
                dispatch(resetUnsavedImgFormInfo());
              }, 1000);
              navigate(path);
            }
          }}
          actions={headerActions}
        />
        <ECPPageStepper
          steps={steps}
          activeStep={activeStep}
          // onStepClick={handleStepClick}
        />
        {/* create image block */}
        <ECPGrid size={12}>
          <ECPGrid
            container
            columns={12}
            columnSpacing={{
              laptop: "16px",
              desktop: "16px",
              monitorL: "24px",
              monitorXL: "24px",
            }}
            sx={{ paddingTop: "24px" }}
          >
            <ECPGrid
              container
              component="form"
              size={8}
              columns={8}
              offset={2}
              columnSpacing={{
                laptop: "16px",
                desktop: "16px",
                monitorL: "24px",
                monitorXL: "24px",
              }}
              className="create-image-parent-container"
            >
              {activeStep === 0 && (
                <>
                  {/* 1st row */}
                  {/* left column */}
                  <ECPGrid size={4}>
                    <ECPTypography
                      variant="h6"
                      className="section-title-helpertext"
                    >
                      {!isEdit &&
                        "Specify an image to upload to the image services"}
                    </ECPTypography>

                    <ECPTextField
                      fullWidth
                      label="Image Name"
                      required
                      size="small"
                      value={form.name}
                      onChange={handleChange("name")}
                      variant="outlined"
                    />
                  </ECPGrid>
                  {/* right column */}
                  <ECPGrid size={4} sx={{ alignContent: "flex-end" }}>
                    <ECPTextField
                      fullWidth
                      label="Image Description"
                      size="small"
                      value={form.description}
                      onChange={handleChange("description")}
                      variant="outlined"
                    />
                  </ECPGrid>

                  {/* 2nd row */}
                  {/* image  sourcse */}
                  <ECPGrid size={8}>
                    <ECPTypography variant="h6" className="section-title">
                      Image Source
                    </ECPTypography>
                  </ECPGrid>
                  {/* left column */}
                  <ECPGrid
                    size={4}
                    mb={isEdit ? 0 : "32px"}
                    sx={{ alignContent: "flex-end" }}
                  >
                    {/* in edit mode os format field */}
                    {isEdit ? (
                      <ECPBox className="select-option-wrap">
                        <ECPSelect
                          fullWidth
                          disabled={isEdit}
                          size="small"
                          label="Format"
                          placeholder="Choose a format"
                          required
                          options={imageFormatOptions || []}
                          value={form.format}
                          onSelect={handleChange("format")}
                          MenuProps={{
                            PaperProps: {
                              style: {
                                maxHeight: 240,
                              },
                            },
                          }}
                          onBlur={() => handleBlur("format")}
                          error={touched.format && !form.format}
                          helperText={
                            touched.format && !form.format
                              ? "Format is required"
                              : ""
                          }
                        />
                      </ECPBox>
                    ) : (
                      // file select
                      <ECPFileUploader
                        initialFiles={file}
                        onFilesChange={handleFileChange}
                        multiple={false}
                      />
                    )}
                  </ECPGrid>
                  {/* right column */}
                  <ECPGrid size={4} mb="32px" sx={{ alignContent: "flex-end" }}>
                    {!isEdit && (
                      <ECPBox className="select-option-wrap">
                        <ECPSelect
                          fullWidth
                          size="small"
                          label="Format"
                          placeholder="Choose a format"
                          required
                          options={imageFormatOptions || []}
                          value={form.format}
                          onSelect={handleChange("format")}
                          MenuProps={{
                            PaperProps: {
                              style: {
                                maxHeight: 240,
                              },
                            },
                          }}
                          onBlur={() => handleBlur("format")}
                          error={touched.format && !form.format}
                          helperText={
                            touched.format && !form.format
                              ? "Format is required"
                              : ""
                          }
                        />
                      </ECPBox>
                    )}
                    <ECPSelect
                      fullWidth
                      size="small"
                      label="OS Name"
                      placeholder="Choose a OS Name"
                      disabled={isEdit}
                      required
                      options={osTypeOptions || []}
                      value={form.os}
                      onSelect={handleChange("os")}
                      MenuProps={{
                        PaperProps: {
                          style: {
                            maxHeight: 240,
                          },
                        },
                      }}
                      onBlur={() => handleBlur("os")}
                      error={touched.os && !form.os}
                      helperText={
                        touched.os && !form.os ? "OS Name is required" : ""
                      }
                    />
                  </ECPGrid>

                  {/* 3rd row */}
                  {/* Image Requirements */}
                  {/* left column */}
                  <ECPGrid size={4}>
                    <ECPTypography variant="h6" className="section-title">
                      Image Requirements
                    </ECPTypography>
                    <ECPBox className="select-option-wrap">
                      <ECPSelect
                        label="Kernel"
                        options={kernalOptions || []}
                        placeholder="Choose a Kernal"
                        value={form.kernel}
                        onSelect={handleChange("kernel")}
                        fullWidth
                        size="small"
                        disabled={isEdit}
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: 240,
                            },
                          },
                        }}
                      />
                    </ECPBox>

                    <ECPTextField
                      fullWidth
                      size="small"
                      label="Architecture"
                      value={form.architecture}
                      disabled={isEdit}
                      onChange={handleChange("architecture")}
                      variant="outlined"
                    />
                  </ECPGrid>
                  {/* right column */}
                  <ECPGrid size={4} sx={{ alignContent: "flex-end" }}>
                    <ECPBox className="select-option-wrap">
                      <ECPSelect
                        label="Ramdisk"
                        placeholder="Choose a ramdisk"
                        options={ramDiskOptions || []}
                        value={form.ramdisk}
                        onSelect={handleChange("ramdisk")}
                        fullWidth
                        size="small"
                        disabled={isEdit}
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: 240,
                            },
                          },
                        }}
                      />
                    </ECPBox>

                    <ECPBox className="minimum-value-input-container">
                      <ECPTextField
                        fullWidth
                        required
                        size="small"
                        label="Minimum Disk(GB)"
                        type="number"
                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                              if (e.key === '-') {
                              e.preventDefault();
                              }
                          }}
                        value={form.minDisk}
                        onChange={handleChange("minDisk")}
                        InputProps={{ inputProps: { min: 0 } }}
                        variant="outlined"
                      />

                      <ECPTextField
                        fullWidth
                        required
                        size="small"
                        label="Minimum RAM(MB)"
                        type="number"
                        value={form.minRam}
                        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                              if (e.key === '-') {
                              e.preventDefault();
                              }
                          }}
                        onChange={handleChange("minRam")}
                        InputProps={{ inputProps: { min: 0 } }}
                        variant="outlined"
                      />
                    </ECPBox>
                  </ECPGrid>
                  {/* Image Sharing */}
                  <ECPGrid size={8} mb="32px">
                    <ECPTypography variant="h6" className="section-title">
                      Image Sharing
                    </ECPTypography>

                    <ECPBox className="image-sharing-radio-btn-container">
                      <ECPBox className="radio-btn-wrap">
                        <ECPTypography
                          variant="subtitle2"
                          className="radio-btn-labelTxt"
                        >
                          Visibility
                        </ECPTypography>
                        <ECPRadioGroup
                          row
                          value={form.visibility}
                          onChange={handleChange("visibility")}
                          options={visibilityOption || []}
                          sx={{ gap: 4 }}
                        />
                      </ECPBox>

                      <ECPBox className="radio-btn-wrap">
                        <ECPTypography
                          variant="subtitle2"
                          className="radio-btn-labelTxt"
                        >
                          Protected
                        </ECPTypography>
                        <ECPRadioGroup
                          row
                          value={form.protected}
                          onChange={handleChange("protected")}
                          options={[
                            { value: "yes", label: "Yes" },
                            { value: "no", label: "No" },
                          ]}
                          sx={{ gap: 4 }}
                        />
                      </ECPBox>
                    </ECPBox>
                  </ECPGrid>
                </>
              )}

              {activeStep === 1 && (
                <ECPGrid size={8}>
                  <CreateMetaData
                    setForm={setForm}
                    metaData={form.metadata}
                    isEdit={isEdit}
                  />
                </ECPGrid>
              )}
            </ECPGrid>

            {/* help button block */}
            <div style={{ display: "none" }}>
              <ECPGrid
                size={2}
                container
                sx={{
                  alignItems: "flex-start",
                  justifyContent: "flex-end",
                }}
              >
                <ECPButton
                  variant="outlined"
                  label="HELP"
                  size="medium"
                  iconName="HelpOutline"
                />
              </ECPGrid>
            </div>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Cancel Confirmation Dialog - Using reusable component */}
      <UnsavedChangesDialog
        open={cancelDialogOpen}
        onConfirm={onCancelConfirm}
        onCancel={onCancelDismiss}
        title="Leave This Page?"
        message="You're In The Middle Of A Process. If You Go Back Now, Your Progress Will Be Lost."
        confirmLabel="LEAVE"
        cancelLabel="STAY HERE"
      />

      {/* Validation Confirmation Dialog */}
      <ECPDialog
        open={showValidationConfirm}
        title="Mandatory Fields Missing"
        className="validation-dialog"
        body={
          <div>
            <p>The following mandatory fields are missing:</p>
            <ul style={{ paddingLeft: "20px" }}>
              {validationMessages.map((field, index) => (
                <li key={index}>{field}</li>
              ))}
            </ul>
            <p>Do you want to proceed to the next step?</p>
          </div>
        }
        sx={{
          "& .MuiDialogActions-root": {
            padding: "0 20px 20px 0",
          },
        }}
        actions={
          <>
            <ECPButton
              onClick={() => {
                setShowValidationConfirm(false);
                setValidationMessages([]);

                if (nextStepOnConfirm) {
                  // Proceed to next step using extracted function
                  proceedToNextStep();
                  setNextStepOnConfirm(false);
                }
              }}
              label="YES"
              variant="contained"
              sx={{
                width:"auto",
                // backgroundColor: "#0081A7 !important",
                // color: "#f5f5f5",
                fontWeight: "500 !important",
                fontSize: "0.937rem !important",
                padding: "0.5rem 1rem !important",
              }}
            />
            <ECPButton
              onClick={() => {
                setShowValidationConfirm(false);
                setNextStepOnConfirm(false);
                setValidationMessages([]);
              }}
              label="NO"
              variant="outlined"
              sx={{
                width:"auto",
                // backgroundColor: "white !important",
                // color: "#003560",
                // fontWeight: "500 !important",
                // fontSize: "0.937rem !important",
                // padding: "0.5rem 1rem !important",
              }}
            />
          </>
        }
      />
    </>
  );
};

export default CreateImage;