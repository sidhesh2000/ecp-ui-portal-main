import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { ECPGrid, ECPBox, ECPMuiIcon , ECPButton } from "ecp-design-system";
import { fetchConsolDetails } from '../../../slices/console-slice';
import { Box, Typography, IconButton } from "@mui/material";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import { Utils } from "ecp-utils-lib";
import "./console.scss";

type Props = {
  instanceId: string;
};

const Console = ({ instanceId }: Props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;
  const consoleItem = useSelector((state: RootState) => state.computeConsoleReducer.items);
  const status = useSelector((state: RootState) => state?.computeConsoleReducer.status);
  // const [consoleData, setConsoleData] = useState([]);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchConsolDetails({ instanceId }));
    } else if (status === 'succeeded') {
      // setConsoleData(consoleItem);
    }
  }, [instanceId, status]);

  useEffect(() => {
    const appContainer = document.getElementById("app-container");
    if (appContainer) {
      appContainer.style.filter = fullscreen ? "blur(8px)" : "none";
      appContainer.style.pointerEvents = fullscreen ? "none" : "auto";
    }
  }, [fullscreen]);

  const handleOpenFullConsole = () => {
    navigate(`/compute/full-console/${instanceId}`);
  };

  return (
    <ECPBox padding="16px">
      {/* Normal Console View */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", pb: "10px" }}>
        <Typography variant="h6" className="console-heading" sx={{ marginLeft: 0 }}>
          {Utils.translate('compute.pageTitle.consoleTitle')}
        </Typography>
        <ECPButton
          variant="outlined"
          onClick={handleOpenFullConsole}
          sx={{
            width:"auto",
            // backgroundColor: "white",
            // color: "#003560",
            // fontSize: "0.8125rem",
            // lineHeight: "22px",
            // letterSpacing: "0.46px",
            // border: '1px solid #00356080',
            // borderRadius: "5px",
            // marginRight: 0,
          }}
          label={Utils.translate('compute.console.openFullConsole')}
        />
      </Box>

      <iframe
        src={consoleItem?.data?.[0]?.url}
        title="Instance Console"
        style={{
          width: "100%",
          height: "95vh",
          border: "none",
        }}
        allowFullScreen
      />

      {/* Fullscreen Overlay */}
      {fullscreen &&
        ReactDOM.createPortal(
          <ECPGrid size={12}>
            <IconButton className="close-icon" onClick={() => setFullscreen(false)}>
              <ECPMuiIcon iconName='Close' />
            </IconButton>
            <iframe
              src={consoleItem?.data?.[0]?.url}
              title="Full Console"
              style={{
                width: "100%",
                // height: "100%",
                border: "none",
                backgroundColor: "black",
              }}
              allowFullScreen
            />
          </ECPGrid>,
          document.body
        )}
    </ECPBox>
  );
};

export default Console;
