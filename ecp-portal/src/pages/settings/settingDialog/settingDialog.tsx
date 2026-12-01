
import React from "react";
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { useNavigate } from "react-router-dom";


import {
  ECPDialog,
  ECPBox,
  ECPButton,
  ECPGrid,
  ECPAlert,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPPaper,
  ECPMuiIcon
} from "ecp-design-system";

import './settingDialog.scss';
import { ChangePasswordTab,  } from "../resetPassword";
import { SystemSettingsTab,  } from "../userSetting";
import type { ChangePasswordTabHandle } from '../resetPassword';
import type {SystemSettingsTabHandle} from '../userSetting';

import { 
  changePassword, 
  clearMessages, 
  selectIsLoading,
  selectSuccessMessage,
  selectError 
} from '../../../slices/reset-pwd-setting-slice';
import { resetUserInfo } from '../../../slices/ecp-login-slice';
import { clearTimer } from '../../../utils/sessionManager';


interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;

  onSaveSystemSettings?: (payload: { language: string; timezone: string }) => void;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({
  open,
  onClose,
  onSaveSystemSettings
}) => {
    
    const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoading = useSelector(selectIsLoading);
  const successMessage = useSelector(selectSuccessMessage);
  const errorMessage = useSelector(selectError);

    // System settings alert state
  const [systemAlert, setSystemAlert] = React.useState<{ message: string; type: 'success' | 'error' | null }>({ message: '', type: null });
  const [systemSettingsDisabled, setSystemSettingsDisabled] = React.useState(true);


  const [tabValue, setTabValue] = React.useState(0);

  // Expose child methods so SAVE can trigger active tab’s submit/validate
  const pwdRef = React.useRef<ChangePasswordTabHandle | null>(null);
  const sysRef = React.useRef<SystemSettingsTabHandle | null>(null);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    dispatch(clearMessages());
    setSystemAlert({ message: '', type: null });
  };

   const handleClose = () => {
    dispatch(clearMessages());
    setSystemAlert({ message: '', type: null });
    setSystemSettingsDisabled(true);
    onClose();
  };



  const handleSave = async () => {
    console.log("here result")
    if (tabValue === 0 && pwdRef.current) {
      const result = pwdRef.current.submit();
    
     console.log("here result change pass",result)
    if (result.ok) {
        // Dispatch the change password API call
        dispatch(changePassword({
          current_password: result.data.currentPassword,
          new_password: result.data.newPassword,
          confirm_password: result.data.confirmPassword
        }) as any);
      }
      return;
    }

    if (tabValue === 1 && sysRef.current) {
      const result = sysRef.current.submit();
      if (result.ok) {
        const languageLabel = result.data.language === 'en' ? 'English (US)' : 'French';
        let timezoneLabel = 'UTC';
        if (result.data.timezone === 'ist') {
          timezoneLabel = '(UTC +05:30) India Standard Time (IST)';
        } else if (result.data.timezone === 'slst') {
          timezoneLabel = '(UTC +05:30) Sri Lanka ';
        }
        
        setSystemAlert({
          message: `Settings updated: Language - ${languageLabel}, Timezone - ${timezoneLabel}`,
          type: 'success'
        });

        // Disable fields 
        setSystemSettingsDisabled(true);
        
        
        setTimeout(() => {
          handleClose();
        }, 2000);
        
        if (onSaveSystemSettings) {
          onSaveSystemSettings({
            language: result.data.language,
            timezone: result.data.timezone
          });
        }
    }
    }
  };

  // Clear messages when dialog opens/closes
  React.useEffect(() => {
    if (!open) {
      dispatch(clearMessages());
    }
  }, [open, dispatch]);



   //Handle success: clear fields and close dialog
  React.useEffect(() => {
    if (successMessage) {
      
      if (pwdRef.current) {
        pwdRef.current.clearFields();
      }
      
      const timer = setTimeout(() => {
         // Clear session timer and reset user info like logout
        clearTimer();
        dispatch(resetUserInfo());
        // Redirect to login page
        navigate("/");
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [successMessage, dispatch, navigate]);


  return (
    <div className="system-setting">
    <ECPGrid size={12}>
      <ECPDialog
        open={open}
        onClose={() => {}} 
        className="ECP-dialog"
        sx={{
            "& .MuiDialog-paper": {
            maxWidth: "950px",
            width: "100%"
            },
            
            "& .MuiDialogActions-root":{
            padding: "1px !important"
               },
            
            "& .MuiDialogTitle-root": {
            display: "none"
            },
            
            "& .MuiDialogContent-root": {
            padding: "0 !important"
            }
        }}
        actions={
                <></>
             }
        title=""
        body={
          <ECPPaper
            elevation={1}
            sx={{
              width: "100%",
              mx: "auto",
              display: "flex",
              borderRadius: 0,
              overflow: "hidden",
              bgcolor: "#ffe9e9", 
              p: 0
            }}
          >
            <ECPGrid container spacing={0} sx={{ width: "100%" }}>
              {/* LEFT TABS */}
              <ECPGrid size={3}>
                <ECPBox
                  sx={{
                    width: "100%",
                    height: "100%",
                    bgcolor: "#f5f5f6",
                    borderRight: (theme) => `1px solid ${theme.palette.divider}`,
                    display: "flex",
                    flexDirection: "column",
                    pt:3
                  }}
                >
                  <ECPDynamicTabs
                    orientation="vertical"
                    value={tabValue}
                    onChange={handleTabChange}
                    TabIndicatorProps={{
                        sx: {
                        left: 'auto',     
                        right: 0,        
                        width: 3,         
                        bgcolor: 'primary.main',
                        borderRadius: 0.5,
                        },
                    }}
                  >
                    <ECPDynamicTab label="CHANGE PASSWORD" />
                    <ECPDynamicTab label="SYSTEM SETTINGS" />
                  </ECPDynamicTabs>
                </ECPBox>
              </ECPGrid>

              {/* RIGHT CONTENT */}
              <ECPGrid
                size={9}
                sx={{
                  p: 3,
                  pt:4,
                  bgcolor: "background.default",
                  display: "flex",
                  flexDirection: "column"
                }}
              >
                {/* Top banner + actions */}
                <ECPGrid container spacing={2} alignItems="center"  sx={{ mb: 2 }}>
                  {/* Alert takes more space */}
                  <ECPGrid size={8}>

                      {(successMessage || errorMessage || systemAlert.message) && (
                      <ECPAlert 
                        severity={systemAlert.message ? (systemAlert.type || "info") : (successMessage ? "success" : "error")}
                        message={systemAlert.message || successMessage || errorMessage}
                        showCloseButton={false}
                      />
                    )}
                            
                  </ECPGrid>

                  {/* Save Button */}
                  <ECPGrid size={2}>
                    <ECPButton
                      variant="contained"
                      label={isLoading ? "SAVING..." : "SAVE"}
                      onClick={handleSave}
                      disabled={isLoading || (tabValue === 1 && systemSettingsDisabled)}
                      sx={{ px: 3, borderRadius: 1.5, boxShadow: 1, width: '100%',bgcolor:"#0081A7", color:"#fff"}}
                    />
                  </ECPGrid>

                  {/* Close Button */}
                  <ECPGrid size={2} sx={{ display: 'flex', justifyContent: 'center' }}>
                    <span className="close-reset-dialog" onClick={onClose} >
                     <ECPMuiIcon 
                        iconName="DisabledByDefaultIcon"
                        className="closeIcon"
                        aria-label="Close" 
                        sx={{ 
                        color: "#D81C35", 
                        fontSize: "30px" ,
                        borderRadius: 2,
                          cursor: "pointer",
                          transition: "box-shadow 0.2s ease, opacity 0.2s ease",

                          '&:hover': {
                            opacity: 0.85,
                            boxShadow: " 0px 2px 8px 3px rgba(0, 0, 0, 0.2)",
                          },
                        }} />
                      </span>
                  </ECPGrid>
                </ECPGrid>


                {/* Panels */}
                <ECPBox sx={{ flex: 1, maxWidth: 680 }}>
                  {tabValue === 0 && (
                    <ChangePasswordTab ref={pwdRef} />
                  )}
                  {tabValue === 1 && (
                    <SystemSettingsTab ref={sysRef} disabled={systemSettingsDisabled} />
                  )}
                </ECPBox>
              </ECPGrid>
            </ECPGrid>
          </ECPPaper>
        }
      />
    </ECPGrid>
    </div>
  );
};

export default SettingsDialog;
