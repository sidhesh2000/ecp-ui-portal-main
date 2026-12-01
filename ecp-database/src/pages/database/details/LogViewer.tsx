// @ts-nocheck
import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import {
  ECPAlert,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPButton,
  ECPBox,
  ECPGrid,
  ECPTextField,
  ECPTypography,
  ECPDivider
} from 'ecp-design-system';
import { viewDbInstanceLog, downloadDbInstanceLog } from '../../../slices/db-instance-slice';

const LOG_LENGTH_DEBOUNCE_MS = 1500;

// GET /trove/instances/{instance_id}/logs/{log_name}/full-view
// NOTE: adjust this prefix if the app's other API calls go through a base
// URL constant (e.g. `${API_BASE_URL}/trove/...`) rather than a same-origin
// relative path.
const buildFullLogViewUrl = (instanceId: string, logName: string) =>
  `/trove/instances/${encodeURIComponent(instanceId)}/logs/${encodeURIComponent(logName)}/full-view`;

export default function LogViewer() {
  const { id, logName } = useParams<{ id: string; logName: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;

  // Get the log name from URL params or navigation state
  const decodedLogName = (location.state as any)?.logName || (logName ? decodeURIComponent(logName) : '');

  // Kept as a string so the field can be fully cleared instead of snapping to 0.
  const [logLength, setLogLength] = useState<string>('50');
  const [fullLog, setFullLog] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' | 'info' | null }>({
    message: '',
    type: null,
  });

  // Skips the debounce effect's very first run, since the id/logName effect
  // below already fetches once on mount with the initial logLength value.
  const isFirstLogLengthRun = useRef(true);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const viewLogStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.viewLogStatus || 'idle'
  );
  const viewLogData = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.viewLog || null
  );
  const downloadLogStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.downloadLogStatus || 'idle'
  );

  useEffect(() => {
    if (viewLogStatus === 'loading' || downloadLogStatus === 'loading') {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [viewLogStatus, downloadLogStatus]);

  // Initial load when the page mounts / the instance or log name changes.
  useEffect(() => {
    if (id && decodedLogName) {
      handleViewLog(logLength);
    }
    // Reset the debounce skip-guard whenever we navigate to a new instance/log,
    // since that's a fresh "initial fetch" for this log.
    isFirstLogLengthRun.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, decodedLogName]);

  // Debounced fetch: whenever the user stops typing in Log Length for
  // LOG_LENGTH_DEBOUNCE_MS, automatically re-fetch the log with the new length.
  // Skipped entirely while the field is empty — an empty field should not
  // trigger a call at all.
  useEffect(() => {
    if (!id || !decodedLogName) return;

    if (isFirstLogLengthRun.current) {
      // Skip this run — the id/logName effect above already fetched with
      // this initial logLength value.
      isFirstLogLengthRun.current = false;
      return;
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (logLength.trim() === '') {
      // Nothing to fetch yet — wait for the user to enter a value.
      return;
    }

    debounceTimer.current = setTimeout(() => {
      handleViewLog(logLength);
    }, LOG_LENGTH_DEBOUNCE_MS);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logLength]);

  useEffect(() => {
    if (viewLogStatus === 'succeeded' && viewLogData) {
      const logs = viewLogData?.data?.logs || viewLogData?.logs || [];
      setFullLog(Array.isArray(logs) ? logs.join('\n') : logs);
    } else if (viewLogStatus === 'failed') {
      setAlert({ message: 'Failed to load log', type: 'error' });
    }
  }, [viewLogStatus, viewLogData]);

  const handleViewLog = async (length?: string) => {
    if (!id || !decodedLogName) return;
    // Guard against an empty/blank value ever reaching the API, regardless
    // of caller (debounce effect, etc.).
    if (length !== undefined && length.trim() === '') return;
    setAlert({ message: '', type: null });
    const parsedLength = length !== undefined ? Number(length) : undefined;
    try {
      await dispatch(viewDbInstanceLog({ instanceId: id, logName: decodedLogName, logLength: parsedLength }));
    } catch (err: any) {
      setAlert({ message: typeof err === 'string' ? err : err?.message || 'Failed to view log', type: 'error' });
    }
  };

  // Opens the full, untruncated log in a new browser tab by navigating
  // directly to the full-view endpoint, rather than fetching it into the
  // inline viewer. window.open must be called synchronously within the
  // click handler (no `await` before it) so browsers don't block it as a
  // popup.
  const handleViewFullLog = () => {
    if (!id || !decodedLogName) return;
    const url = buildFullLogViewUrl(id, decodedLogName);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadLog = async () => {
    if (!id || !decodedLogName) return;
    setAlert({ message: '', type: null });
    try {
      const res: any = await dispatch(downloadDbInstanceLog({ instanceId: id, logName: decodedLogName }));
      if (res?.error) throw res.payload || res.error;

      // Get the log content from the response
      const logContent = res?.payload?.data || res?.payload || res?.data || fullLog;

      // Create a blob and download
      const blob = new Blob([logContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${decodedLogName}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setAlert({ message: 'Log downloaded successfully', type: 'success' });
    } catch (err: any) {
      setAlert({ message: typeof err === 'string' ? err : err?.message || 'Failed to download log', type: 'error' });
    }
  };

  const handleReturnToLogList = () => {
    navigate(`/database/instance-lists/${id}`);
  };

  return (
    <ECPBox sx={{    width: "stretch"}} >
      <ECPBackdrop open={loading} statusText={downloadLogStatus === 'loading' ? 'Downloading log...' : 'Loading log...'} />

      {/* Breadcrumb */}
      <ECPGrid size={12} sx={{ marginBottom: '24px' }}>
        <ECPBreadcrumb
         pathname='/database/logs/general'
                    onNavigate={(path: any) => navigate("/database/instance-lists/51591650-149c-48af-991c-6814c152ee70")} 
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {alert.message && (
        <ECPGrid size={12} sx={{ marginBottom: '16px' }}>
          <ECPAlert severity={alert.type} message={alert.message} showCloseButton={false} />
        </ECPGrid>
      )}

      {/* Log Controls */}
      
     <ECPGrid container justifyContent="flex-end" spacing={2}>
      <ECPGrid>
         <ECPTextField
              label="Log Length"
              size="small"
              fullWidth
              value={logLength}
              onChange={(e: any) => setLogLength(e.target.value)}
              helperText={viewLogStatus === 'loading' ? 'Loading...' : undefined}
              // InputProps={{
              //   inputProps: { min: 1 }
              // }}
            />
      </ECPGrid>
  <ECPGrid>
    <ECPButton
      variant="outlined"
      label="View Full Log"
      onClick={handleViewFullLog}
      sx={{
        backgroundColor: 'white',
        color: '#003560',
        fontWeight: '500',
        fontSize: '0.8rem',
        padding: '6px 16px',
      }}
    />
  </ECPGrid>
  <ECPGrid>
    <ECPButton
      variant="outlined"
      label="Download"
      onClick={handleDownloadLog}
      disabled={downloadLogStatus === 'loading'}
      sx={{
        backgroundColor: 'white',
        color: '#003560',
        fontWeight: '500',
        fontSize: '0.8rem',
        padding: '6px 16px',
      }}
    />
  </ECPGrid>
  <ECPGrid>
    <ECPButton
      variant="outlined"
      label="Return to Log List"
      onClick={handleReturnToLogList}
      sx={{
        backgroundColor: 'white',
        color: '#003560',
        fontWeight: '500',
        fontSize: '0.8rem',
        padding: '6px 16px',
      }}
    />
  </ECPGrid>
</ECPGrid>
      {/* Log Content */}
      <ECPBox sx={{ backgroundColor: '#f5f5f5', padding: '16px', borderRadius: '8px', minHeight: '400px' }}>
        <ECPTypography variant="h6" sx={{ marginBottom: '12px', color: '#333' }}>
          Log: {decodedLogName}
        </ECPTypography>
        <ECPBox
          sx={{
            backgroundColor: 'white',
            padding: '16px',
            borderRadius: '4px',
            fontFamily: 'monospace',
            fontSize: '14px',
            color: '#333',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            minHeight: '300px',
            maxHeight: '600px',
            overflowY: 'auto',
            border: '1px solid #e0e0e0',
            paddingRight:"1rem"
          }}
        >
          {fullLog || 'No log content available'}
        </ECPBox>
      </ECPBox>
    </ECPBox>
  );
}