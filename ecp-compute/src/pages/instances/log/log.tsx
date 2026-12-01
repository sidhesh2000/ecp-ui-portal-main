import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { fetchLogDetails } from '../../../slices/log-slice';
import { ECPGrid ,ECPButton} from "ecp-design-system";
import { Box, Typography, Paper, Button, TextField, Divider } from "@mui/material";
import { useNavigate } from 'react-router-dom';
import { Utils } from "ecp-utils-lib";
import './log.scss';

type Props = {
  instanceId: string;
};

const Log = ({ instanceId }: Props) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;
  const logItem = useSelector((state: RootState) => state?.computeLogReducer?.items?.data);
  const status = useSelector((state: RootState) => state?.computeLogReducer?.status);

  // const [logData, setLogData] = useState<ApiResponse>({ data: [] });
  const [logLength, setLogLength] = useState(35);

  const obj = {
    instanceId: instanceId,
    dataLength: logLength
  };


  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchLogDetails(obj));
    }
  }, [instanceId, status]);


  const handleLogLength = () => {
    dispatch(fetchLogDetails(obj));
  }

  const handleOpenFullLogTab = () => {
    navigate(`/compute/full-log/${instanceId}`);
  };

  return (
      <Box className="log-container" style={{ paddingLeft: "16px" }}>
        <ECPGrid size={12}>
          <Box className="log-toolbar">
            <Typography variant="h6" className="log-heading">
              {Utils.translate('compute.log.instanceConsoleLog')}
            </Typography>
            <Box className="separation">
              <Divider className="log-divider" />
              <Typography variant="body2" className="log-length-label">
                Log Length
              </Typography>
              <span className='loglength-textfield'>
                <TextField
                  sx={{ width: '80px', '& .MuiInputBase-root': { width: '100%' } }}
                  type="text"
                  size="small"
                  value={logLength > 0 ? logLength : ''}
                  onChange={(e) => setLogLength(Number(e.target.value))}
                  className="log-length-input"
                />
              </span>
              <Button variant="contained" color="primary" className="log-go-btn"
                onClick={() => handleLogLength()}>
                Go
              </Button>
              <ECPButton
                variant="outlined"
                //className="log-btn"
                onClick={handleOpenFullLogTab}
                label={Utils.translate('compute.log.goToFullLog')}
              />
                
              
            </Box>
          </Box>
        </ECPGrid>

        <ECPGrid size={12}>
          <Paper className="log-box" sx={{  height: "95vh" }}>
            <pre><code>
              {logItem?.[0]?.output?.output}
            </code></pre>
          </Paper>
        </ECPGrid>
      </Box>
  );
};

export default Log;
