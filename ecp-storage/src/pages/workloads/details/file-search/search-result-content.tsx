import { ECPBox, ECPButton, ECPGrid } from "ecp-design-system";
import "./search-result-content.scss";

type Props = {
  data: any[];
  fields: any[];
  onMount: () => void
};
const AccordionContent = ({ data, fields, onMount}: Props) => {
  return (
    <ECPGrid container className="content-container">
      <ECPGrid size={4}>
        {fields.slice(0, 5).map((field: any) => (
          <div key={field.value}>
            <span className="field-value">
              <strong className="field-label">{field.label}:</strong>{" "}
              {data[field.value] || "—"}
            </span>
          </div>
        ))}
      </ECPGrid>
      <ECPGrid size={1} />
      {/* RIGHT COLUMN */}
      <ECPGrid size={3}>
        {fields.slice(5).map((field: any) => (
          <div key={field.value}>
            <span className="field-value">
              <strong className="field-label">{field.label}:</strong>{" "}
              {data[field.value] || "—"}
            </span>
          </div>
        ))}
      </ECPGrid>

      {/* BUTTON COLUMN */}
      <ECPGrid size={4}>
        <ECPBox className="btn-container">
        <ECPButton
          label="VIEW SNAPSHOT"
          variant="outlined"
          className="view-snapshot-btn"
        />
        <ECPButton
          label="MOUNT SNAPSHOT"
          variant="contained"
          className="mount-snapshot-btn"
          onClick={onMount}
        />
        </ECPBox>
      </ECPGrid>

    </ECPGrid>
  );
};

export default AccordionContent;
