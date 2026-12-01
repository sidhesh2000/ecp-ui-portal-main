import { ECPButton, ECPGrid, ECPMetadataSelection, ECPMuiIcon, ECPTypography } from 'ecp-design-system';
import './schedular-hints.scss';
import { Utils } from 'ecp-utils-lib';
import { useState } from 'react';

interface SchedularHintsProps {
    schedularHints: Array<any>;
    setSchedularHintsInfo: (schedularHints: Array<any>) => void;
}

const SchedularHints = (props: SchedularHintsProps) => {
    const [schedularHints, setSchedularHints] = useState(props.schedularHints);
    const onSchedularHintsSelect = (info: any) => {
        props.setSchedularHintsInfo(info);
    }
    const refreshAction = () => {
        setSchedularHints([]);
        props.setSchedularHintsInfo([]);
    }
    return (
        <>
            <ECPGrid container>
                <ECPGrid size={9}>
                    <ECPTypography fontSize={'small'}>
                        {Utils.translate('compute.launchInstance.schedularHintsPageInstruction')}
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid container size={3}>
                    <ECPGrid size={8} textAlign={'end'}>
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.refreshCaps')}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="Autorenew" />}
                            size="small"
                            sx={{width:"auto",
                                // color: "rgb(0, 129, 167)", 
                                // border: "1px solid rgb(0, 129, 167)"
                            }}
                            type="button"
                            onClick={() => refreshAction()}
                        />
                    </ECPGrid>
                    <div style={{display:"none"}}>
                    <ECPGrid size={4} textAlign={'end'}>
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.helpCaps')}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="HelpOutline" />}
                            size="small"
                            color="primary"
                            type="button"
                        />
                    </ECPGrid>
                    </div>
                </ECPGrid>
            </ECPGrid>

             <ECPGrid container>
                <ECPGrid size={8} sx={{ margin: "20px 0", position: "relative", left: "6px" }}>
                    <ECPMetadataSelection
                        isShowBulkUpload={false}
                        heading=''
                        metadataList={schedularHints}
                        onMetadataSelect={onSchedularHintsSelect} />
                </ECPGrid>
                <ECPGrid size={4}></ECPGrid>
            </ECPGrid>
        </>
    )
}

export default SchedularHints;