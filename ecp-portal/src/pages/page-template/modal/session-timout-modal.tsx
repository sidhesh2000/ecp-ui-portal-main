import { ECPBox, ECPButton, ECPDialog, ECPTypography } from 'ecp-design-system';
import type { FC } from 'react';
import "./session-timeout-modal.scss"

interface SessionTimoutModalProps{
    isOpen:boolean;
    timer:string|null;
    handleContinue:()=>void;
}

const SessionTimoutModal:FC<SessionTimoutModalProps> = (props) => {
    const {isOpen,timer,handleContinue}=props;
  return (
    <ECPDialog
      open={isOpen}
      title=""
      className='session-timeout-modal-container'
      sx={{
        "& .MuiDialog-container": {
          alignItems: "flex-end",
          justifyContent: "flex-end",
        },
      }}
      body={
    <ECPBox className='session-timeout-modal-body'>
     <ECPTypography variant='subtitle2' className='session-timeout-modal-title'>Your Session Will Expire In</ECPTypography>
     <ECPTypography variant='body1' className='timer-size'>{timer}</ECPTypography>
     <ECPTypography variant='body2' className='helper-conitue-text' >Press Ok To Continue</ECPTypography>

        </ECPBox>
      }
      actions={
        <ECPBox mb="8px">
          <ECPButton
            onClick={handleContinue}
            className="ok-btn"
            label='OK'
            variant="outlined"
          />
        </ECPBox>
      }
    />
  )
}

export default SessionTimoutModal;
