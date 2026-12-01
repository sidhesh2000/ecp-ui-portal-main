import { useState, useCallback } from 'react';
import React from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  CircularProgress,
  styled,
  alpha,
  useTheme,
} from '@mui/material';
import {
  CloudUpload,
  InsertDriveFile,
  CheckCircle,
  Error as ErrorIcon,
  Delete,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import ECPMuiIcon from '../icons/ecp-mui-icon';

export interface FileWithStatus {
  id: string;
  file: File;
  status: 'uploading' | 'complete' | 'error';
  errorMessage?: string;
}

export interface ECPFileUploaderProps {
  onFilesChange?: (files: FileWithStatus[]) => void;
  maxSize?: number;
  acceptedTypes?: string[];
  className?: string;
  multiple?: boolean;
  initialFiles?: FileWithStatus[]; // 
  placeholderText?: string; // Custom placeholder text to override auto-generated text
}

const StyledDropZone = styled(Paper, {
  shouldForwardProp: (prop) => prop !== 'isDragActive' && prop !== 'isError',
})<{ isDragActive?: boolean; isError?: boolean }>(({ theme, isDragActive, isError }) => ({
  border: `2px dashed ${
    isError
      ? theme.palette.error.main
      : isDragActive
      ? theme.palette.primary.main
      : theme.palette.grey[300]
  }`,
  borderRadius: 8,
  padding: theme.spacing(4),
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  backgroundColor: isDragActive
    ? alpha(theme.palette.primary.main, 0.04)
    : 'transparent',
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.04),
    borderColor: theme.palette.primary.main,
  },
}));

const FileListContainer = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(2),
  border: `1px solid ${theme.palette.grey[300]}`,
  borderRadius: 8,
  maxHeight: 300,
  overflow: 'auto',
}));

const StatusChip = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'status',
})<{ status: string }>(({ theme, status }) => ({
  fontSize: '0.75rem',
  fontWeight: 500,
  color:
    status === 'uploading'
      ? theme.palette.primary.main
      : status === 'complete'
      ? theme.palette.success.main
      : theme.palette.error.main,
}));

