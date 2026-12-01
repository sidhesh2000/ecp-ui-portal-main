import { ECPBox, ECPMetadataSelection, ECPTypography } from "ecp-design-system";
import { type FC } from "react";
import type { MetadataSelectionInfo } from "../../type/types";

interface CreateMetaDataProps {
  setForm: (e: any) => void;
  metaData?: MetadataSelectionInfo[];
  isEdit?: boolean;
}

const CreateMetaData: FC<CreateMetaDataProps> = (props) => {
  const { setForm, metaData, isEdit } = props;

  const onMetadataSelect = (info: MetadataSelectionInfo[]) => {
    setForm((prev: any) => ({ ...prev, metadata: info }));
  };

  return (
    <ECPBox className="create-meta-data-image-parent-container">
      {!isEdit ? (
        <ECPTypography mb="32px">
          Create metadata by entering values in the key–value fields below, or
          use bulk upload to add multiple metadata entries in one step. Added
          metadata can be edited or removed anytime.
        </ECPTypography>
      ) : (
        <ECPTypography variant="h6" className="section-title">
          Meta Data Details
        </ECPTypography>
      )}

      <ECPMetadataSelection
        onMetadataSelect={onMetadataSelect}
        metadataList={metaData}
        isDisabled={isEdit}
      />
    </ECPBox>
  );
};

export default CreateMetaData;
