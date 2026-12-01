import { Chip, Switch, TextField } from '@mui/material';
import { ECPBox, ECPGrid } from '../layout';
import ECPTypography from '../typography';
import './ecp-metadata-selection.scss';
import ECPButton from '../buttons/ecp-button';
import { useState, useEffect } from 'react';
import ECPIcon from '../icons/ecp-icon';

interface MetadataSelectionInfo {
    key?: string,
    value?: string,
    isSelect?: boolean;
    isEditable?: boolean;
}

interface ECPMetadataSelectionProps {
    isShowBulkUpload?: boolean;
    heading?: string;
    metadataList?: Array<MetadataSelectionInfo>;
    isDisabled?: boolean;
    onMetadataSelect: (info: Array<MetadataSelectionInfo>) => void;
    baremetalCreation?: boolean;
    instance?: boolean;
    onAttemptedDefaultKeyModification?: (attempted: boolean) => void;
    immutableKeyMessage?: string;
}

const ECPMetadataSelection = (props: ECPMetadataSelectionProps) => {
    const { isDisabled = false, baremetalCreation, instance = false } = props;
    const defaultBaremetalKeys = instance ? ['instance-type', 'Resources-GPU', 'enc'] : [];

    // Normalize key by removing special characters and converting to lowercase
    const normalizeKey = (key: string): string => {
        return key.toLowerCase().replace(/[-_\s]/g, '');
    };

    // Check if key matches any default baremetal key (case insensitive, ignoring special chars)
    const isDefaultKey = (key: string): boolean => {
        const normalizedInput = normalizeKey(key);
        return defaultBaremetalKeys.some(defaultKey => normalizeKey(defaultKey) === normalizedInput);
    };

    const label = { inputProps: { 'aria-label': 'Bulk Metadata Edit' } };
    const [checked, setChecked] = useState(false);
    const [unsavedStatus, setUnsavedStatus] = useState(false);
    const [btnLabel, setBtnLabel] = useState('ADD');
    const [updatedChipIndex, setUpdatedChipIndex] = useState(-1);
    const [isChangeDone, setIsChangeDone] = useState(false);
    const [keyValuePair, setKeyValuePair] = useState<MetadataSelectionInfo>({ key: '', value: '', isSelect: false });

    // Initialize metadata list and mark default fields as non-editable
    const initializeMetadataList = () => {
        //  const defaultBaremetalKeys = ['instance-type', 'Resources-GPU'];
        return (props.metadataList ?? []).map((item: MetadataSelectionInfo) => {
            // If isEditable is already set, keep it; otherwise check if it's a default key
            if (item.isEditable !== undefined) {
                return item;
            }
            return {
                ...item,
                isEditable: !isDefaultKey(item.key || '')
            };
        });
    };

    const [keyValuePairList, setKeyValuePairList] = useState<Array<MetadataSelectionInfo>>(initializeMetadataList());
    const [keyValuePairText, setKeyValuePairText] = useState('');
    const [duplicateKeyStatus, setDuplicateKeyStatus] = useState({ status: false, messsge: '' });
    const [immutableKeyStatus, setImmutableKeyStatus] = useState({ status: false, messsge: '' });

    // Sync metadata list when props change
    useEffect(() => {
        setKeyValuePairList(initializeMetadataList());
    }, [props.metadataList]);

    const addKeyValuePair = () => {
        if (!duplicateKeyStatus.status && !immutableKeyStatus.status) {
            if (keyValuePair.key !== '' && keyValuePair.value !== '') {
                // const defaultBaremetalKeys = ['instance-type', 'Resources-GPU'];
                const newItem = {
                    ...keyValuePair,
                    isEditable: !isDefaultKey(keyValuePair.key || '')
                };

                if (btnLabel === 'ADD') {
                    const tempKeyValuePairList = [...keyValuePairList, newItem];
                    props.onMetadataSelect(tempKeyValuePairList);
                    setKeyValuePairList(tempKeyValuePairList);
                } else {
                    keyValuePairList[updatedChipIndex] = newItem;
                    props.onMetadataSelect(keyValuePairList);
                    setKeyValuePairList(keyValuePairList);
                }
                setKeyValuePair({ key: '', value: '', isSelect: false });
                setUpdatedChipIndex(-1);
                setIsChangeDone(false);
                setBtnLabel('ADD');
                setUnsavedStatus(false);
                setImmutableKeyStatus({ status: false, messsge: '' });
            }
        }
    }

    const handleDelete = (index: number) => {
        // Prevent deletion of non-editable items
        if (keyValuePairList[index].isEditable === false) {
            return;
        }

        const tempKeyValuePairList = [...keyValuePairList];
        tempKeyValuePairList.splice(index, 1);
        setKeyValuePairList(tempKeyValuePairList);
        props.onMetadataSelect([...tempKeyValuePairList]);
        setKeyValuePair({ key: '', value: '', isSelect: false });
        setUpdatedChipIndex(-1);
        setIsChangeDone(false);
        setBtnLabel('ADD');
        setUnsavedStatus(false);
    }

    const convertKeyValuePairText = () => {
        const keyValuePairTextArr: Array<MetadataSelectionInfo> = [];
        //const defaultBaremetalKeys = ['instance-type', 'Resources-GPU'];
        let attemptedDefaultKeyAdd = false;

        // Preserve default baremetal keys when converting from bulk edit text
        if (baremetalCreation) {
            const defaultKeys = keyValuePairList.filter((item: MetadataSelectionInfo) => item.key && isDefaultKey(item.key));
            keyValuePairTextArr.push(...defaultKeys);
        }

        keyValuePairText.trim().replace(/,$/, '').split(',').forEach((keyValuePair) => {
            const keyValuePairArr = keyValuePair.split('=');
            if (keyValuePairArr[1] !== undefined) {
                const key = keyValuePairArr[0].trim();
                // Detect if user tried to add a default key
                if (isDefaultKey(key)) {
                    attemptedDefaultKeyAdd = true;
                    // Skip adding default keys when converting from bulk text
                    return;
                }
                const item: any = {
                    key: key,
                    value: keyValuePairArr[1].trim(),
                    isSelect: false,
                    isEditable: !isDefaultKey(key)
                };
                keyValuePairTextArr.push(item);
            }
        });

        // Call callback if provided to notify parent of attempted default key modification
        if (props.onAttemptedDefaultKeyModification) {
            props.onAttemptedDefaultKeyModification(attemptedDefaultKeyAdd);
        }

        props.onMetadataSelect([...keyValuePairTextArr]);
        setKeyValuePairList([...keyValuePairTextArr]);
    }

    const updateKeyValue = (index: number) => {
        // Check if the item is editable before allowing updates
        if (keyValuePairList[index].isEditable === false) {
            return;
        }

        if (!checked) {
            if (!isChangeDone) {
                setBtnLabel('UPDATE');
                setUpdatedChipIndex(index);
                setKeyValuePair({
                    key: keyValuePairList[index].key,
                    value: keyValuePairList[index].value,
                    isSelect: true
                });

                let tempKeyValuePairList = keyValuePairList.map((keyValuePair: MetadataSelectionInfo) => {
                    return { ...keyValuePair, isSelect: false }
                });
                tempKeyValuePairList[index].isSelect = true;
                setKeyValuePairList(tempKeyValuePairList);
            } else {
                setUnsavedStatus(true);
            }
        }
    }

    const changeMode = (isMode: boolean) => {
        setChecked(isMode);
        // When switching to bulk edit mode, exclude default baremetal fields
        // const defaultBaremetalKeys = ['instance-type', 'Resources-GPU'];
        const filteredList = isMode && baremetalCreation
            ? keyValuePairList.filter((item: MetadataSelectionInfo) => item.key && !isDefaultKey(item.key))
            : keyValuePairList;
        const tempKeyValuePairTxt = filteredList.map((keyPair: MetadataSelectionInfo) => `${keyPair.key}=${keyPair.value}`).join(',')
        setKeyValuePairText(tempKeyValuePairTxt);

        // Reset form when switching to bulk edit mode
        if (isMode) {
            let tempKeyValuePairList = keyValuePairList.map((keyValuePair: MetadataSelectionInfo) => {
                return { ...keyValuePair, isSelect: false }
            });
            setKeyValuePairList(tempKeyValuePairList);
            setKeyValuePair({ key: '', value: '', isSelect: false });
            setUpdatedChipIndex(-1);
            setIsChangeDone(false);
            setBtnLabel('ADD');
            setUnsavedStatus(false);
            setDuplicateKeyStatus({ status: false, messsge: '' });
            setImmutableKeyStatus({ status: false, messsge: '' });
        }
    }

    const resetKeyValuePair = () => {
        let tempKeyValuePairList = keyValuePairList.map((keyValuePair: MetadataSelectionInfo) => {
            return { ...keyValuePair, isSelect: false }
        });
        setKeyValuePairList(tempKeyValuePairList);
        setKeyValuePair({ key: '', value: '', isSelect: false });
        setUpdatedChipIndex(-1);
        setIsChangeDone(false);
        setBtnLabel('ADD');
        setUnsavedStatus(false);
        setDuplicateKeyStatus({ status: false, messsge: '' });
        setImmutableKeyStatus({ status: false, messsge: '' });
    }

    return (
        <>
            {props?.heading &&
                <ECPTypography sx={{ fontSize: "18px", fontWeight: "600", marginBottom: "25px" }}>
                    {props?.heading}
                </ECPTypography>
            }

            {!isDisabled && (
                <>
                    {unsavedStatus && (
                        <ECPBox
                            sx={{ background: "beige", padding: "7px 6px", color: "brown" }}
                        >
                            <ECPIcon iconName="WarningAmber" />
                            <ECPTypography sx={{ fontSize: "13px" }}>
                                You Have Unsaved Changes. Save Or Discard Them To Edit Another
                                Metadata.
                            </ECPTypography>
                        </ECPBox>
                    )}
                </>
            )}
            {(!isDisabled || props.isShowBulkUpload) && (
                <ECPBox sx={{ marginBottom: "15px" }}>
                    <ECPTypography>
                        Bulk Metadata {updatedChipIndex === -1 ? "Edit" : "Update"}{" "}
                        <Switch
                            checked={checked}
                            onChange={(event) => changeMode(event.target.checked)}
                            {...label}
                        />
                    </ECPTypography>
                    <ECPTypography sx={{ fontSize: "12px", color: "#adadad" }}>
                        Use Bulk Upload To Quickly Add Multiple Metadata Entries In One
                        Step.
                    </ECPTypography>
                </ECPBox>
            )}

            {
                !checked ?
                    <>
                        {!isDisabled && <ECPBox>
                            <TextField id="outlined-basic" label="Key" variant="outlined"
                                value={keyValuePair.key}
                                onChange={(event) => {
                                    //const defaultBaremetalKeys = ['instance-type', 'Resources-GPU'];
                                    const inputValue = event.target.value;

                                    // Check for immutable keys when instance=true
                                    if (instance && isDefaultKey(inputValue)) {
                                        setImmutableKeyStatus({
                                            status: true,
                                            messsge: props.immutableKeyMessage ?? ''
                                        });
                                        setDuplicateKeyStatus({
                                            status: false,
                                            messsge: ""
                                        });
                                    } else if (keyValuePairList.findIndex((keyValue: MetadataSelectionInfo) => keyValue.key === inputValue) === -1) {
                                        setDuplicateKeyStatus({
                                            status: false,
                                            messsge: ""
                                        });
                                        setImmutableKeyStatus({
                                            status: false,
                                            messsge: ""
                                        });
                                        setIsChangeDone(true);
                                    } else {
                                        setDuplicateKeyStatus({
                                            status: true,
                                            messsge: "Duplicate Key"
                                        });
                                        setImmutableKeyStatus({
                                            status: false,
                                            messsge: ""
                                        });
                                    }
                                    setKeyValuePair({ ...keyValuePair, key: inputValue })
                                }} sx={{
                                    '& .MuiInputBase-root': {
                                        width: "200px"
                                    }
                                }} error={duplicateKeyStatus.status || immutableKeyStatus.status} helperText={duplicateKeyStatus.messsge || immutableKeyStatus.messsge} />
                            <TextField id="outlined-basic" label="Value" variant="outlined" value={keyValuePair.value} onChange={(event) => {
                                setIsChangeDone(true);
                                setKeyValuePair({ ...keyValuePair, value: event.target.value })
                            }} sx={{
                                '& .MuiInputBase-root': {
                                    width: "300px"
                                }
                            }}
                            />
                            <ECPButton label={btnLabel}
                                onClick={addKeyValuePair}
                                disabled={duplicateKeyStatus.status || immutableKeyStatus.status}
                                sx={{ background: "rgb(0, 129, 167)", position: "relative", top: "3px", left: "12px" }}></ECPButton>
                            {
                                updatedChipIndex !== -1 &&
                                <ECPButton label={'RESET'} variant="outlined" onClick={() => resetKeyValuePair()} sx={{ color: "rgb(0, 129, 167)", border: "1px solid rgb(0, 129, 167)", marginLeft: "10px", position: "relative", top: "3px", left: "12px" }}></ECPButton>
                            }

                        </ECPBox>}

                        {
                            keyValuePairList.length > 0 &&
                            <>
                                {!isDisabled && <ECPTypography sx={{ fontSize: "12px", color: "rgba(25, 118, 210, 0.7)", padding: "7px 0", marginTop: "25px" }}>
                                    Click A Tag To Edit. Use The Delete Icon To Remove It.
                                </ECPTypography>}

                                <ECPBox sx={{ background: "#eee", padding: "10px", borderRadius: "6px" }}>
                                    {
                                        keyValuePairList.map((keyValue: any, index: number) => {
                                            return (
                                                <Chip key={keyValue.key}
                                                    disabled={isDisabled || keyValue.isEditable === false}
                                                    label={`${keyValue.key}=${keyValue.value}`}
                                                    sx={{ margin: "5px" }}
                                                    variant={keyValue.isSelect ? 'filled' : 'outlined'}
                                                    color='primary'
                                                    {...(keyValue.isEditable !== false && !isDisabled ? {
                                                        onClick: () => updateKeyValue(index),
                                                        onDelete: () => handleDelete(index)
                                                    } : {})}
                                                    className={isDisabled || keyValue.isEditable === false ? "key-value-chip-disabled" : ""} />
                                            )
                                        })
                                    }
                                </ECPBox>
                            </>
                        }
                    </> :
                    <>
                        <TextField id="outlined-basic" label="Metadata" variant="outlined" multiline
                            minRows={6} fullWidth value={keyValuePairText}
                            onChange={(event) => setKeyValuePairText(event.target.value)}
                            onBlur={() => convertKeyValuePairText()} sx={{
                                '& .MuiInputBase-root': {
                                    width: "650px",
                                    height: "180px",
                                    '& .MuiInputBase-input': {
                                        height: "170px !important",
                                        overflow: "auto !important"
                                    }
                                }
                            }}
                        />
                    </>
            }

        </>
    )
}

export default ECPMetadataSelection;