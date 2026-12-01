import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchStackTemplate } from "../../../slices/stack-template-slice";
import {
  ECPBox,
  ECPGrid,
  ECPPaper,
  ECPButton,
  ECPMuiIcon,
} from "ecp-design-system";
import "./stack-detail-template.scss";

type Props = {
  stackId: string;
};

const StackTemplate = ({ stackId }: Props) => {
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;
  const templateData = useSelector(
    (state: RootState) => state?.stackTemplateReducer?.items?.data
  );
  const status = useSelector(
    (state: RootState) => state?.stackTemplateReducer?.status
  );
  const [templateContent, setTemplateContent] = useState<string>("");

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchStackTemplate({ stackId }));
    } else if (status === "succeeded" && templateData) {
      setTemplateContent(templateData?.template || "");
    }
  }, [stackId, status, templateData, dispatch]);

  const handleDownload = async () => {
    try {
      const response = await fetch(
        `/orchestration/stacks/${stackId}/template?download=1`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
          credentials: "include",
        }
      );

      if (response.ok) {
        const blob = await response.blob();

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `stack-${stackId}-template.yaml`;
        document.body.appendChild(link);
        link.click();

        // Clean up
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        throw new Error("Download failed");
      }
    } catch (error) {
      console.error("Error downloading template:", error);
      window.open(
        `/orchestration/stacks/${stackId}/template?download=1`,
        "_blank"
      );
    }
  };

  return (
    <ECPGrid size={12}>
      <ECPBox className="stack-template-detailbox">
        <ECPGrid size={12}>
          <ECPBox className="stack-template-downloadbtn">
            <ECPButton
              label="Download Template"
              variant="outlined"
              onClick={handleDownload}
              startIcon={<ECPMuiIcon iconName="Download" />}
              sx={{width:"auto"}}
            />
          </ECPBox>
        </ECPGrid>

        <ECPGrid size={12} className="stack-template-responsebox">
          <ECPPaper className="stack-template-responsepaper">
            <pre className="stack-template-precode">
              <code>{templateContent || "Loading template..."}</code>
            </pre>
          </ECPPaper>
        </ECPGrid>
      </ECPBox>
    </ECPGrid>
  );
};

export default StackTemplate;
