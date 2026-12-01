import { useRef, useState } from 'react';
import { ButtonGroup, Menu, MenuItem, SxProps } from '@mui/material';
import ECPButton from '../buttons/ecp-button';
import ECPMuiIcon from '../icons/ecp-mui-icon/ecp-mui-icon'


export interface splitButtonProps {
    item: any;
    buttonLabel: string;
    mainButtonAction: (item: any, action: { id: string; label: string }) => void;

    onMoreSelect: (e: any, item: any) => void;


    sx?: SxProps
}


const ECPSplitButton: React.FC<splitButtonProps> = ({ item, mainButtonAction, buttonLabel, onMoreSelect, sx }) => {

    const buttonGroupRef = useRef<HTMLDivElement | null>(null)







    return (
        <>
            <ButtonGroup size='small' variant="contained" ref={buttonGroupRef}
                //  sx={sx} 
                sx={{
                    '& .MuiButtonGroup-firstButton': {
                        backgroundColor: '#f0f0f0',
                        borderRight: '1px solid rgb(189, 189, 189)',
                        color: '#000000',
                        opacity: '87%',
                    },
                    '& .MuiButtonGroup-lastButton': {
                        backgroundColor: '#f0f0f0',

                        color: '#000000',
                        opacity: '87%',
                    },
                    ...sx

                }}>
                <ECPButton label={buttonLabel} useDefaultDimensions={false} onClick={(e: any) => {
                    e.stopPropagation()
                    mainButtonAction(item, { id: buttonLabel, label: buttonLabel })
                }} />
                <ECPButton label=
                    {
                        <span
                            style={{
                                display: 'flex', alignItems: 'center',
                            }}>
                            <ECPMuiIcon iconName='MoreVert' />
                        </span>
                    }
                     useDefaultDimensions={false}
                    onClick={(e: any) => {
                        console.log('3 dots clicked  from DESIGN SYSTEM')
                        e.stopPropagation();
                        onMoreSelect(e, item)
                    }} />
            </ButtonGroup >





        </>
    )








}

export default ECPSplitButton;