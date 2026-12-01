import {
  ECPBox,
  ECPButton,
  ECPGrid,
  ECPPasswordInput,
  ECPSelect,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import "./create-security-services-form.scss";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Utils } from "ecp-utils-lib";
import type {
  createSecuritySrvcInputType,
  FormErrors,
  SecurityServicesDetailsType,
  SecurityServicesTypes,
} from "../../type/security-services-types";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  createSecurityServices,
  editSecurityServices,
  fetchSecurityServicesTypes,
} from "../../../../slices/security-services-slice";
import type { RootState } from "../../../common/Types/commonTypes";
import { validateLiveField } from "../../utils/helper";

const initialValue = {
  name: "",
  dnsIp: "",
  server: "",
  domain: "",
  type: "",
  description: "",
  userName: "",
  addPassword: "",
  confirmPassword: "",
};

export interface CreateSecurityServicesFormProps {
  showAlert: (message: any, type: any) => void;
  setExpand: (state: boolean) => void;
  edit: boolean;
  setEdit: Dispatch<SetStateAction<boolean>>;
  rowData: SecurityServicesDetailsType;
  doRefresh: () => void;
}
const CreateSecurityServicesForm = (props: CreateSecurityServicesFormProps) => {
  const dispatch = useDispatch();

  const { setExpand, edit, setEdit, rowData, doRefresh, showAlert } = props;
  const [createInput, setCreateInput] =
    useState<createSecuritySrvcInputType>(initialValue);

    const [resetKey, setResetKey] = useState(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Record<keyof createSecuritySrvcInputType, boolean>
  >({
    name: false,
    dnsIp: false,
    server: false,
    description: false,
    domain: false,
    type: false,
    userName: false,
    addPassword: false,
    confirmPassword: false,
  });
  const {
    name,
    dnsIp,
    server,
    domain,
    type,
    userName,
    addPassword,
    confirmPassword,
  } = createInput;

  const secServcTypesStatus = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.status?.secServcTypesStatus
  );

  const serverType = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer.items?.securityServicesTypes?.data?.types
  );

  const handleChange =
    (key: keyof createSecuritySrvcInputType) =>
    (e: React.ChangeEvent<HTMLInputElement> | any) =>
      setCreateInput((prev) => {
        const next = { ...prev, [key]: e?.target?.value };
        // live validation for three specific fields
        const nextErrors = validateLiveField(key, next);
        setErrors(nextErrors);
        if (!touched[key]) {
          setTouched((prevTouched) => ({ ...prevTouched, [key]: true }));
        }
        return next;
      });

  const handleBlur = (key: keyof createSecuritySrvcInputType) => {
    // keep touched true on blur; errors already updated via handleChange
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const isDisabled =
    !name.trim() ||
    !dnsIp.trim() ||
    !server.trim() ||
    !domain.trim() ||
    !type.trim() ||
    !userName?.trim() ||
    !addPassword?.trim() ||
    !confirmPassword?.trim();

  const hasErrors = (): boolean => Object.values(errors).some(Boolean);

  const isCreateDisabled = isDisabled || hasErrors();

  const handleCreate = async () => {
    if (isCreateDisabled) return;
    try {
      const {
        name,
        dnsIp,
        server,
        domain,
        type,
        userName,
        addPassword,
        confirmPassword,
        description,
      } = createInput;
      const createPayload = {
        name,
        server,
        domain,
        type,
        description,
        dns_ip: dnsIp,
        password: addPassword,
        confirm_password: confirmPassword,
        user: userName,
      };
      const res = await dispatch(
        createSecurityServices(createPayload)
      ).unwrap();
      doRefresh();
      showAlert(`${res?.data?.name} ${res?.status?.message}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${
              err?.error?.details || err?.status?.message
            }`
          : "Unable to create security services",
        "error"
      );
    } finally {
      handleCancel();
    }
  };
  //update handler
  const handleUpdate = async () => {
    if (!name) {
      setErrors({ name: "Name is required." });
      return;
    }
    try {
      const payload = { name, description: createInput.description };
      const input = { security_service_id: rowData.id, payload };
      const res = await dispatch(editSecurityServices(input)).unwrap();
      doRefresh();
      showAlert(`${res?.data?.name} ${res?.status?.message}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details}`
          : "Unable to edit",
        "error"
      );
    } finally {
      handleCancel();
    }
  };
  
  //reset form state
  // const resetForm = () => {
  //   setErrors({});
  //   setTouched({
  //     name: false,
  //     dnsIp: false,
  //     server: false,
  //     description: false,
  //     domain: false,
  //     type: false,
  //     userName: false,
  //     addPassword: false,
  //     confirmPassword: false,
  //   });
  //   setCreateInput(initialValue);
  // };

  // //cancel handler
  // const handleCancel = () => {
  //   if (edit) {
  //     setEdit(false);
  //   }
  //   setExpand(false);
  //   resetForm();
  // };

  const resetForm = () => {
  setErrors({});
  setTouched({
    name: false,
    dnsIp: false,
    server: false,
    description: false,
    domain: false,
    type: false,
    userName: false,
    addPassword: false,
    confirmPassword: false,
  });

  setCreateInput({ ...initialValue });

  // Reset internal validation state in child fields
  setResetKey((prev) => prev + 1);
};

const handleCancel = () => {
  resetForm();
  if (edit) {
    setEdit(false);
  }
  setExpand(false);
};

  const getSecuritySrvcTypes = async () => {
    try {
      dispatch(fetchSecurityServicesTypes());
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details}`
          : "Unable to fetch security services type",
        "error"
      );
    }
  };

  useEffect(() => {
    if (secServcTypesStatus === "idle") {
      getSecuritySrvcTypes();
    }
  }, [secServcTypesStatus, serverType]);

  useEffect(() => {
    if (edit && rowData.id) {
      const serverTyps = serverType.find(
        (el: SecurityServicesTypes) => el.label === rowData.service_type
      );
      const editedData = {
        name: rowData.name,
        dnsIp: rowData.dns_ip,
        server: rowData.server,
        domain: rowData.domain,
        description: rowData.description !== "-" ? rowData.description : "",
        type: serverTyps?.value,
      };
      setCreateInput((prev) => {
        return { ...prev, ...editedData };
      });
    }
    if (!edit) {
      setCreateInput(initialValue);
    }
  }, [edit, rowData]);

  return (
    <ECPBox className="create-securityServices-form-container">
      
      {/* Form body */}
      <ECPGrid className="create-securityServices-form-body">
        {/* 1st row */}
        <ECPGrid container rowSpacing={4} columnSpacing={4}>
          {/* Left column */}
          <ECPGrid size={6}>
            <ECPTextField
              variant="outlined"
               key={`name-${resetKey}`}
              required
              label={Utils.translate("storage.security_services.name")}
              id={Utils.translate("storage.security_services.name")}
              fullWidth
              size="small"
              value={createInput.name}
              autoComplete="off"
              onChange={handleChange("name")}
              onBlur={() => handleBlur("name")}
              error={touched.name && !!errors.name}
             // helperText={touched.name ? errors.name || "" : ""}
             // ishelpertext={touched.name && !!errors.name}
              className={
                touched.name && !!errors.name
                  ? "texField-margin-small"
                  : "texField-margin"
              }
            />

            <ECPGrid container columnSpacing={2}>
              <ECPGrid size={6}>
                <ECPTextField
                  variant="outlined"
                  key={`name-${resetKey}`}
                  label={Utils.translate("storage.security_services.dnsIP")}
                  id={Utils.translate("storage.security_services.dnsIP")}
                  required
                  fullWidth
                  size="small"
                  value={createInput.dnsIp}
                  disabled={edit}
                  onChange={handleChange("dnsIp")}
                  onBlur={() => handleBlur("dnsIp")}
                  error={touched.dnsIp && !!errors.dnsIp}
                  //helperText={touched.dnsIp && errors.dnsIp}
                  //ishelpertext={touched.dnsIp && !!errors.dnsIp}
                  className={
                    touched.dnsIp && !!errors.dnsIp
                      ? "texField-margin-small"
                      : "texField-margin"
                  }
                />
              </ECPGrid>
              <ECPGrid size={6}>
                <ECPTextField
                  variant="outlined"
                  key={`name-${resetKey}`}
                  label={Utils.translate("storage.security_services.server_name")}
                  id={Utils.translate("storage.security_services.server")}
                  required
                  fullWidth
                  disabled={edit}
                  size="small"
                  value={createInput.server}
                  onChange={handleChange("server")}
                  onBlur={() => handleBlur("server")}
                  error={touched.server && !!errors.server}
                 // helperText={touched.server && errors.server}
                 // ishelpertext={touched.server && !!errors.server}
                  className={
                    touched.server && !!errors.server
                      ? "texField-margin-small"
                      : "texField-margin"
                  }
                />
              </ECPGrid>
            </ECPGrid>
          </ECPGrid>

          {/* right column */}
          <ECPGrid size={6} className="create-securityServices-right-fields">
            <ECPTextField
              label={Utils.translate(
                "storage.security_services.createDescription"
              )}
              id={Utils.translate(
                "storage.security_services.createDescription"
              )}
              variant="outlined"
              fullWidth
              size="medium"
              multiline
              rows={3.5}
              value={createInput.description}
              onChange={handleChange("description")}
              ishelpertext={false}
            />
          </ECPGrid>
        </ECPGrid>
        {/* 2nd row */}
        <ECPGrid container rowSpacing={4} columnSpacing={4}>
          {/* left column */}
          <ECPGrid size={6}>
            <ECPTextField
              label={Utils.translate("storage.security_services.domain")}
               key={`name-${resetKey}`}
              id={Utils.translate("storage.security_services.domain")}
              required
              variant="outlined"
              fullWidth
              size="small"
              disabled={edit}
              value={createInput.domain}
              onChange={handleChange("domain")}
              onBlur={() => handleBlur("domain")}
              error={touched.domain && !!errors.domain}
              //helperText={touched.domain && errors.domain}
              //ishelpertext={touched.domain && !!errors.domain}
              className={
                touched.domain && !!errors.domain
                  ? "texField-margin-small"
                  : "texField-margin"
              }
            />
          </ECPGrid>
          {/* right column */}
          <ECPGrid size={6} className="security-servc-type-select">
            <ECPSelect
              options={serverType || []}
              required
              label={Utils.translate("storage.security_services.createType")}
              id={Utils.translate("storage.security_services.createType")}
              fullWidth
              size="small"
              value={createInput.type}
              disabled={edit}
              onChange={handleChange("type")}
              variant="outlined"
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 240,
                  },
                },
              }}
              onBlur={() => handleBlur("type")}
              error={touched.type && !!errors.type}
              helperText={touched.type && errors.type ? errors.type : ""}
            />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {!edit && (
        <>
          {/* User Details section */}
          <ECPTypography
            variant="h6"
            className="security-services-user-details-title"
          >
            {Utils.translate("storage.security_services.accordionInsideTitle")}
          </ECPTypography>

          <ECPGrid container spacing={4}>
            <ECPGrid size={4}>
              <ECPTextField
                label={Utils.translate("storage.security_services.user")}
                 key={`name-${resetKey}`}
                id={Utils.translate("storage.security_services.user")}
                variant="outlined"
                placeholder={Utils.translate(
                  "storage.security_services.userPlaceholder"
                )}
                fullWidth
                required
                size="small"
                value={createInput.userName}
                onChange={handleChange("userName")}
                onBlur={() => handleBlur("userName")}
                error={touched.userName && !!errors.userName}
               // helperText={touched.userName && errors.userName}
               // ishelpertext={touched.userName && !!errors.userName}
              />
            </ECPGrid>

            <ECPGrid size={4}>
              <ECPPasswordInput
                id="add-pass"
                 key={`name-${resetKey}`}
                required
                label={Utils.translate("storage.security_services.pwd")}
                placeholder={Utils.translate(
                  "storage.security_services.PwdPlaceholder"
                )}
                value={createInput.addPassword}
                onChange={handleChange("addPassword")}
                size="small"
                onBlur={() => handleBlur("addPassword")}
                error={touched.addPassword && !!errors.addPassword}
                helperText={touched.addPassword && errors.addPassword}
              />
            </ECPGrid>

            <ECPGrid size={4}>
              <ECPPasswordInput
                id="confirm-pass"
                 key={`name-${resetKey}`}
                required
                label={Utils.translate("storage.security_services.confirmPwd")}
                placeholder={Utils.translate(
                  "storage.security_services.PwdPlaceholder"
                )}
                value={createInput.confirmPassword}
                onChange={handleChange("confirmPassword")}
                size="small"
                onBlur={() => handleBlur("confirmPassword")}
                error={touched.confirmPassword && !!errors.confirmPassword}
                helperText={touched.confirmPassword && errors.confirmPassword}
              />
            </ECPGrid>
          </ECPGrid>
        </>
      )}


      {/* Footer */}
      <ECPBox className="create-securityServices-firstRow-btns">
        <ECPBox className="create-securityServices-btn-wrapper">
          <ECPButton
            variant="contained"
            label={
              edit ? "UPDATE" : Utils.translate("common.create").toUpperCase()
            }
            className="create-btn"
            onClick={edit ? handleUpdate : handleCreate}
            disabled={!edit && isCreateDisabled}
          />

          <ECPButton
            variant="outlined"
            //color="info"
            label={Utils.translate("common.cancel").toUpperCase()}
           className="cancel-btn"
            onClick={handleCancel}
             sx={{
                            // backgroundColor: 'white',
                            // color: '#003560',
                            fontWeight: '500',
                            fontSize: '0.8rem',
                            padding: '4px 10px',
                        }}
          />

          {/* <ECPButton
            variant="outlined"
            color="info"
            label={Utils.translate("common.help").toUpperCase()}
            iconName="HelpOutline"
            className="help-btn"
          /> */}
        </ECPBox>
      </ECPBox>

    </ECPBox>
  );
};

export default CreateSecurityServicesForm;
