import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPGrid,
  ECPTypography,
  ECPTextField,
  ECPAlert,
  ECPPaper,
  ECPBarChart,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import "./volume-actions.scss";
import { store } from "ecp-store/store";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { createVolumeSnapshot, snapshotChartSummary } from "../../../slices/volume-action-slice";
import type { snapshotPayload } from "./types/volume-modal-types";
import { parseValueAndUnit } from "./utils/utils-function";
// import type { snapshotPayload } from "./types/volume-modal-types";

interface CreateVolumeSnapshotProps {
  isOpen: boolean;
  closeModal: () => void;
  showAlert: (message: any, type: any) => void;
  selectedVolume: any;
}

const CreateVolumeSnapshot = (props: CreateVolumeSnapshotProps) => {
  const { isOpen, selectedVolume, closeModal, showAlert } = props;

  const navigate = useNavigate();
  const isInUse = selectedVolume?.status === "In-use";
  const createLabel = `${Utils.translate(
    "storage.createVolumeSnapshot.creatBtn"
  )}${isInUse ? " (FORCE)" : ""}`;

  const dispatch = useDispatch();
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  type RootState = ReturnType<typeof store.getState>;
  const snapshotSummaryGrph = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.items?.snapshotSummary?.data
  );


  const data = Array.isArray(snapshotSummaryGrph) ? snapshotSummaryGrph : [];

  // Find the two records by title (safer than relying on index)
  const totalStorage = data.find(
    (d) => d?.title?.toLowerCase() === "total snapshot storage".toLowerCase()
  );
  const numberOfSnapshots = data.find(
    (d) => d?.title?.toLowerCase() === "number of snapshots".toLowerCase()
  );

  // Build chart props from each record
  const toChartProps = (
    rec:
      | {
        title?: string;
        subtitle?: string;
        max?: string | number;
        current?: string | number;
      }
      | undefined
  ) => {
    const title = rec?.title ?? "";
    const subtitle = rec?.subtitle ?? "";

    const { value: currVal, unit: currUnit } = parseValueAndUnit(rec?.current);
    const { value: maxVal, unit: maxUnit } = parseValueAndUnit(rec?.max);


    const value1 = currVal;
    const value2 = maxVal;

    // Format the labelRight. If units differ (edge case), fall back to subtitle.
    let labelRight: string;
    if (currUnit && maxUnit && currUnit !== maxUnit) {
      labelRight = subtitle || `${rec?.current} of ${rec?.max} Used`;
    } else if (currUnit || maxUnit) {
      const unit = currUnit || maxUnit; // best-effort
      labelRight = `${currVal} ${unit} of ${maxVal} ${unit} Used`;
    } else {
      // Count case (e.g., 9 of 10)
      labelRight = `${currVal} of ${maxVal} Used`;
    }

    // Left title: prefer record title; optionally normalize typos
    const leftTitle = title || "Snapshot";

    return { leftTitle, labelRight, value1, value2 };
  };

  const storageChart = toChartProps(totalStorage);
  const countChart = toChartProps(numberOfSnapshots);

  const handleClose = () => {
    closeModal();
    setName("");
    setDescription("");
  }

  const handleCreateSnpshot = async () => {

    const isEncrypted = selectedVolume?.encrypted?.toLowerCase();
    const payload: snapshotPayload = {
      name: name,
      description: description,
      metadata: {
        enc: isEncrypted
      }
    };


    try {
      const res = await dispatch(
        createVolumeSnapshot({
          snapshotPayload: payload,
          volume_id: selectedVolume?.id,
        })
      ).unwrap();
      dispatch(snapshotChartSummary());
      navigate("/storage/alpha-block-storage/snapshots", { state: { sucessMsg: res?.status?.message } });
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to create snapshot",
        "error"
      );
    } finally {
      handleClose();
    }
  };



  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate("storage.createVolumeSnapshot.title")}
      className="volume-actions-popup"
      body={
        <ECPGrid container spacing={2}>
          <ECPGrid size={12}>
            <ECPTypography variant="body2" className="top-text">
              {Utils.translate("storage.createVolumeSnapshot.subTitle")}
            </ECPTypography>
          </ECPGrid>
          {selectedVolume?.encrypted?.toLowerCase() == 'yes' && (
            <ECPGrid size={12}>
              <ECPAlert
                message={<>The selected source volume is encrypted. As a result, all snapshots created from this volume will automatically inherit the encryption settings and be displayed in the <strong>Encrypted Snapshots</strong> category.</>}
                severity="info"
                showCloseButton={false}
                variant="outlined"
                title="Encryption Inheritance"
                sx={{ background: 'white' }}
              />
            </ECPGrid>
          )}
          {isInUse && (
            <ECPGrid size={12}>
              <ECPAlert
                message={Utils.translate(
                  "storage.createVolumeSnapshot.warning"
                )}
                severity="warning"
                showCloseButton={false}
                className="create-volume-snpshot-alert"
                variant="outlined"
              />
            </ECPGrid>
          )}
          <ECPGrid size={12}>
            <ECPPaper elevation={1} className="create-snapshot-graph-card">
              <ECPTypography variant="h5" className="graph-title">
                Snapshot Limit
              </ECPTypography>
              <ECPBarChart
                labelRight={storageChart.labelRight}
                leftTitle={storageChart.leftTitle.replace("Gibibytes", "Gibibytes")}
                value1={storageChart.value1}
                value2={storageChart.value2}
                height={50}
                graphMargin={{ top: 0, right: 0, left: -43, bottom: -15 }}
              />
              <ECPBarChart
                labelRight={countChart.labelRight}
                leftTitle={countChart.leftTitle}
                value1={countChart.value1}
                value2={countChart.value2}
                height={50}
                graphMargin={{ top: 0, right: 0, left: -43, bottom: -15 }}
              />
            </ECPPaper>
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label={Utils.translate("storage.createVolumeSnapshot.name")}
              fullWidth
              required
              value={name ?? ""}
              ishelpertext={true}
              size="small"
              className="text-field-width"
              onChange={(e: React.ChangeEvent<HTMLInputElement | any>) =>
                setName(e.target.value)
              }
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPTextField
              variant="outlined"
              label="Description"
              fullWidth
              value={description ?? ""}
              ishelpertext={false}
              size="small"
              onChange={(
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
              ) => setDescription(e.target.value)}
              className="text-field-width"
              rows={5}
              multiline
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPBox className="button-container">
              <ECPButton
                variant="outlined"
                label={Utils.translate("storage.volumeExtend.canceldBtn")}
                className="cancelBtn"
                onClick={handleClose}
                sx={{width:"auto"}}
              />
              <ECPButton
                variant="contained"
                label={createLabel}
                //className={`createdBtn ${isInUse ? "force" : ""}`}
                 sx={{
                     width:"auto",
                     lineHeight:1.4,
                    }}
                disabled={!name}
                onClick={handleCreateSnpshot}
              />
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
      }
    />
  );
};

export default CreateVolumeSnapshot;
