import { type FC } from "react";
import { ECPBox, ECPGrid, ECPTypography } from "ecp-design-system";

export interface FlavorDetails {
  flavor_name: string;
  flavor_id: string;
  vcpus: string;
  ram: string;
  disk: string;
}

interface FlavourProps {
  details: FlavorDetails;
}
const FlavorPopper: FC<FlavourProps> = (props) => {
  const { details } = props;

  return (
    <ECPBox className="flavor-parent-container">
      {/* Header strip */}
      <ECPBox className="flavor-header">
        <ECPTypography variant="caption" className="flavour-title">
          FLAVOR DETAILS: {details.flavor_name}
        </ECPTypography>
      </ECPBox>

      <ECPBox
        className="flavor-table-wrap"
      >
        <ECPGrid
          container
          className="flavor-table"
        >
          <GridRow label="ID" value={details.flavor_id} />
          <GridRow label="VCPUS" value={details.vcpus} />
          <GridRow label="RAM" value={details.ram} />
          <GridRow label="SIZE" value={details.disk} last />
        </ECPGrid>
      </ECPBox>
    </ECPBox>
  );
};

export default FlavorPopper;

function GridRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <>
      {/* Left cell */}
      <ECPGrid
        size={3}
        className={`flavor-gridRow-left-cell ${last ? "flavor-borderBottom-dynamic-none" : "flavor-borderBottom-dynamic"}`}
      >
        <ECPTypography
          variant="caption"
          className="left-cell-text"
        >
          {label}
        </ECPTypography>
      </ECPGrid>

      {/* Right cell */}
      <ECPGrid
        size={9}
        className={`flavor-gridRow-right-cell ${last ? "flavor-borderBottom-dynamic-none" : "flavor-borderBottom-dynamic"}`}
      >
        <ECPTypography variant="caption">{value}</ECPTypography>
      </ECPGrid>
    </>
  );
}
