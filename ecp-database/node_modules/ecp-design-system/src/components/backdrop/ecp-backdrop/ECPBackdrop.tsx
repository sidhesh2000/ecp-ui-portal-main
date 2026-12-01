import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import { useEffect, useState } from 'react';
import EnterpriseLogo from '../../../../public/images/tcs-ecp-logo-black.png'
import './ECPBackdrop.scss'
import { ECPPaper } from '../../layout';

interface BackdropProps {
    open?: any | boolean;
    close?: () => void;
    statusText?: string;
}

const ECPBackdrop = (props: BackdropProps) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((prevProgress) => (prevProgress >= 100 ? 0 : prevProgress + 10));
        }, 2000);

        return () => {
            clearInterval(timer);
        };
    }, []);
    return (
        <>
            <Backdrop
                sx={(theme) => ({
                    color: '#003560',
                    zIndex: theme.zIndex.drawer + 1,
                    backdropFilter: 'blur(6px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.25)'
                })}
                open={props?.open}
                onClick={() => props?.close?.()}
            >
                <ECPPaper elevation={7} sx={{ padding: 2, borderRadius: '25px', backgroundColor: 'white' }}>
                    <div
                        style={{
                            position: 'relative', height: '200px', width: '200px',
                            display: 'flex', borderRadius: '25px',
                            alignItems: 'center', backgroundColor: 'white',
                            justifyContent: 'center', flexDirection: 'column'
                        }}>
                        <svg width="0" height="0">
                            <defs>
                                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="30%" stopColor="#003560" />
                                    <stop offset="90%" stopColor="#0081A7" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <CircularProgress sx={{
                            width: '127px !important',
                            height: '127px !important',
                            transform: 'rotate(-90deg) !important',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'center',
                            backgroundSize: '52px 52px',
                            position: 'relative',
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                backgroundImage: `url(${EnterpriseLogo})`,
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'center',
                                backgroundSize: '52px 52px',
                                transform: 'rotate(90deg)',
                                zIndex: 1,
                                pointerEvents: 'none'
                            },
                            '& .MuiCircularProgress-circle': {
                                stroke: 'url(#progressGradient)'
                            },
                            '& .MuiCircularProgress-track': {
                                stroke: '#262626'
                            }
                        }}
                            enableTrackSlot
                            variant="determinate"
                            color="secondary"
                            value={progress}
                        />

                        <div className="backdrop-status-text">
                            {props?.statusText || 'Loading...'}
                        </div>
                    </div>
                </ECPPaper>
            </Backdrop>
        </>
    )
}
export default ECPBackdrop