const ECPFileUploader: React.FC<ECPFileUploaderProps> = ({
  onFilesChange,
  maxSize = 53687091200, // 50 GB default
  acceptedTypes, // No default - undefined means all types accepted
  className,
  multiple = true,
  initialFiles = [], //
  placeholderText, // Custom placeholder text prop
}: ECPFileUploaderProps) => {
  const theme = useTheme();
  const [files, setFiles] = useState<FileWithStatus[]>(initialFiles); // 
  const [dragError, setDragError] = useState<string | null>(null);

  // Update internal files when initialFiles prop changes
  React.useEffect(() => {
    setFiles(initialFiles);
  }, [initialFiles]);

  const simulateUpload = useCallback((fileId: string) => {
    const uploadTime = Math.random() * 1000 + 500; // 0.5-1.5 seconds (faster)
    const willSucceed = true; // 100% success rate for stack creation workflow

    setTimeout(() => {
      setFiles((prevFiles: FileWithStatus[]) => {
        const updatedFiles = prevFiles.map((f: FileWithStatus): FileWithStatus => 
          f.id === fileId
            ? {
                ...f,
                status: willSucceed ? 'complete' : 'error',
                errorMessage: willSucceed ? undefined : 'Upload failed',
              }
            : f
        );
        
        // Notify parent component of the status change
        onFilesChange?.(updatedFiles);
        
        return updatedFiles;
      });
    }, uploadTime);
  }, [onFilesChange]);

  const validateFile = useCallback(
    (file: File): string | null => {
      // Check file size only if maxSize is specified
      if (maxSize !== undefined && file.size > maxSize) {
        return 'File too large';
      }

      // If no accepted types specified, accept all files
      if (!acceptedTypes || acceptedTypes.length === 0) {
        return null;
      }

      const fileName = file.name.toLowerCase();
      const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
      const fileType = file.type.toLowerCase();

      // Check if any accepted type matches
      const isAccepted = acceptedTypes.some(acceptedType => {
        const lowerAcceptedType = acceptedType.toLowerCase();
        
        // Handle wildcard MIME types (e.g., "text/*")
        if (lowerAcceptedType.includes('*')) {
          const baseType = lowerAcceptedType.split('/')[0];
          return fileType.startsWith(baseType + '/');
        }
        
        // Handle file extensions (e.g., ".tsx")
        if (lowerAcceptedType.startsWith('.')) {
          return fileName.endsWith(lowerAcceptedType);
        }
        
        // Handle exact MIME type match
        if (fileType === lowerAcceptedType) {
          return true;
        }
        
        // Handle common cases where browsers report different MIME types
        if (lowerAcceptedType === 'text/plain' && (
          fileType === 'text/plain' || 
          fileType === 'application/octet-stream' ||
          fileExtension === '.tsx' ||
          fileExtension === '.ts' ||
          fileExtension === '.js' ||
          fileExtension === '.jsx'
        )) {
          return true;
        }
        
        return false;
      });

      if (!isAccepted) {
        return 'Unsupported file type';
      }

      return null;
    },
    [acceptedTypes, maxSize]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setDragError(null);

      if (rejectedFiles.length > 0) {
        setDragError('Unsupported file');
        return;
      }

      const newFiles: FileWithStatus[] = acceptedFiles.map((file) => {
        const error = validateFile(file);
        const fileWithStatus: FileWithStatus = {
          id: `${Date.now()}-${Math.random()}`,
          file,
          status: error ? 'error' : 'uploading',
          errorMessage: error || undefined,
        };

        if (!error) {
          simulateUpload(fileWithStatus.id);
        }

        return fileWithStatus;
      });

      // Handle single vs multiple file selection
      const updatedFiles = multiple 
        ? [...files, ...newFiles]  // Multi: append to existing files
        : newFiles;                // Single: replace existing files

      setFiles(updatedFiles);
      onFilesChange?.(updatedFiles);
    },
    [files, validateFile, simulateUpload, onFilesChange, multiple]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    // Remove hardcoded accept - let validateFile handle type checking
    noClick: false,
    noKeyboard: false,
    maxSize: maxSize, 
    multiple,
  });

  const formatMaxSize = useCallback((bytes: number): string => {
    const gb = bytes / (1024 * 1024 * 1024);
    const mb = bytes / (1024 * 1024);
    
    if (gb >= 1) {
      return Math.floor(gb) === gb ? `${gb}GB` : `${gb.toFixed(1)}GB`;
    } else {
      return Math.floor(mb) === mb ? `${mb}MB` : `${mb.toFixed(1)}MB`;
    }
  }, []);

  const getAcceptedTypesText = useCallback((): string => {
    // Only show text when placeholderText is explicitly provided
    // Otherwise show nothing (blank)
    return placeholderText || '';
  }, [placeholderText]);

  const handleRemoveFile = useCallback(
    (fileId: string) => {
      const updatedFiles = files.filter((f: FileWithStatus) => f.id !== fileId);
      setFiles(updatedFiles);
      onFilesChange?.(updatedFiles);
    },
    [files, onFilesChange]
  );

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusText = (file: FileWithStatus): string => {
    switch (file.status) {
      case 'uploading':
        return 'Loading';
      case 'complete':
        return 'Complete';
      case 'error':
        return file.errorMessage || 'Failed';
      default:
        return '';
    }
  };

  const getStatusIcon = (file: FileWithStatus) => {
    switch (file.status) {
      case 'uploading':
        return <CircularProgress size={20} color="primary" />;
      case 'complete':
        return <CheckCircle sx={{ color: theme.palette.success.main }} />;
      case 'error':
        return <ErrorIcon sx={{ color: theme.palette.error.main }} />;
      default:
        return null;
    }
  };

  return (
    <Box className={className}>
      {files.length > 0 ? (
        <FileListContainer>
          <List dense>
            {files.map((fileWithStatus: FileWithStatus) => (
              <ListItem 
                key={fileWithStatus.id} 
                //divider
                secondaryAction={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                      edge="end"
                      aria-label="delete file"
                      onClick={() => handleRemoveFile(fileWithStatus.id)}
                      size="small"
                    >
                      <Delete />
                    </IconButton>
                    {getStatusIcon(fileWithStatus)}
                  </Box>
                }
              >
                <ListItemIcon>
                  <ECPMuiIcon 
                    iconName="UploadFile" 
                    sx={{ 
                      color: fileWithStatus.status === 'error' ? theme.palette.error.main : '#0081a7' 
                    }} 
                  />
                </ListItemIcon>
                <ListItemText
                  sx={{ 
                    marginRight: '80px', // Space for delete icon and status icon
                    overflow: 'hidden' // Prevent overflow
                  }}
                  primary={
                    <Typography 
                      sx={{ 
                        color: fileWithStatus.status === 'error' ? theme.palette.error.main : undefined,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {fileWithStatus.file.name}
                    </Typography>
                  }
                  secondary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: fileWithStatus.status === 'error' 
                            ? theme.palette.error.main 
                            : 'textSecondary' 
                        }}
                      >
                        {formatFileSize(fileWithStatus.file.size)}
                      </Typography>
                      <StatusChip status={fileWithStatus.status}>
                        {getStatusText(fileWithStatus)}
                      </StatusChip>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </FileListContainer>
      ) : (
        <StyledDropZone
        {...getRootProps()}
        isDragActive={isDragActive}
        isError={!!dragError}
        elevation={0}
        role="button"
        aria-label="File upload area"
        tabIndex={0}
      >
        <input {...getInputProps()} />
        <ECPMuiIcon iconName="UploadFile"
          sx={{
            fontSize: 48,
            color: dragError
              ? theme.palette.error.main
              : isDragActive
              ? theme.palette.primary.main
              : '#0081a7' ,
            mb: 2,
          }}
        />
        <Typography
          variant="h6"
          gutterBottom
          sx={{
            color: dragError
              ? theme.palette.error.main
              : isDragActive
              ? theme.palette.primary.main
              : theme.palette.text.primary,
          }}
        >
          {dragError || 'Link Or Drag And Drop'}
        </Typography>
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{
            color: dragError ? theme.palette.error.main : theme.palette.text.secondary,
          }}
        >
          {getAcceptedTypesText()}
        </Typography>
      </StyledDropZone>
      )}
    </Box>
  );
};

export default ECPFileUploader;