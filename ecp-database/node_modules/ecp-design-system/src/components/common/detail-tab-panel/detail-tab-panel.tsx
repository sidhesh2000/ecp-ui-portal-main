import ECPBox from '../../layout/ecp-box';
import ECPGrid from '../../layout/ecp-grid';

interface KeyValueTableProps {
  rows: [string, React.ReactNode][];
  columns?: number;
}
const DetailTabPanel = ({
  rows,
  columns = 8,
}: KeyValueTableProps) => (

  <>
    {rows.map(([label, value]) => (
      <>
        <ECPBox sx={{ paddingLeft: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }, fontFamily: "poppins" }}>

          <ECPGrid container columns={columns}
          >
            <ECPGrid container size={2} sx={{
              justifyContent: "flex-end",
              color: "#262626",
              fontWeight: "500",
              padding: "0px 8px",
              fontSize: '16px',
              borderBottom: "1px solid #0000001F",
              textAlign: 'right',
              wordBreak: "break-word",
              overflowWrap: "break-word",

            }}>
              {label}
            </ECPGrid>

            <ECPGrid container size={columns - 3} sx={{
              justifyContent: "flex-start",
              padding: "0px 8px",
              fontSize: '16px',
              color: "#262626",
              borderBottom: "1px solid #0000001F",
              wordBreak: "break-all"
            }}>
              {value}
            </ECPGrid>

            <ECPGrid container size={1} ></ECPGrid>
          </ECPGrid>
        </ECPBox>
      </>

    ))}
  </>
);

export default DetailTabPanel;

