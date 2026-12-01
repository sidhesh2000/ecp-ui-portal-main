import { ECPBox, ECPButton, ECPCheckbox, ECPGrid, ECPMuiIcon, ECPSelect, ECPTypography } from 'ecp-design-system';
import './configration.scss';
import { Utils } from 'ecp-utils-lib';
import { useEffect, useRef, useState } from 'react';
import { TextField } from '@mui/material';

interface ConfigrationInfoProps {
    configrationInfo: any;
    setConfigrationInfo: (configrationInfo: any) => void;
}

const Configration = (props: ConfigrationInfoProps) => {
    const [newKey, setNewKey] = useState({ name: "", type: "", public_key: "" });
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [diskPartition, setDiskPartition] = useState(props.configrationInfo.diskPartition);
    const [configDrive, setConfigDrive] = useState(props.configrationInfo.configDrive);
    const [diskPartitionOption] = useState<Array<{ label: string; value: any }>>([
        { label: 'Automatic', value: 'automatic' },
        { label: 'Manual', value: 'manual' }
    ]);

    useEffect(() => {
        props.setConfigrationInfo({
            diskPartition,
            configDrive,
            userData: newKey.public_key
        })
    }, [diskPartition, configDrive, newKey])

    const handleChooseFileClick = () => {
        fileInputRef.current?.click();
    };
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Only allow text or key files
        if (!file.name.endsWith(".pub") && !file?.name?.endsWith(".txt")) {
            alert("Please upload a .pub or .txt file");
            return;
        }
        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event?.target?.result as string;
            setNewKey((prev: any) => ({ ...prev, public_key: text }));
            if (fileInputRef?.current) fileInputRef.current.value = "";
        };
        reader.readAsText(file);
    }

    return (
        <>
            <ECPGrid container>
                <ECPGrid size={9}>
                    <ECPTypography fontSize={'small'}>
                        {Utils.translate('compute.launchInstance.configrationPageInstruction')}
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid container size={3}>
                    <ECPGrid size={8} textAlign={'end'}>
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.refreshCaps')}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="Autorenew" />}
                            size="small"
                            sx={{ width:"auto",
                                // color: "rgb(0, 129, 167)",
                                //  border: "1px solid rgb(0, 129, 167)" 
                                }}
                            type="button"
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

            <ECPTypography sx={{ marginTop: "20px" }}>
                Load Customization Script from a file
            </ECPTypography>

            <ECPGrid container sx={{ marginTop: "10px" }}>
                <ECPGrid size={5}>
                    <ECPBox className="import-section">
                        <ECPBox className="upload-box"
                            sx={{ width: '44.5%' }}
                            onClick={handleChooseFileClick}>
                            <ECPMuiIcon iconName="UploadFile" sx={{ color: "#1976D2" }} />
                            <ECPTypography variant="body2" className="upload-text">
                                <a
                                role="button"
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleChooseFileClick();
                                    }}
                                >
                                    Choose file
                                </a>{" "}
                                or drag and drop
                            </ECPTypography>
                            <ECPTypography variant="caption" className="upload-caption">
                                {Utils.translate("compute.KeyPairs.uploadFileFormatText")}
                            </ECPTypography>
                            <input
                                type="file"
                                className="file-input"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                            />
                        </ECPBox>
                    </ECPBox>
                    <ECPGrid container sx={{ margin: "30px 0" }}>
                        <ECPGrid size={6}>
                            <ECPSelect
                                label={'Disk Partition'}
                                options={diskPartitionOption}
                                value={diskPartition}
                                size='small'
                                onChange={(event: any) => setDiskPartition(event.target.value)}
                            >
                            </ECPSelect>
                        </ECPGrid>
                        <ECPGrid size={6} sx={{ textAlign: "end" }}>
                            <ECPCheckbox
                                label="Configration Drive"
                                checked={configDrive}
                                onChange={(_e: React.ChangeEvent<HTMLInputElement>, checked: boolean) => setConfigDrive(checked)}
                            />
                        </ECPGrid>
                    </ECPGrid>
                </ECPGrid>
                <ECPGrid size={7}>
                    <TextField id="outlined-basic" label="Customization Script" variant="outlined" multiline
                        minRows={6} fullWidth sx={{
                            marginLeft: "13px",
                            '& .MuiInputBase-root': {
                                width: "694px",
                                height: "205px",
                                '& .MuiInputBase-input': {
                                    height: "170px !important",
                                    overflow: "auto !important"
                                }
                            }
                        }}
                        value={newKey.public_key || ""}
                        onChange={(e) =>
                            setNewKey((prev: any) => ({
                                ...prev,
                                public_key: e.target.value,
                            }))
                        } />
                </ECPGrid>
            </ECPGrid>
        </>
    )
}

export default Configration;