import {
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  ECPTextField,
  ECPNumberField,
  ECPCheckbox,
  ECPBox,
  ECPSelect,
  ECPTooltip,
} from "ecp-design-system";
import "./configuration-stack.scss";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useSelector,useDispatch } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import React from "react";
import { setUnsavedConfigaration } from "../../../slices/launch-stack-slice";

const ConfigurationStack = React.memo(
  (props: {
    validateStackRes: any;
    onRequiredStatusChange?: (allFilled: boolean) => void;
    onConfigurationDataChange?: (data: any) => void;
  }) => {
    const {
      validateStackRes,
      onRequiredStatusChange,
      onConfigurationDataChange,
    } = props;

    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;
    const storeData = useSelector((state: RootState) => state);
    const unsavedConfigaration = useSelector(
        (state: RootState) => state?.LaunchStackReducer?.unsavedConfigaration
      );
    const username = storeData?.loginReducer?.items?.username;
    const [mainTab, setMainTab] = useState(0);

    //  MEMOIZE THE TABS ARRAY TO PREVENT RECREATION
    const mainTabs = useMemo(() => {
      return (validateStackRes?.data?.parameters.length > 0)
        ? ["DETAILS*", "PARAMETER*"]
        : ["DETAILS*"];
    }, [validateStackRes?.data?.parameters]);

    // ADD THESE NEW STATE VARIABLES
    const [parameterValues, setParameterValues] = useState<{
      [key: string]: any;
    }>({});
    const [detailsValues, setDetailsValues] = useState({
      stackName: "",
      creationTimeout: 60,
      rollbackOnFailure: false,
      userPassword: "",
    });

    // Track required fields validation
    const [requiredFieldsStatus, setRequiredFieldsStatus] = useState({
      allRequiredFilled: false,
      missingFields: [] as string[],
      totalRequired: 0,
      filledRequired: 0,
    });
    console.log("requiredFieldsStatus :", requiredFieldsStatus);

    const Lowercase = (val: any) => {
      const value = val.toLowerCase();
      return value;
    };

    //tab switch data persistance states
      const stackConfigurationFormData=useMemo(()=>{
        return ({parameterValues,detailsValues:{...detailsValues,userPassword:""}})
      },[detailsValues,parameterValues]);
    
        const latestRef = useRef({});
        const skipAutoSaveRef = useRef(false);

    // Track required fields validation - memoized to prevent unnecessary recalculations
    useEffect(() => {
      if (validateStackRes?.data?.parameters) {
        const initialValues: { [key: string]: any } = {};

        validateStackRes.data.parameters
          .filter((param: any) => !param.hidden)
          .forEach((param: any) => {
            if (Lowercase(param.type) === "boolean") {
              // Priority: value -> default -> false
              initialValues[param.name] =
                param.value !== undefined && param.value !== null
                  ? param.value
                  : param.default !== undefined && param.default !== null
                    ? param.default
                    : false;
            } else if (Lowercase(param.type) === "number") {
              // Priority: value -> default -> empty string
              initialValues[param.name] =
                param.value !== undefined && param.value !== null
                  ? param.value
                  : param.default !== undefined && param.default !== null
                    ? param.default
                    : "";
            } else {
              // Priority: value -> default -> empty string
              initialValues[param.name] =
                param.value !== undefined && param.value !== null
                  ? param.value
                  : param.default !== undefined && param.default !== null
                    ? param.default
                    : "";
            }
          });

        setParameterValues(initialValues);
      } else {
        // Reset both parameter and details values when validateStackRes is cleared
        setParameterValues({});
        setDetailsValues({
          stackName: "",
          creationTimeout: 60,
          rollbackOnFailure: false,
          userPassword: "",
        });
      }
    }, [validateStackRes]);

    // Track required fields validation - memoized to prevent unnecessary recalculations
    const requiredFieldsValidation = useMemo(() => {
      const missingFields: string[] = [];
      let filledCount = 0;

      // Always check details form required fields first
      const detailsRequired = {
        "Stack Name": detailsValues.stackName.trim() !== "",
        "Creation Timeout": detailsValues.creationTimeout > 0,
        "Rollback On Failure":
          detailsValues.rollbackOnFailure !== null &&
          detailsValues.rollbackOnFailure !== undefined,
        Password: detailsValues.userPassword.trim() !== "",
      };

      Object.entries(detailsRequired).forEach(([fieldName, isFilled]) => {
        if (isFilled) {
          filledCount++;
        } else {
          missingFields.push(fieldName);
        }
      });

      // Check parameters only if they exist
      let requiredParams: any[] = [];
      if (validateStackRes?.data?.parameters) {
        requiredParams = validateStackRes.data.parameters.filter(
          (param: any) => !param.hidden && param.required
        );

        // Check each required parameter
        requiredParams.forEach((param: any) => {
          const currentValue = parameterValues[param.name];
          let isFilled = false;

          if (Lowercase(param.type) === "string") {
            // Check if user has entered a value, or if API provided a value/default
            const effectiveValue =
              currentValue !== undefined && currentValue !== ""
                ? currentValue
                : param.value !== undefined && param.value !== null
                  ? param.value
                  : param.default;
            isFilled =
              effectiveValue && effectiveValue.toString().trim() !== "";
          } else if (Lowercase(param.type) === "number") {
            // Check if user has entered a value, or if API provided a value/default
            const effectiveValue =
              currentValue !== undefined && currentValue !== ""
                ? currentValue
                : param.value !== undefined && param.value !== null
                  ? param.value
                  : param.default;
            isFilled =
              effectiveValue !== "" &&
              effectiveValue !== null &&
              effectiveValue !== undefined;
          } else if (Lowercase(param.type) === "boolean") {
            isFilled = true; // Boolean fields are always considered filled
          }

          if (isFilled) {
            filledCount++;
          } else {
            missingFields.push(param.label || param.name);
          }
        });
      }

      const totalRequired =
        Object.keys(detailsRequired).length + requiredParams.length;
      const allRequiredFilled = missingFields.length === 0;

      return {
        allRequiredFilled,
        missingFields,
        totalRequired,
        filledRequired: filledCount,
      };
    }, [parameterValues, detailsValues, validateStackRes]);

    // Update state and notify parent when validation changes
    useEffect(() => {
      setRequiredFieldsStatus(requiredFieldsValidation);

      if (onRequiredStatusChange) {
        onRequiredStatusChange(requiredFieldsValidation.allRequiredFilled);
      }
    }, [requiredFieldsValidation, onRequiredStatusChange]);

    // Send configuration data to parent whenever it changes
    useEffect(() => {
      if (onConfigurationDataChange) {
        const configData = {
          stack_name: detailsValues.stackName,
          creation_timeout: detailsValues.creationTimeout,
          rollback_on_failure: detailsValues.rollbackOnFailure,
          user_password: detailsValues.userPassword,
          parameters: parameterValues,
        };
        onConfigurationDataChange(configData);
      }
    }, [detailsValues, parameterValues, onConfigurationDataChange]);

    // ADD THESE HANDLER FUNCTIONS
    const handleParameterChange = useCallback(
      (paramName: string, value: any) => {
        setParameterValues((prev) => ({
          ...prev,
          [paramName]: value,
        }));
      },
      []
    );

    const handleDetailsChange = useCallback((field: string, value: any) => {
      setDetailsValues((prev) => ({
        ...prev,
        [field]: value,
      }));
    }, []);

    const handleMainChange = (
      _event: React.SyntheticEvent,
      newValue: number
    ) => {
      setMainTab(newValue);
    };

    const TabPanel = useCallback(
      (props: { children?: React.ReactNode; index: number; value: number }) => {
        const { children, value, index, ...other } = props;
        return (
          <div
            style={{ height: "100%" }}
            role="tabpanel"
            hidden={value !== index}
            id={`tabpanel-${index}`}
            aria-labelledby={`tab-${index}`}
            {...other}
          >
            {value === index && (
              <ECPBox sx={{ height: "100%", overflowY: "auto" }}>
                {children}
              </ECPBox>
            )}
          </div>
        );
      },
      []
    );

    const primaryTabProps = (index: number) => {
      return {
        id: `tab-${index}`,
        "aria-controls": `tabpanel-${index}`,
      };
    };


    //form data persistent
    useEffect(() => {
    const payload = {
      ...stackConfigurationFormData,
      mainTab
    };
    latestRef.current = payload;

  }, [stackConfigurationFormData,mainTab]);

  useEffect(() => {
      if (unsavedConfigaration) {
           setDetailsValues(unsavedConfigaration?.detailsValues);
          setParameterValues(unsavedConfigaration?.parameterValues);
          setMainTab(unsavedConfigaration?.mainTab);    
      }
    return () => {
          if (skipAutoSaveRef.current) {
            return;
          }
          dispatch(setUnsavedConfigaration(latestRef.current));
        };
    },[])

    return (
      <>
        <ECPGrid container sx={{ width: "100%" }}>
          <ECPGrid size={2} className="configuration-stack-left-menu">
            <ECPDynamicTabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical"
              sx={{ height: "100%" }}
            >
              {mainTabs.map((label, index) => (
                <ECPDynamicTab
                  key={index}
                  label={label}
                  {...primaryTabProps(index)}
                  sx={{
                    justifyContent: "flex-start",
                    alignItems: "stretch",
                    marginBottom: "4px",
                    borderRadius: "4px 0 0 4px",
                    textTransform: "none",
                    textAlign: "left",
                  }}
                />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>
          <ECPGrid
            size={10}
            sx={{ height: "calc(100vh - 310px)", marginTop: "4px" }}
          >
            <TabPanel value={mainTab} key={0} index={0}>
              <ECPGrid
                size={7}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                  marginTop: "1rem",
                }}
              >
                <ECPTextField
                  variant="outlined"
                  label="Stack Name"
                  required
                  value={detailsValues.stackName}
                  className="stacktemplateform-namefield"
                  ishelpertext={true}
                  onChange={(event: any) => {
                    handleDetailsChange("stackName", event.target.value);
                  }}
                />
                <ECPNumberField
                  id="count"
                  label="Creation Timeout (minutes)*"
                  value={detailsValues.creationTimeout}
                  min={1}
                  max={100}
                  className="StackAccordion-numberfield"
                  onChange={(event: any) => {
                    const value =
                      typeof event === "object" && event?.target
                        ? event.target.value
                        : event;
                    handleDetailsChange(
                      "creationTimeout",
                      Number(value) || detailsValues.creationTimeout
                    );
                  }}
                />
                <ECPCheckbox
                  label="Rollback On Failure"
                  size="small"
                  sx={{
                    "& .MuiTypography-root": {
                      fontWeight: "500 !important",
                    },
                  }}
                  //className="StackAccordion-checkbox"
                  checked={detailsValues.rollbackOnFailure}
                  className="StackAccordion-checkbox"
                  onChange={(event: any) => {
                    handleDetailsChange(
                      "rollbackOnFailure",
                      event.target.checked
                    );
                  }}
                />
                <ECPTextField
                  className="StackAccordion-userpassword"
                  variant="outlined"
                  type="password"
                  value={detailsValues.userPassword}
                  label={`Password for User ${username} *`} //this shoud come from login reducer
                  ishelpertext={false}
                  onChange={(event: any) => {
                    handleDetailsChange("userPassword", event.target.value);
                  }}
                />
              </ECPGrid>
              <ECPGrid size={3}></ECPGrid>
            </TabPanel>
            <TabPanel value={mainTab} key={1} index={1}>
              <ECPGrid container size={12} spacing={2} sx={{ marginTop: 3 }}>
                {validateStackRes !== undefined &&
                  validateStackRes?.data?.parameters
                    ?.filter((param: any) => !param.hidden) // Filter out hidden fields
                    ?.map((param: any) => {
                      const isRequired = param.required;
                      const label = isRequired
                        ? `${param.label}`
                        : param.label;
                      const haschoices =
                        param.choices && param.choices.length > 0;
                      const currentValue = parameterValues[param.name];

                      return (
                        <ECPGrid key={param.name} size={4}>
                          {/* String type with constraints (dropdown) */}
                          {Lowercase(param.type) === "string" && haschoices ? (
                            <ECPSelect
                              label={label}
                              value={currentValue || ""}
                              required={isRequired}
                              className="stackselect"
                              options={param.choices.map((option: string) => ({
                                value: option,
                                label: option,
                              }))}
                              onChange={(event: any) => {
                                handleParameterChange(
                                  param.name,
                                  event.target.value
                                );
                              }}
                            />
                          ) : /* Regular string type (text field) */
                            Lowercase(param.type) === "string" ? (
                              <ECPTooltip title={param.description} arrow={true}>
                                <ECPTextField
                                  key={param.name}
                                  variant="outlined"
                                  label={label}
                                  value={currentValue || ""}
                                  placeholder={param.value || ""}
                                  required={isRequired}
                                  className="stacktext"
                                  ishelpertext={false}
                                  sx={{
                                    margin: "0 !important",
                                    width: "100% !important",
                                    "& .MuiTextField-root": {
                                      width: "100% !important",
                                    },
                                  }}
                                  onChange={(event: any) => {
                                    handleParameterChange(
                                      param.name,
                                      event.target.value
                                    );
                                  }}
                                />
                              </ECPTooltip>
                            ) : /* Number type */
                              Lowercase(param.type) === "number" ? (
                                <ECPTooltip title={param.description} arrow={true}>
                                  <ECPTextField
                                    variant="outlined"
                                    label={label}
                                    value={currentValue || ""}
                                    required={isRequired}
                                    type="number"
                                    className="stacknumber"
                                    ishelpertext={false}
                                    sx={{
                                      margin: "0 !important",
                                      width: "100% !important",
                                      "& .MuiTextField-root": {
                                        width: "100% !important",
                                      },
                                    }}
                                    onChange={(event: any) => {
                                      const numValue =
                                        event.target.value === ""
                                          ? ""
                                          : Number(event.target.value);
                                      handleParameterChange(param.name, numValue);
                                    }}
                                  />
                                </ECPTooltip>
                              ) : /* Boolean type (checkbox) */
                                Lowercase(param.type) === "boolean" ? (
                                  <ECPCheckbox
                                    label={label}
                                    checked={Boolean(currentValue)}
                                    required={isRequired}
                                    className="stackcheckbox"
                                    onChange={(event: any) => {
                                      handleParameterChange(
                                        param.name,
                                        event.target.checked
                                      );
                                    }}
                                  />
                                ) : (
                                  /* Unsupported type fallback */
                                  <ECPBox
                                    sx={{
                                      p: 2,
                                      border: "1px dashed #ccc",
                                      borderRadius: 1,
                                    }}
                                  >
                                    <span>
                                      Unsupported field type: {Lowercase(param.type)}
                                    </span>
                                    <br />
                                    <small>Field: {param.name}</small>
                                  </ECPBox>
                                )}
                        </ECPGrid>
                      );
                    })}
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </>
    );
  }
);

export default ConfigurationStack;
