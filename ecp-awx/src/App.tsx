// @ts-nocheck
import { ECPBox, ECPGrid, ecpTheme, ThemeProvider } from "ecp-design-system";
import "./App.css";
import Router from "./routes/router";

function App() {
  return (
    <ThemeProvider theme={ecpTheme}>
      <ECPBox
        sx={{
          marginLeft: { laptop: "16px", desktop: "24px", monitorL: "24px", monitorXL: "32px" },
          marginRight: { laptop: "16px", desktop: "24px", monitorL: "24px", monitorXL: "32px" },
        }}
      >
        <ECPGrid
          container
          columns={12}
          rowSpacing={{ laptop: "16px", desktop: "16px", monitorL: "24px", monitorXL: "24px" }}
          columnSpacing={{ laptop: "16px", desktop: "16px", monitorL: "24px", monitorXL: "24px" }}
        >
          <Router />
        </ECPGrid>
      </ECPBox>
    </ThemeProvider>
  );
}

export default App;
