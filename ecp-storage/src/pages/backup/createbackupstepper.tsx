//@ts-nocheck
import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  ECPPageHeader,
  ECPGrid,
  ECPPageStepper,
  ECPDialog,
  ECPTextField,
  ECPCheckbox,
  ECPButton,
  ECPStack,
  ECPMenuItem,
  ECPBox,
  ECPAlert,
  ECPSnackbar,
  ECPBackdrop,
  UnsavedChangesDialog,
  ECPDatePicker,
  ECPTimePicker
} from 'ecp-design-system';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { registerTab, setUnsavedChanges } from 'ecp-store/unsaved-changes-slice';


type StepItem = { label: string; isError: boolean; completed: boolean };

const CreateBackups = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [steps, setSteps] = useState<StepItem[]>([
    { label: 'Specification', isError: false, completed: false },
    { label: 'Schedule', isError: false, completed: false },
  ]);
  const [activeStep, setActiveStep] = useState<number>(0);

  const [stepOneValid, setStepOneValid] = useState<boolean>(false);
  const [stepTwoValid, setStepTwoValid] = useState<boolean>(false);

  const [workloadName, setWorkloadName] = useState<string>('');
  const [workloadDescription, setWorkloadDescription] = useState<string>('');
  const [workloadType, setWorkloadType] = useState<string>('serial');
  const [workloadMembers, setWorkloadMembers] = useState<string[]>([]);
  const [memberInput, setMemberInput] = useState<string>('');

  const workloadTypeOptions = [
    { label: 'Serial', value: 'serial' },
    { label: 'Parallel', value: 'parallel' },
  ];

  const [timezone, setTimezone] = useState<string>('');
  const [enableScheduler, setEnableScheduler] = useState<boolean>(true);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(() => {
    const date = new Date();
    date.setHours(7, 0, 0, 0);
    return date;
  });
  const [repeatEvery, setRepeatEvery] = useState<number | ''>(24);

  const [retainByCount, setRetainByCount] = useState<boolean>(true);
  const [retainByDays, setRetainByDays] = useState<boolean>(false);
  const [retainDays, setRetainDays] = useState<number | ''>(30);
  const [retainCount, setRetainCount] = useState<number | ''>(30);

  const [deleteNever, setDeleteNever] = useState<boolean>(false);
  const [deleteAlways, setDeleteAlways] = useState<boolean>(false);
  const [deleteByCount, setDeleteByCount] = useState<boolean>(true);
  const [deleteCount, setDeleteCount] = useState<number | ''>(30);

  const [pauseVm, setPauseVm] = useState<boolean>(false);

  const [cancelDialogOpen, setCancelDialogOpen] = useState<boolean>(false);
  const [snackbarProps, setSnackbarProps] = useState<{
    open: boolean;
    severity: string;
    title: string;
  }>({ open: false, severity: '', title: '' });
  const [showValidationConfirm, setShowValidationConfirm] = useState(false);
  const [validationMessages, setValidationMessages] = useState<string[]>([]);
  const [nextStepOnConfirm, setNextStepOnConfirm] = useState(false);

  const latestRef = useRef<any>({});
  const skipAutoSaveRef = useRef(false);

  const activeTabId = useSelector(
    (state: ReturnType<typeof store.getState>) =>
      state.tabManagerReducer?.activeTabId
  );

  const resetFormToInitialState = () => {
    setWorkloadName('');
    setWorkloadDescription('');
    setWorkloadType('serial');
    setWorkloadMembers([]);
    setMemberInput('');

    setTimezone('');
    setEnableScheduler(true);
    setStartDate(null);
    setEndDate(null);
    const defaultTime = new Date();
    defaultTime.setHours(7, 0, 0, 0);
    setStartTime(defaultTime);
    setRepeatEvery(24);

    setRetainByCount(true);
    setRetainByDays(false);
    setRetainDays(30);
    setRetainCount(30);

    setDeleteNever(false);
    setDeleteAlways(false);
    setDeleteByCount(true);
    setDeleteCount(30);

    setPauseVm(false);

    setActiveStep(0);
    setStepOneValid(false);
    setStepTwoValid(false);
    setSteps([
      { label: 'Specification', isError: false, completed: false },
      { label: 'Schedule', isError: false, completed: false },
    ]);
    setShowValidationConfirm(false);
    setValidationMessages([]);
    setNextStepOnConfirm(false);
  };

  useEffect(() => {
    if (activeTabId) {
      dispatch(
        registerTab({
          tabId: activeTabId,
          url: location.pathname,
          tabName: 'Create Backups',
          cleanupAction: () => {
            resetFormToInitialState();
          },
        })
      );
    }
    return () => {};
  }, [activeTabId, dispatch, location.pathname]);

  const hasUnsavedChanges = useMemo(() => {
    return (
      workloadName !== '' ||
      workloadDescription !== '' ||
      workloadMembers.length > 0 ||
      startDate !== null ||
      endDate !== null
    );
  }, [workloadName, workloadDescription, workloadMembers, startDate, endDate]);

  useEffect(() => {
    if (activeTabId) {
      dispatch(setUnsavedChanges({ tabId: activeTabId, hasUnsavedChanges }));
    }
  }, [hasUnsavedChanges, activeTabId, dispatch]);

  useEffect(() => {
    const valid = workloadName !== '';
    setStepOneValid(valid);
    setSteps((prev) =>
      prev.map((s) =>
        s.label === 'Specification'
          ? { ...s, isError: !valid, completed: valid }
          : s
      )
    );
  }, [workloadName]);

  useEffect(() => {
    if (activeStep === 1) {
      setStepTwoValid(true);
      setSteps((prev) =>
        prev.map((s) =>
          s.label === 'Schedule' ? { ...s, isError: false, completed: true } : s
        )
      );
    }
  }, [activeStep]);

  const onCancel = () => setCancelDialogOpen(true);
  const onCancelConfirm = () => {
    setCancelDialogOpen(false);
    skipAutoSaveRef.current = true;
    if (activeTabId) {
      dispatch(setUnsavedChanges({ tabId: activeTabId, hasUnsavedChanges: false }));
    }
    resetFormToInitialState();
    navigate('/backups/workloads');
  };
  const onCancelDismiss = () => setCancelDialogOpen(false);

  const onBack = () => {
    setActiveStep((s) => Math.max(0, s - 1));
  };

  const proceedToNextStep = () => {
    setActiveStep((s) => Math.min(1, s + 1));
  };

  const onNext = () => {
    const missingFields: string[] = [];
    if (activeStep === 0) {
      if (workloadName === '') missingFields.push('Workload Name');
      if (workloadType === '') missingFields.push('Workload Type');
    }

    if (missingFields.length > 0) {
      setValidationMessages(missingFields);
      setShowValidationConfirm(true);
      setNextStepOnConfirm(true);
      setSteps((prev) =>
        prev.map((s) =>
          s.label === 'Specification' ? { ...s, isError: true, completed: false } : s
        )
      );
      return;
    }
    proceedToNextStep();
  };

  const onCreate = () => {
    const payload = {
      name: workloadName,
      description: workloadDescription,
      type: workloadType,
      members: workloadMembers,
      schedule: enableScheduler
        ? {
            timezone,
            start_date: startDate ? startDate.toISOString().split('T')[0] : null,
            end_date: endDate ? endDate.toISOString().split('T')[0] : null,
            start_time: startTime ? `${startTime.getHours().toString().padStart(2, '0')}:${startTime.getMinutes().toString().padStart(2, '0')}` : null,
            repeat_every_hours: repeatEvery,
          }
        : null,
      policy: {
        retain_by_count: retainByCount,
        retain_count: retainByCount ? retainCount : null,
        retain_by_days: retainByDays,
        retain_days: retainByDays ? retainDays : null,
        delete_never: deleteNever,
        delete_always: deleteAlways,
        delete_by_count: deleteByCount,
        delete_count: deleteByCount ? deleteCount : null,
      },
      options: { pause_vm: pauseVm },
    };
    console.log('Create backup payload:', payload);
    setSnackbarProps({ open: true, severity: 'success', title: 'Workload created successfully.' });
    setTimeout(() => {
      navigate('/backups/workloads');
    }, 1500);
  };

  useEffect(() => {
    latestRef.current = {
      workloadName, workloadDescription, workloadType, workloadMembers,
      timezone, enableScheduler, startDate, endDate, startTime, repeatEvery,
      retainByCount, retainByDays, retainDays, retainCount,
      deleteNever, deleteAlways, deleteByCount, deleteCount,
      pauseVm, activeStep, steps,
    };
  }, [
    workloadName, workloadDescription, workloadType, workloadMembers,
    timezone, enableScheduler, startDate, endDate, startTime, repeatEvery,
    retainByCount, retainByDays, retainDays, retainCount,
    deleteNever, deleteAlways, deleteByCount, deleteCount,
    pauseVm, activeStep, steps,
  ]);

  const breadcrumbList = useSelector(
    (state: ReturnType<typeof store.getState>) =>
      state.breadcrumbList ?? [
        { name: 'Backups', path: 'backups' },
        { name: 'Workloads', path: 'workloads' },
        { name: 'Create Workloads', path: 'create-workloads' },
      ]
  );

  const headerActions = [
  
    { id: 'cancel', label: 'Cancel', onClick: onCancel, variant: 'outlined' },
    activeStep === 1
      ? {
          id: 'previous',
          label: 'Previous',
          iconName: 'ArrowBackIos',
          iconPosition: 'before' as const,
          onClick: onBack,
          variant: 'outlined',
        }
      : {
          id: 'next',
          label: 'Next',
          iconName: 'ArrowForwardIos',
          iconPosition: 'after' as const,
          onClick: onNext,
          variant: 'outlined',
        },
    {
      id: 'create',
      label: 'Create Workload',
      iconName: 'add-circle-outline',
      iconPosition: 'before' as const,
      onClick: onCreate,
      variant: 'contained',
      disabled: !stepOneValid,
    },
  ].filter(Boolean) as any;

  const inputFocusSx = {
    width: '100%',
    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#0081A7 !important',
    },
    '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: '#0081A7 !important',
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#0081A7 !important',
    },
  };

  const sectionHeading = {
    marginTop: '0px',
    marginBottom: '16px',
    fontWeight: 500,
    fontSize: '20px',
    lineHeight: '100%',
    letterSpacing: '0.15%',
  };

  const centeredContentSx = {
    maxWidth: '860px',
    width: '100%',
    marginLeft: 'auto',
    marginRight: 'auto',
    paddingTop: '24px',
    paddingLeft: '16px',
    paddingRight: '16px',
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const parseDate = (value: string): Date | null => {
    const parts = value.split('/');
    if (parts.length === 3) {
      const month = parseInt(parts[0], 10);
      const day = parseInt(parts[1], 10);
      const year = parseInt(parts[2], 10);
      const date = new Date(year, month - 1, day);
      return isNaN(date.getTime()) ? null : date;
    }
    return null;
  };

  const formatTime = (time: Date): string => {
    const hours = time.getHours().toString().padStart(2, '0');
    const minutes = time.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const parseTime = (value: string): Date | null => {
    const timeRegex = /^(\d{1,2}):(\d{2})$/;
    const match = value.match(timeRegex);
    if (match) {
      let hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      const date = new Date();
      date.setHours(hours, minutes, 0, 0);
      return date;
    }
    return null;
  };

  return (
    <>
    <div style={{fontFamily:"poppins"}}>
      {snackbarProps.open && (
        <ECPSnackbar
          open={true}
          autoHideDuration={60000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <ECPAlert
            severity={snackbarProps.severity === 'success' ? 'success' : 'error'}
            variant="filled"
            title={snackbarProps.title}
            showCloseButton={false}
          />
        </ECPSnackbar>
      )}

      <ECPBackdrop open={false} />

      <ECPGrid container size={12} rowSpacing={0} >
        <ECPPageHeader
          breadcrumbList={breadcrumbList}
          pageHeadingName="Create Workloads"
          onNavigate={(path: string) => {
            if (hasUnsavedChanges) {
              onCancel();
            } else {
              skipAutoSaveRef.current = true;
              navigate(path);
            }
          }}
          actions={headerActions}
        />

        <ECPPageStepper
          steps={steps}
          activeStep={activeStep}
          onStepClick={(i: number) => setActiveStep(i)}
        />

        {activeStep === 0 && (
          <ECPGrid size={12} >
            <ECPBox sx={centeredContentSx}>
              <ECPBox sx={{ marginBottom: '24px' }}>
                <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.6' }}>
                  A Workload Describes A Set Of Resources That Needs To Be Captured.
                  These Resources Include The Virtual Machines Metadata And Data. The
                  Workload Definition Declares The Frequency And Retention Required For
                  The Workload.
                </p>
              </ECPBox>

              <ECPGrid
                container
                component="form"
                columns={12}
                columnSpacing={{ laptop: '16px', desktop: '24px' }}
                sx={inputFocusSx}
              >
                <ECPGrid size={12}>
                  <h6 style={sectionHeading}>Details*</h6>
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    fullWidth
                    placeholder="Workload Name"
                    label="Workload Name"
                    variant="outlined"
                    value={workloadName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setWorkloadName(e.target.value)
                    }
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    fullWidth
                    placeholder="Workload Description"
                    label="Workload Description"
                    variant="outlined"
                    value={workloadDescription}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setWorkloadDescription(e.target.value)
                    }
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    select
                    fullWidth
                    label="Workload Type*"
                    variant="outlined"
                    value={workloadType}
                    onChange={(e: any) => setWorkloadType(e.target.value)}
                  >
                    {workloadTypeOptions.map((opt) => (
                      <ECPMenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </ECPMenuItem>
                    ))}
                  </ECPTextField>
                </ECPGrid>

                <ECPGrid size={6} />

                <ECPGrid size={12} sx={{ marginTop: '16px' }}>
                  <h6 style={sectionHeading}>Workload Members</h6>
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPTextField
                    select
                    fullWidth
                    label="Workload Members"
                    variant="outlined"
                    value={memberInput}
                    onChange={(e: any) => {
                      const val = e.target.value;
                      if (val && !workloadMembers.includes(val)) {
                        setWorkloadMembers((prev) => [...prev, val]);
                      }
                      setMemberInput('');
                    }}
                    SelectProps={{ multiple: false }}
                    InputProps={{
                      startAdornment: (
                        <ECPBox
                          sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px',
                            paddingRight: '8px',
                          }}
                        >
                          {workloadMembers.map((m) => (
                            <ECPBox
                              key={m}
                              sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                backgroundColor: '#e0e0e0',
                                borderRadius: '16px',
                                padding: '2px 8px',
                                fontSize: '13px',
                                gap: '4px',
                                width:"100%"
                              }}
                            >
                              {m}
                              <span
                                style={{
                                  cursor: 'pointer',
                                  fontWeight: 'bold',
                                  fontSize: '14px',
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setWorkloadMembers((prev) =>
                                    prev.filter((x) => x !== m)
                                  );
                                }}
                              >
                                ×
                              </span>
                            </ECPBox>
                          ))}
                        </ECPBox>
                      ),
                    }}
                  >
                    {['Instance-1', 'Instance-2', 'Instance-3'].map((inst) => (
                      <ECPMenuItem
                        key={inst}
                        value={inst}
                        disabled={workloadMembers.includes(inst)}
                      >
                        {inst}
                      </ECPMenuItem>
                    ))}
                  </ECPTextField>
                </ECPGrid>
              </ECPGrid>
            </ECPBox>
          </ECPGrid>
        )}

        {activeStep === 1 && (
          <ECPGrid size={12}>
            <ECPBox sx={centeredContentSx}>
              <ECPGrid
                container
                columns={12}
                columnSpacing={{ laptop: '16px', desktop: '24px' }}
                sx={inputFocusSx}
              >
                <ECPGrid size={12}>
                  <h6 style={sectionHeading}>Schedule</h6>
                  <p style={{ margin: '0 0 16px', fontSize: '14px', lineHeight: '1.6' }}>
                    You Can Specify The Snapshot/Backup Frequency In Terms Of Hours Or
                    Days. Workload Manager Will Schedule The Workload As Specified By
                    The Snapshot Schedule
                  </p>
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPTextField
                    fullWidth
                    label="Timezone"
                    variant="outlined"
                    value={timezone || '12/05/2025, 07:33:06 America/Los_Angeles'}
                    InputProps={{ readOnly: true }}
                  />
                </ECPGrid>

                <ECPGrid size={12} sx={{ marginTop: '8px' }}>
                  <ECPCheckbox
                    label="Enable Scheduler"
                    checked={enableScheduler}
                    onChange={(_e: any, checked: boolean) =>
                      setEnableScheduler(checked)
                    }
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPDatePicker
                    value={startDate}
                    onChange={(date: Date | null) => setStartDate(date)}
                    label="Start Date"
                    format={formatDate}
                    parseDate={parseDate}
                  />
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPDatePicker
                    value={endDate}
                    onChange={(date: Date | null) => setEndDate(date)}
                    label="End Date"
                    format={formatDate}
                    parseDate={parseDate}
                  />
                </ECPGrid>

                <ECPGrid style={{marginTop:"1rem"}} size={6}>
                  <ECPTimePicker
                    value={startTime}
                    onChange={(time: Date | null) => setStartTime(time)}
                    label="Start Time"
                    format={formatTime}
                    parseTime={parseTime}
                    ampm={false}
                  />
                </ECPGrid>

                <ECPGrid style={{marginTop:"1rem"}} size={6}>
                  <ECPTextField
                    fullWidth
                    label="Repeat Every (in hrs)"
                    variant="outlined"
                    type="number"
                    value={repeatEvery}
                    onChange={(e: any) =>
                      setRepeatEvery(
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                  />
                </ECPGrid>

                <ECPGrid size={12} sx={{ marginTop: '24px' }}>
                  <h6 style={sectionHeading}>Policy</h6>
                </ECPGrid>

                <ECPGrid size={12}>
                  <p style={{ margin: '0 0 8px', fontWeight: 500, fontSize: '14px' }}>
                    Snapshot Retention Type
                  </p>
                </ECPGrid>

                <ECPGrid
                  size={12}
                  sx={{ display: 'flex', alignItems: 'center', gap: '24px' }}
                >
                  <ECPCheckbox
                    label="Number Of Snapshots To Keep"
                    checked={retainByCount}
                    onChange={(_e: any, checked: boolean) =>
                      setRetainByCount(checked)
                    }
                  />
                  <ECPCheckbox
                    label="Number Of Days To Retain Snapshots"
                    checked={retainByDays}
                    onChange={(_e: any, checked: boolean) =>
                      setRetainByDays(checked)
                    }
                  />
                  <div style={{width:"6rem"}}>
                  <ECPTextField
                    label=""
                    variant="outlined"
                    type="number"
                     size="small"
                    value={retainDays}
                 style={{top:"1.2rem"}}
                    onChange={(e: any) =>
                      setRetainDays(
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                  /></div>
                </ECPGrid>

                <ECPGrid size={12} sx={{ marginTop: '16px' }}>
                  <p style={{ margin: '0 0 8px', fontWeight: 500, fontSize: '14px' }}>
                    Snapshot Retention Type
                  </p>
                </ECPGrid>

                <ECPGrid
                  size={12}
                  sx={{ display: 'flex', alignItems: 'center', gap: '24px' }}
                >
                  <ECPCheckbox
                    label="Never"
                    checked={deleteNever}
                    onChange={(_e: any, checked: boolean) => setDeleteNever(checked)}
                  />
                  <ECPCheckbox
                    label="Always"
                    checked={deleteAlways}
                    onChange={(_e: any, checked: boolean) => setDeleteAlways(checked)}
                  />
                  <ECPCheckbox
                    label="Number Of Snapshots"
                    checked={deleteByCount}
                    onChange={(_e: any, checked: boolean) =>
                      setDeleteByCount(checked)
                    }
                  />
                  <div style={{width:"6rem"}}>
                  <ECPTextField
                    label=""
                    variant="outlined"
                    type="number"
                     size="small"
                    value={deleteCount}
                    style={{top:"1.2rem"}}
                    sx={{ width: '1rem !important', }}
                    onChange={(e: any) =>
                      setDeleteCount(
                        e.target.value === '' ? '' : Number(e.target.value)
                      )
                    }
                  />
                  </div>
                </ECPGrid>

                <ECPGrid size={12} sx={{ marginTop: '24px' }}>
                  <h6 style={sectionHeading}>Options</h6>
                </ECPGrid>

                <ECPGrid
                  size={12}
                  sx={{ display: 'flex', alignItems: 'center' }}
                >
                  <ECPCheckbox
                    label="Pause VM"
                    checked={pauseVm}
                    onChange={(_e: any, checked: boolean) => setPauseVm(checked)}
                  />
                  <span style={{ marginLeft: '4px', fontSize: '13px', color: '#666' }}>
                    (Pauses VMs During Snapshot Operation)
                  </span>
                </ECPGrid>
              </ECPGrid>
            </ECPBox>
          </ECPGrid>
        )}
      </ECPGrid>

      <UnsavedChangesDialog
        open={cancelDialogOpen}
        onConfirm={onCancelConfirm}
        onCancel={onCancelDismiss}
        title="Leave This Page?"
        message="You're In The Middle Of A Process. If You Go Back Now, Your Progress Will Be Lost."
        confirmLabel="LEAVE"
        cancelLabel="STAY HERE"
      />

      <ECPDialog
        open={showValidationConfirm}
        title="Mandatory Fields Missing"
        className="validation-dialog"
        body={
          <div>
            <p>The following mandatory fields are missing:</p>
            <ul style={{ paddingLeft: '20px' }}>
              {validationMessages.map((field, index) => (
                <li key={index}>{field}</li>
              ))}
            </ul>
            <p>Do you want to proceed to the next step?</p>
          </div>
        }
        sx={{ 
          // '& .MuiDialogActions-root': {
          //    padding: '0 20px 20px 0' 
          //   }
           }}
        actions={
          <>
            <ECPButton
              onClick={() => {
                setShowValidationConfirm(false);
                setValidationMessages([]);
                if (nextStepOnConfirm) {
                  proceedToNextStep();
                  setNextStepOnConfirm(false);
                }
              }}
              label="YES"
              variant="contained"
              sx={{
                // backgroundColor: '#0081A7 !important',
                // color: '#f5f5f5',
                fontWeight: '500 !important',
                fontSize: '0.937rem !important',
                padding: '0.5rem 1rem !important',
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
                // backgroundColor: 'white !important',
                // color: '#003560',
                fontWeight: '500 !important',
                fontSize: '0.937rem !important',
                padding: '0.5rem 1rem !important',
              }}
            />
          </>
        }
      />
      </div>
    </>
  );
};

export default CreateBackups;