import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ECPBackdrop,
  ECPGrid,
  ECPPageStepper,
  ECPSelect,
  ECPTextField,
  ECPPageHeader,
  ECPAlert,
  ECPSnackbar,
  ECPFileUploader,
  UnsavedChangesDialog,
} from "ecp-design-system";
import type { FileWithStatus } from "ecp-design-system";
import {
  postValidateStack,
  resetValidateStack,
} from "../../../slices/stack-suspend-slice";
import { StackPreview, resetStackPreview } from "../../../slices/preview-stack-slice";
import {
  LaunchStack,
  resetLaunchStack,
  resetUnsavedConfigaration,
  resetUnsavedStackFormInfo,
  setUnsavedStackFormInfo,
} from "../../../slices/launch-stack-slice";
import { store } from "ecp-store/store";
import { registerTab, setUnsavedChanges } from "ecp-store/unsaved-changes-slice";
import ConfigurationStack from "../configuration-stack/configuration-stack";

import "./create-stack.scss";

const CreateStackComponent = () => {
  type RootState = ReturnType<typeof store.getState>;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  //const [activeStep] = useState(0);
  const [steps, setSteps] = useState<
    Array<{ label: string; isError: boolean; completed: boolean }>
  >([
    { label: "Stack Setup", isError: false, completed: false },
    { label: "Configure", isError: false, completed: false },
  ]);

  const [stepOneValid, setStepOneValid] = useState<boolean>(false);
  const [stepTwoValid, setStepTwoValid] = useState<boolean>(false);

  const [activeStep, setActiveStep] = useState<number>(0);

  const [leftSelectValue, setLeftSelectValue] = useState<string>("file");
  const [rightSelectValue, setRightSelectValue] = useState<string>("file"); // Default to unselected

  // New state for file uploaders
  const [templateFiles, setTemplateFiles] = useState<FileWithStatus[]>([]);
  const [environmentFiles, setEnvironmentFiles] = useState<FileWithStatus[]>([]);

  // State for direct input fields
  const [templateData, setTemplateData] = useState<string>("");
  const [environmentData, setEnvironmentData] = useState<string>("");
  const [templateUrl, setTemplateUrl] = useState<string>("");

  // Get current tab ID from tab manager
  const activeTabId = useSelector(
    (state: RootState) => state.tabManagerReducer?.activeTabId
  );

  const handleStepClick = (index: number) => setActiveStep(index);

  const [validateStackRes, setValidateStackRes] = useState();

  // State to store form data from ConfigurationStack
  const [configurationData, setConfigurationData] = useState<any>(null);

  const [cancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);

  //tab switch data persistance states
  const stackFormData=useMemo(()=>{
    return ({leftSelectValue,rightSelectValue,templateFiles,environmentFiles,templateData,environmentData,templateUrl})
  },[leftSelectValue,rightSelectValue,templateFiles,environmentFiles,templateData,environmentData,templateUrl]);

    const latestRef = useRef({});
    const skipAutoSaveRef = useRef(false);
// Add this helper function inside your CreateStackComponent
const resetFormToInitialState = () => {
    // Reset select values
    setLeftSelectValue("file");
    setRightSelectValue("file");
    
    // Reset file uploaders
    setTemplateFiles([]);
    setEnvironmentFiles([]);
    
    // Reset input fields
    setTemplateData("");
    setEnvironmentData("");
    setTemplateUrl("");
    
    // Reset validation state
    setValidateStackRes(undefined);
    
    // Reset configuration data
    setConfigurationData(null);
    
    // Reset step state
    setActiveStep(0);
    setStepOneValid(false);
    setStepTwoValid(false);
    setSteps([
        { label: "Stack Setup", isError: false, completed: false },
        { label: "Configure", isError: false, completed: false },
    ]);
    
    // Reset alerts
    setAlert(false);
    setAlertMessage("");
    setAlertSeverity("info");
};
  // Register this tab for unsaved changes tracking
 useEffect(() => {
    if (activeTabId) {
        dispatch(registerTab({
            tabId: activeTabId,
            url: location.pathname,
            tabName: 'Create Stack',
            cleanupAction: () => {
                console.log('Cleaning up create stack form');
                resetFormToInitialState()
                dispatch(resetUnsavedStackFormInfo());
                dispatch(resetUnsavedConfigaration());
            }
        }));
    }

    return () => {
        // DO NOT UNREGISTER HERE
        console.log('CreateStack component unmounting, keeping tab data for:', activeTabId);
    };
}, [activeTabId, dispatch, location.pathname]);
  // Function to check if form has unsaved changes
  const hasUnsavedChanges = useMemo(() => {
    const hasTemplateChanges = 
      leftSelectValue !== "file" ||
      templateFiles.length > 0 ||
      templateData !== "" ||
      templateUrl !== "";
    
    const hasEnvironmentChanges = 
      rightSelectValue !== "file" ||
      environmentFiles.length > 0 ||
      environmentData !== "";
    
    const hasConfigurationChanges = configurationData !== null && 
      (configurationData?.stack_name !== "" || 
       Object.keys(configurationData?.parameters || {}).length > 0);

    return hasTemplateChanges || hasEnvironmentChanges || hasConfigurationChanges;
  }, [
    leftSelectValue, 
    rightSelectValue, 
    templateFiles, 
    environmentFiles, 
    templateData, 
    environmentData, 
    templateUrl,
    configurationData
  ]);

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

  const LaunchStackStatus = useSelector(
    (state: RootState) => state?.LaunchStackReducer?.status || "idle"
  );

  const LaunchStackError = useSelector(
    (state: RootState) =>
      state?.LaunchStackReducer?.error?.error?.details || null
  );

  const validateStackStatus = useSelector(
    (state: RootState) => state?.suspendStackReducer?.status.validateStack
  );

  const ValidateStackError = useSelector(
    (state: RootState) =>
      state?.suspendStackReducer?.error?.error?.details || null
  );

  const PreviewStackStatus = useSelector(
    (state: RootState) => state?.PreviewStackReducer?.status || "idle"
  );

  const PreviewStackError = useSelector(
    (state: RootState) =>
      state?.PreviewStackReducer?.error?.error?.details || null
  );

  const unsavedFormInfo = useSelector(
    (state: RootState) => state?.LaunchStackReducer?.unsavedFormInfo
  );

  const [alert, setAlert] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "success" | "error" | "warning" | "info"
  >("info");

  const onCancelConfirm = () => {
    setCancelDialogOpen(false);
    dispatch(resetValidateStack());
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
    resetFormToInitialState()
    setTimeout(() => {
      dispatch(resetUnsavedStackFormInfo());
      dispatch(resetUnsavedConfigaration());
    }, 1000);
    navigate("/orchestration/stack");
  };
  const onCancelDismiss = () => setCancelDialogOpen(false);

  // Callback to receive
  const handleRequiredStatusChange = useCallback((allFilled: boolean) => {
    setStepTwoValid(allFilled);
  }, []);

  // Callback to receive form data from ConfigurationStack
  const handleConfigurationDataChange = useCallback((data: any) => {
    setConfigurationData(data);
  }, []);

  const loadingStatus = validateStackStatus === "loading";

  const onCancel = () => {
    setCancelDialogOpen(true);
  };

  // Separate useEffect for updating steps to avoid infinite re-renders
  useEffect(() => {
    setSteps([
      { label: "Stack Setup", isError: false, completed: stepOneValid },
      {
        label: "Configuration",
        isError: activeStep === 1 && !stepTwoValid, // Only show error when on step 2 and validation fails
        completed: stepTwoValid,
      },
    ]);
  }, [stepOneValid, stepTwoValid, activeStep]);

  async function nextValidateStack() {
    try {
      const formData = new FormData();

      // Get the actual files from the file uploader state
      const templateFile = templateFiles.find(f => f.status === 'complete')?.file;
      const environmentFile = environmentFiles.find(f => f.status === 'complete')?.file;

      // Handle Template Source
      formData.append("template_source", leftSelectValue);
      if (leftSelectValue === "file" && templateFile) {
        formData.append("template_file", templateFile);
        formData.append("template_data", "");
        formData.append("template_url", "");
      } else if (leftSelectValue === "direct_input") {
        formData.append("template_file", "");
        formData.append("template_data", templateData);
        formData.append("template_url", "");
      } else if (leftSelectValue === "url") {
        formData.append("template_file", "");
        formData.append("template_data", "");
        formData.append("template_url", templateUrl);
      } else {
        formData.append("template_file", "");
        formData.append("template_data", "");
        formData.append("template_url", "");
      }

      // Handle Environment Source
      if (rightSelectValue === "file" && environmentFile) {
        formData.append("environment_source", "file");
        formData.append("environment_file", environmentFile);
        formData.append("environment_data", "");
      } else if (
        rightSelectValue === "direct_input" &&
        environmentData.trim()
      ) {
        formData.append("environment_source", "direct_input");
        formData.append("environment_file", "");
        formData.append("environment_data", environmentData);
      } else {
        // If file selected but no file uploaded, or no valid data
        formData.append("environment_source", "");
        formData.append("environment_file", "");
        formData.append("environment_data", "");
      }

      const res = await dispatch(postValidateStack(formData)).unwrap();
      setValidateStackRes(res);
    } catch (e) { }
  }

  const onNext = async () => {
    // Call validate stack API
    nextValidateStack();
  };

  // Handle Validate Stack status changes
  useEffect(() => {
    if (validateStackStatus === "succeeded") {
      setStepOneValid(true);
      setSteps([
        {
          label: "Stack Setup",
          isError: false,
          completed: true,
        },
        {
          label: "Configuration",
          isError: false,
          completed: stepTwoValid,
        },
      ]);
      setActiveStep(1);
    } else if (validateStackStatus === "failed") {

      setStepOneValid(false);
      setSteps([
        {
          label: "Stack Setup",
          isError: true,
          completed: false,
        },
        {
          label: "Configuration",
          isError: false,
          completed: false,
        },
      ]);
      setAlertSeverity("error");
      setAlert(true);
      setAlertMessage(ValidateStackError ?? `Failed to Validate Stack:`);
      setTimeout(() => {
        setAlert(false);
        dispatch(resetValidateStack());
      }, 60000);
    }
  }, [validateStackStatus, navigate]);

  const onBack = useCallback(() => {
    dispatch(resetValidateStack());
    setTimeout(() => {
      dispatch(resetUnsavedConfigaration());
    }, 800);


    // Clear all configuration data when going back
    setConfigurationData(null);
    setStepTwoValid(false);


    setSteps([
      {
        label: "Stack Setup",
        isError: !stepOneValid,
        completed: stepOneValid,
      },
      {
        label: "Configuration",
        isError: !stepTwoValid,
        completed: stepTwoValid,
      },
    ]);
    setActiveStep((s) => Math.max(0, s - 1));
  },[stepOneValid,stepTwoValid])

  const onPreview = () => {
    // Get the actual files from the file uploader state
    const templateFile = templateFiles.find(f => f.status === 'complete')?.file;
    const environmentFile = environmentFiles.find(f => f.status === 'complete')?.file;
    
    const params = {
      // Step 1 data - Template Source
      template_source: leftSelectValue,
      template_file: leftSelectValue === "file" ? templateFile : null,
      template_data: leftSelectValue === "direct_input" ? templateData : "",
      template_url: leftSelectValue === "url" ? templateUrl : "",

      // Step 1 data - Environment Source
      environment_source: rightSelectValue,
      environment_file: rightSelectValue === "file" ? environmentFile : null,
      environment_data:
        rightSelectValue === "direct_input" ? environmentData : "",

      // Step 2 data - details and parameters from ConfigurationStack
      stack_name: configurationData?.stack_name || "",
      timeout_mins: configurationData?.creation_timeout || 60,
      rollback_on_failure: configurationData?.rollback_on_failure || false,
      user_password: configurationData?.user_password || "",
      parameters: configurationData?.parameters || {},

      // Additional context
      validateStackResponse: validateStackRes,
    };

    PreviewStackApi(params)
  };

  async function PreviewStackApi(params: any) {
     await dispatch(StackPreview(params)).unwrap();
    dispatch(resetValidateStack());
    navigate("/orchestration/previewstack");

  }

  useEffect(() => {
    if (PreviewStackStatus === "failed") {
      setAlertSeverity("error");
      setAlert(true);
      setAlertMessage(PreviewStackError ?? `Failed to Preview Stack:`);
      setTimeout(() => {
        setAlert(false);
        dispatch(resetStackPreview());
      }, 60000);
    }
  }, [PreviewStackStatus, navigate]);

  const onLaunch = () => {
    // Get the actual files from the file uploader state
    const templateFile = templateFiles.find(f => f.status === 'complete')?.file;
    const environmentFile = environmentFiles.find(f => f.status === 'complete')?.file;
    
    const params = {
      // Step 1 data - Template Source
      template_source: leftSelectValue,
      template_file: leftSelectValue === "file" ? templateFile : null,
      template_data: leftSelectValue === "direct_input" ? templateData : "",
      template_url: leftSelectValue === "url" ? templateUrl : "",

      // Step 1 data - Environment Source
      environment_source: rightSelectValue,
      environment_file: rightSelectValue === "file" ? environmentFile : null,
      environment_data:
        rightSelectValue === "direct_input" ? environmentData : "",

      // Step 2 data - details and parameters from ConfigurationStack
      stack_name: configurationData?.stack_name || "",
      timeout_mins: configurationData?.creation_timeout || 60,
      rollback_on_failure: configurationData?.rollback_on_failure || false,
      user_password: configurationData?.user_password || "",
      parameters: configurationData?.parameters || {},

      // Additional context
      validateStackResponse: validateStackRes,
    };

    LaunchStackApi(params);
  };

  async function LaunchStackApi(params: any) {
    const res = await dispatch(LaunchStack(params)).unwrap();
    
    // Clear unsaved changes status after successful launch
    if (activeTabId) {
      dispatch(
        setUnsavedChanges({
          tabId: activeTabId,
          hasUnsavedChanges: false,
        })
      );
    }
    
    dispatch(resetValidateStack());
    skipAutoSaveRef.current = true;
    setTimeout(() => {
      dispatch(resetUnsavedStackFormInfo());
      dispatch(resetUnsavedConfigaration());
    }, 1000);
    navigate("/orchestration/stack", {
      state: { sucessMsg: res?.status?.message },
    });

  }

  // Handle Launch Stack status changes
  useEffect(() => {
    if (LaunchStackStatus === "failed") {
      setAlertSeverity("error");
      setAlert(true);
      setAlertMessage(LaunchStackError ?? `Failed to Launch Stack:`);
      setTimeout(() => {
        setAlert(false);
        dispatch(resetLaunchStack());
      }, 60000);
    }
  }, [LaunchStackStatus, navigate]);



  const headerActions = useMemo(() => {
    return [
    activeStep === 1
      ? {
        id: "previous",
        label: "Previous",
        iconName: "ArrowBackIos",
        iconPosition: "before" as const,
        onClick: onBack,
        variant: "outlined",
        width:'auto',
      }
      : {
        id: "next",
        label: "Next",
        iconName: "ArrowForwardIos",
        iconPosition: "after" as const,
        onClick: onNext,
        variant: "outlined",
        width:'auto',
        disabled: (() => {
          // Template validation (required)
          const isTemplateFileMode = leftSelectValue === "file";
          const hasCompletedTemplateFile = templateFiles.some(f => f.status === 'complete');
          const isTemplateDirectInput = leftSelectValue === "direct_input" && templateData.trim();
          const isTemplateUrl = leftSelectValue === "url" && templateUrl.trim();
          
          const isTemplateValid = isTemplateFileMode ? hasCompletedTemplateFile : (isTemplateDirectInput || isTemplateUrl);
          
          // Environment validation (optional, but if files exist they must be valid)
          const isEnvFileMode = rightSelectValue === "file";
          const hasEnvFiles = environmentFiles.length > 0;
          const hasCompletedEnvFile = environmentFiles.some(f => f.status === 'complete');
          const hasErrorEnvFile = environmentFiles.some(f => f.status === 'error');
          
          // If environment files are uploaded, they must all be valid (no errors)
          const isEnvValid = isEnvFileMode && hasEnvFiles ? (hasCompletedEnvFile && !hasErrorEnvFile) : true;
          
          const isEnabled = isTemplateValid && isEnvValid;
          
          return !isEnabled;

        })(),
      },
    { id: "cancel", label: "Cancel", onClick: onCancel, variant: "outlined" ,width:'auto',},
    {
      id: "previewStack",
      label: "Preview Stack",
      onClick: onPreview,
      variant: "contained",
      disabled: !(stepOneValid && stepTwoValid),
      width:'auto',
    },
    {
      id: "launchStack",
      label: "launch Stack",
      onClick: onLaunch,
      variant: "contained",
      disabled: !(stepOneValid && stepTwoValid),
      width:'auto',
      
    },
  ].filter(Boolean) as any;
  }, [
    activeStep,
    leftSelectValue,
    templateFiles,
    templateData,
    templateUrl,
    stepOneValid,
    stepTwoValid,
    onBack,
    onNext,
    onCancel,
    onPreview,
    onLaunch
  ]);

  //selector state from store
  const breadcrumbList = useSelector(
    (state: RootState) =>
      state.breadcrumbList ?? [
        { name: "Orchestration", path: "orchestration" },
        { name: "Stack", path: "stack" },
        { name: "Create Stacks", path: "create-stack" },
      ]
  );

//value persistence on tab change
  useEffect(() => {
    const payload = {
      ...stackFormData,
      activeStep,
      steps,
      stepOneValid,
      stepTwoValid,
      validateStackRes
    };
    latestRef.current = payload;

  }, [stackFormData, activeStep, steps,stepOneValid,stepTwoValid,validateStackRes]);

  useEffect(() => {
    if (unsavedFormInfo) {
      setLeftSelectValue(unsavedFormInfo?.leftSelectValue);
      setRightSelectValue(unsavedFormInfo?.rightSelectValue);
      setTemplateFiles(unsavedFormInfo?.templateFiles || []);
      setEnvironmentFiles(unsavedFormInfo?.environmentFiles || []);
      setTemplateData(unsavedFormInfo?.templateData || "");
      setEnvironmentData(unsavedFormInfo?.environmentData || "");
      setTemplateUrl(unsavedFormInfo?.templateUrl || "");

      setActiveStep(unsavedFormInfo?.activeStep || 0);
      setSteps(unsavedFormInfo?.steps || steps);
      setStepOneValid(unsavedFormInfo?.stepOneValid || false);
      setStepTwoValid(unsavedFormInfo?.stepTwoValid || false);
      setValidateStackRes(unsavedFormInfo?.validateStackRes);
    }
    return () => {
      if (skipAutoSaveRef.current) {
        return;
      }
      dispatch(setUnsavedStackFormInfo(latestRef.current));
    };
  }, []);

  return (
    <>
      {/* <ECPBackdrop open={loadingStatus ? true : false} /> */}

      <ECPBackdrop
        open={
          loadingStatus ||
            LaunchStackStatus === "loading"
            ? true
            : false
        }
        statusText={
          loadingStatus
            ? "Loading"
            : LaunchStackStatus === "loading"
              ? "Launch..."
              : "Loading"
        }
      />
      <ECPGrid container size={12} rowSpacing={0}>
        <ECPPageHeader
          breadcrumbList={breadcrumbList}
          pageHeadingName={"Create Stacks"}
          onNavigate={(path: string) => {
            const isValueChanged= leftSelectValue !== "file" || rightSelectValue !=="file" ||templateFiles.length >0 || !!templateData|| !!templateUrl || !!environmentData || configurationData !== null;
            if(isValueChanged){
              onCancel();
            }else{
              skipAutoSaveRef.current = true;
                setTimeout(() => {
                dispatch(resetUnsavedStackFormInfo());
                dispatch(resetUnsavedConfigaration());
              }, 1000);
              navigate(path)
            }
          }}
          actions={headerActions}
        />
        {alert && (
          <ECPGrid size={12} sx={{ marginBottom: "1%" }}>
            <ECPSnackbar
              open={true}
              autoHideDuration={60000}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            // onClose={handleClose}
            >
              <ECPAlert
                severity={alertSeverity}
                message={alertMessage}
                showCloseButton={false}
              />
            </ECPSnackbar>
          </ECPGrid>
        )}
        <ECPPageStepper
          steps={steps}
          activeStep={activeStep}
          onStepClick={handleStepClick}
        />

        {activeStep === 0 ? (
          <ECPGrid size={12} sx={{ marginTop: "2%", marginBottom: "2%" }}>
            <ECPGrid container size={12} columns={12}>
              <ECPGrid container size={3} columns={3}></ECPGrid>
              <ECPGrid container size={6} columns={6} sx={{ gap: "2rem" }}>
                <ECPSelect
                  value={leftSelectValue}
                  className="stackTempForm-select"
                  label="Template Source**"
                  onChange={(event: any) => {
                    const newValue = event.target.value as string;
                    setLeftSelectValue(newValue);
                    // Clear form data when switching source types
                    setTemplateFiles([]);
                    setTemplateData("");
                    setTemplateUrl("");
                  }}
                  options={[
                    { label: "File ", value: "file" },
                    { label: "Direct Input", value: "direct_input" },
                    { label: "URL ", value: "url" },
                  ]}
                />

                {/* Conditional rendering based on Template source value */}
                {leftSelectValue === "file" ? (
                  <ECPFileUploader
                    initialFiles={templateFiles} // 
                    onFilesChange={(files: FileWithStatus[]) => {   
                      setTemplateFiles(files);                       
                    }}
                    multiple={false}
                    className="template-file-uploader"
                  />
                ) : leftSelectValue === "direct_input" ? (
                  <>
                    <ECPTextField
                      className="eCPTextfield-template-data"
                      variant="outlined"
                      label="Template Data"
                      multiline
                      ishelpertext={false}
                      placeholder="Enter your text here..."
                      value={templateData}
                      onChange={(event: any) =>
                        setTemplateData(event.target.value)
                      }
                      rows={8}
                      fullWidth
                      size="small"
                    />
                  </>
                ) : (
                  <ECPTextField
                    type="text"
                    className="StackAccordion-passwordfield"
                    variant="outlined"
                    label="Template URL"
                    ishelpertext={false}
                    value={templateUrl}
                    onChange={(event: any) =>
                      setTemplateUrl(event.target.value)
                    }
                    placeholder="Enter template URL..."
                  />
                )}
                <ECPSelect
                  className="stackEnvironmentForm-select"
                  // sx={{ marginBottom: "3%" }}
                  value={rightSelectValue}
                  label="Environment Source"
                  onChange={(event: any) => {
                    const newValue = event.target.value as string;
                    setRightSelectValue(newValue);
                    // Clear form data when switching environment source types
                    setEnvironmentFiles([]);
                    setEnvironmentData("");
                  }}
                  options={[
                    { label: "File", value: "file" },
                    { label: "Direct Input", value: "direct_input" },
                  ]}
                />

                {/* Conditional rendering based on right select value */}

                {rightSelectValue === "file" || rightSelectValue === "" ? (
                  <ECPFileUploader
                    initialFiles={environmentFiles} // 
                    onFilesChange={(files: FileWithStatus[]) => {
                      setEnvironmentFiles(files);
                    }}
                    multiple={false}
                    className="environment-file-uploader"
                  />
                ) : (
                  <ECPTextField
                    className="eCPTextfield-template-data"
                    variant="outlined"
                    label="Environment Data"
                    multiline
                    rows={8}
                    ishelpertext={false}
                    placeholder="Enter your text here..."
                    value={environmentData}
                    onChange={(event: any) =>
                      setEnvironmentData(event.target.value)
                    }
                  />
                )}
                {/* </ECPBox> */}
              </ECPGrid>
              <ECPGrid container size={3} columns={3}></ECPGrid>
            </ECPGrid>
          </ECPGrid>
        ) : (
          <>
            <ConfigurationStack
              validateStackRes={validateStackRes}
              onRequiredStatusChange={handleRequiredStatusChange}
              onConfigurationDataChange={handleConfigurationDataChange}
            />
          </>
        )}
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
    </>
  );
};

export default CreateStackComponent;