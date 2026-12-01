import { ECPBox, ECPGrid } from "ecp-design-system";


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

        <ECPBox sx={{ paddingLeft: "16px",fontFamily:"poppins" }}>

          <ECPGrid container columns={columns} 
          // columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
          >
            <ECPGrid container size={2}  sx={{
              justifyContent: "flex-end", color: "#262626",
              fontWeight: "500",
              padding: "0px 8px",
              fontSize: '16px',
              borderBottom: "1px solid #0000001F"
            }}>
              {label}
            </ECPGrid>

            <ECPGrid container size={columns - 3}  sx={{
              justifyContent: "flex-start",
               padding: "0px 8px",
               fontSize: '16px',
              color: "#262626",
              borderBottom: "1px solid #0000001F"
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

