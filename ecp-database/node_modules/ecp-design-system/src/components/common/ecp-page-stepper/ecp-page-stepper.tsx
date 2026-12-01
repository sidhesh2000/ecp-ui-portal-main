import * as React from 'react';
import { ECPStep, ECPStepLabel, ECPStepper } from '../../navigation';
import { ECPBox } from '../../layout';

export interface PageStepperStep {
    label: string;
    description?: string | React.ReactNode;
    disabled?: boolean;
    completed?: boolean;
    isError?: boolean;
}

export interface ECPPageStepperProps {
    steps: PageStepperStep[];
    activeStep?: number;
    nonLinear?:boolean;
    onStepClick?: (index: number) => void;
}

const ECPPageStepper: React.FC<ECPPageStepperProps> = ({
    steps,
    activeStep = 0,
    nonLinear = true,
    onStepClick,
}) => {
    const isLastStep = activeStep >= steps.length - 1;

    return (
        <ECPBox sx={{
            width: '100%',
            background: '#F5F5F5', height: '102px',
            marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
            padding: { laptop: '8px 16px', desktop: '8px 24px', monitorL: '8px 24px', monitorXL: '8px 32px' },
            marginRight: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
            boxShadow: '0px 2px 4px 0px #00000040 !important',
        }}>
            <ECPStepper nonLinear={nonLinear} activeStep={activeStep} orientation={'horizontal'} alternativeLabel
                sx={{ height: '86px' }}>
                {steps.map((step, index) => {
                    const labelProps: {
                        optional?: React.ReactNode;
                        error?: boolean;
                    } = {};
                    if (step) {
                        labelProps.error = step.isError && activeStep !== index;
                    }
                    return (
                        <ECPStep key={`step-${index}`} disabled={step.disabled} completed={step.completed && !step.isError}
                            sx={{
                                height: '86px',
                                alignItems: 'center',
                                '& .MuiStepIcon-root': {
                                    height: '40px',
                                    width: '40px',
                                },
                               
                                '& .MuiStepLabel-iconContainer.Mui-error': {
                                    backgroundColor: '#D23030',
                                    borderRadius: '50%',
                                    width: '40px !important',
                                    height: '40px !important',
                                    display: 'flex !important',
                                    alignItems: 'center !important',
                                    justifyContent: 'center !important',
                                    '& .MuiStepIcon-root': {
                                        width: '30px !important',
                                        height: '30px !important',
                                        color: 'white !important',
                                        fill: 'transparent !important',
                                        stroke: 'white !important',
                                        strokeWidth: '1.5px !important',
                                        '& .MuiStepIcon-text': {
                                            fill: 'white !important',
                                            fontSize: '14px !important',
                                        }
                                    }
                                },
                                '& .MuiStepLabel-label': {
                                    height: '30px',
                                    fontSize: '20px',
                                    lineHeight: '100%',
                                    alignContent: 'center',
                                    justifyContent: 'center',
                                },
                                '& .MuiStepConnector-horizontal': {
                                    top: '43px !important',
                                    width: '80% !important',
                                    margin: 'auto',
                                },
                                '& .Mui-active': {
                                    color: '#0081A7 !important'
                                },
                                '& .Mui-completed': {
                                    color: '#069B53 !important'
                                },
                                '&:hover': {
                                    '& .MuiStepIcon-root': {
                                        color: '#32b2ca !important', // Pink hover for step icons
                                    },
                                    '& .MuiStepLabel-label': {
                                        color: '#32b2ca !important', // Pink hover for step labels
                                    },
                                    '& .MuiStepLabel-iconContainer.Mui-error': {
                                        backgroundColor: '#32b2ca !important', // Pink background on hover for error state
                                        '& .MuiStepIcon-root': {
                                            color: 'white !important',
                                            stroke: 'white !important',
                                        },
                                        '& .MuiStepIcon-text': {
                                            fill: 'white !important',
                                        }
                                    }
                                }
                            }}>
                            <ECPStepLabel {...labelProps} onClick={() => onStepClick?.(index)}>
                                {step.label}
                            </ECPStepLabel>
                        </ECPStep>
                    );
                })}
            </ECPStepper>
        </ECPBox>
    );
};

export default ECPPageStepper;