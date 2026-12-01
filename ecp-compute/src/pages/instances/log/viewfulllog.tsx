import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { ECPGrid } from "ecp-design-system";
import { fetchLogDetails } from '../../../slices/log-slice';
import { Box, Paper } from "@mui/material";
import { useParams } from "react-router-dom";
//import { useNavigate } from 'react-router-dom';
//import { Utils } from "ecp-utils-lib";
import './full-log.scss';

type ConsoleOutput = {
  output?: string;
};

type DataItem = {
  instance_id: string;
  length: number;
  output?: ConsoleOutput;
};

type ApiResponse = {
  data: DataItem[];
};

const FullLog = () => {
  const dispatch = useDispatch();
  //const navigate = useNavigate();

  const { id } = useParams();
  const [logData, setLogData] = useState<ApiResponse>({ data: [] });

  type RootState = ReturnType<typeof store.getState>;
  const logItem = useSelector((state: RootState) => state.computeLogReducer.items);
  const status = useSelector((state: RootState) => state.computeLogReducer.status);

  useEffect(() => {
    if (!id) return;

    const params = {
      instanceId: id,
      dataLength: 10000, // full log length
    };
    dispatch(fetchLogDetails(params));
  }, [dispatch, id]);

  useEffect(() => {
    if (status === 'succeeded') {
      setLogData(logItem);
    }
  }, [status]);

  const htmlText: string =
    logData?.data?.length && logData.data[0].output?.output
      ? logData.data[0].output.output.replace(/\n/g, '<br/>')
      : 'No log data available.';

  return (
    <ECPGrid size={12}>
      <Box className="full-log-container">
        {/* <ECPGrid size={12}>
        <Box className="full-console-header">
          <Button variant="outlined" sx={{ color: "black" }} onClick={() => navigate(-1)}>
            {Utils.translate('common.back')}
          </Button>
        </Box>
      </ECPGrid> */}

        <ECPGrid size={12}>
          <Paper className="full-log-box">
            <div dangerouslySetInnerHTML={{ __html: htmlText }} />
          </Paper>
        </ECPGrid>
      </Box>
    </ECPGrid>
  );
};

export default FullLog;




