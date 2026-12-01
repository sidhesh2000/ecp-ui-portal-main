// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { useState } from "react";
import {
  ECPBox,
  ECPButton,
  ECPGrid,
  ECPPaper,
  ECPSelect,
  ECPTypography,
  ECPDialog,
  ECPBarChart,
  ECPDivider,
  ECPMuiIcon,
  ECPTooltip,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
// import { fetchOverviewDetailsList } from "../../../slices/overview-details-slice";

interface FlavorOption {
  label: string;
  value: string;
  vcpus: number;
  rootDisk: number;
  ephemeralDisk: number;
  totalDisk: number;
  ram: number;
}

interface ServerGroupOption {
  label: string;
  value: string;
}

interface ResizeInstanceProps {
  isOpen: boolean;
  onClose: () => void;
  onResize: (selectedFlavor: string, selectedGroup?: string, diskPartition?: string) => void;
  flavorOptions: FlavorOption[];
  serverGroupOptions: ServerGroupOption[];
  currentFlavor: string;
  projectLimits: {
    instances: {
      used: number;
      total: number;
    };
    vcpus: {
      used: number;
      total: number;
    };
    ram: {
      used: number;
      total: number;
    };
    loading?: boolean;
  };
}

const ResizeInstanceDialog = ({
  isOpen,
  onClose,
  onResize,
  flavorOptions,
  serverGroupOptions,
  currentFlavor,
  projectLimits,
  loading = false,
}: ResizeInstanceProps) => {

  const dispatch = useDispatch();
  const [selectedFlavor, setSelectedFlavor] = useState<string>("");
  const [selectedServerGroup, setSelectedServerGroup] = useState<string>("");
  const [diskPartition, setDiskPartition] = useState<string>("Automatic");

  const selectedFlavorDetails = flavorOptions?.find(flavor => flavor?.id === selectedFlavor);

  const handleResize = () => {
    onResize(selectedFlavor, selectedServerGroup, diskPartition);
    handleClose();
  };

  const handleClose = () => {
    setSelectedFlavor("");
    setSelectedServerGroup("");
    setDiskPartition("Automatic");
    onClose();
  };

  const calculatePercentage = (used: number, total: number): number => {
    return total > 0 ? Math.round((used / total) * 100) : 0;
  };

  return (
    <ECPDialog
      open={isOpen}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      disableAutoFocus={true}
      disableEnforceFocus={true}
      sx={{
        '& .MuiPaper-root': {

          borderRadius: '8px',
          pb: '6px',
        },
      }}
      body={
        <ECPGrid container spacing={4}>
          <ECPGrid item size={7}>
            <ECPTypography variant="h6" fontWeight="bold">Resize Instance</ECPTypography>

            <ECPBox sx={{ mt: 2 }}>
              <ECPTypography variant="body2" color="textSecondary">Old Flavor</ECPTypography>
              <ECPBox sx={{ p: 1.5, border: '1px solid #ddd', borderRadius: 1, backgroundColor: '#f9f9f9', color: '#999' }}>
                {currentFlavor || 'm1.medium1'}
              </ECPBox>
            </ECPBox>

            <ECPBox sx={{ mt: 2 }}>
              <ECPTypography variant="body2" fontWeight="bold">New Flavor*</ECPTypography>
              <ECPSelect
                options={flavorOptions?.map(flavor => ({ label: flavor?.name, value: flavor?.id }))}
                value={selectedFlavor}
                onChange={(e) => setSelectedFlavor(e.target.value)}
                placeholder="Select a New Flavor"
                fullWidth
                size="small"
              />
            </ECPBox>

            {selectedFlavorDetails && (
              <ECPBox sx={{ mt: 3 }}>
                <ECPTypography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>Flavor Details</ECPTypography>
                <ECPPaper variant="outlined" sx={{ p: 0 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <tbody>
                      {[
                        ['Name', selectedFlavorDetails.name],
                        ['VCPUs', selectedFlavorDetails.vcpus],
                        ['Root Disk', `${selectedFlavorDetails.disk} `],  // 'disk' field is the root disk
                        ['Ephemeral Disk', `${selectedFlavorDetails.ephemeral} `],
                        ['Total Disk', `${(parseInt(selectedFlavorDetails.disk) + parseInt(selectedFlavorDetails.ephemeral))} GB`],
                        ['RAM', `${selectedFlavorDetails.ram} `]
                      ].map(([label, val]) => (
                        <tr key={label} style={{ borderBottom: '1px solid #eee' }}>
                          <td style={{ padding: '8px', color: '#666', textAlign: 'right', width: '40%' }}>{label}</td>
                          <td style={{ padding: '8px', fontWeight: '500' }}>{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </ECPPaper>
              </ECPBox>
            )}
          </ECPGrid>

          <ECPGrid item size={5}>
            <ECPPaper sx={{ p: 3, backgroundColor: '#fafafa', height: '100%' }} elevation={0} variant="outlined">
              <ECPTypography variant="h5" sx={{ mb: 3 }}>Project Limit</ECPTypography>

              {/* Instances Limit */}
              <ECPBox sx={{ mb: 3 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <ECPTypography variant="body2" fontWeight="bold">Number Of Instances</ECPTypography>
                  <ECPTypography variant="caption" color="textSecondary">{projectLimits?.instances.used} of {projectLimits?.instances.total} USED</ECPTypography>
                </div>
                <ECPBarChart value1={calculatePercentage(projectLimits?.instances.used, projectLimits?.instances.total)} value2={100} graphMargin={{ top: 0, right: 0, left: -60, bottom: 0 }} height={60} />
              </ECPBox>

              {/* VCPUs Limit */}
              <ECPBox sx={{ mb: 3 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <ECPTypography variant="body2" fontWeight="bold">Number Of VCPUs</ECPTypography>
                  <ECPTypography variant="caption" color="textSecondary">{projectLimits?.vcpus.used} of {projectLimits?.vcpus.total} USED</ECPTypography>
                </div>
                <ECPBarChart value1={calculatePercentage(projectLimits?.vcpus.used, projectLimits?.vcpus.total)} value2={100} graphMargin={{ top: 0, right: 0, left: -60, bottom: 0 }} height={60} />
              </ECPBox>

              {/* RAM Limit */}
              <ECPBox sx={{ mb: 3 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <ECPTypography variant="body2" fontWeight="bold">Total RAM</ECPTypography>
                  <ECPTypography variant="caption" color="textSecondary">{projectLimits?.ram.used} of {projectLimits?.ram.total} TB USED</ECPTypography>
                </div>
                <ECPBarChart value1={calculatePercentage(projectLimits?.ram.used, projectLimits?.ram.total)} value2={100} graphMargin={{ top: 0, right: 0, left: -60, bottom: 0 }} height={60} />
              </ECPBox>
            </ECPPaper>
          </ECPGrid>

          <ECPGrid item size={12}>
            <ECPTypography variant="h6" fontWeight="bold">Advance Options</ECPTypography>
            <ECPTypography variant="caption" color="textSecondary">Specify Advanced Options To Use When Launching An Instance.</ECPTypography>

            <ECPGrid container spacing={2} sx={{ mt: 1 }}>
              <ECPGrid item size={6}>
                <ECPTypography variant="body2" color="textSecondary">Disk Partition</ECPTypography>
                <ECPSelect
                  value={diskPartition}
                  onChange={(e) => setDiskPartition(e.target.value)}
                  options={[
                    { label: 'Automatic', value: 'automatic' },
                    { label: 'Manual', value: 'manual' }
                  ]}
                  fullWidth
                  size="small"
                />
              </ECPGrid>
              <ECPGrid item size={6}>
                <ECPTypography variant="body2" color="textSecondary">Server Groups</ECPTypography>
                <ECPSelect
                  value={selectedServerGroup}
                  onChange={(e) => setSelectedServerGroup(e.target.value)}
                  options={serverGroupOptions}
                  placeholder="Select Server Group"
                  fullWidth
                  size="small"
                />
              </ECPGrid>
            </ECPGrid>

            <ECPBox sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
              <ECPButton 
              label="CANCEL" 
              variant="outlined" 
              sx={{width:"auto", 
              // borderColor: "#003560",
              // color: "#003560",
              // backgroundColor: "transparent",
              // "&:hover": {
              //   borderColor: "#002744",
              //   color: "#002744",
              //   backgroundColor: "transparent",
              // },
            }} 
            onClick={handleClose} />

              <ECPButton label="RESIZE" 
              variant="contained" 
             // className="createdBtn"
              sx={{width:"auto", 
                //backgroundColor: "#0081a7"
              }}
               onClick={handleResize}
                disabled={!selectedFlavor} />
                
            </ECPBox>
          </ECPGrid>
        </ECPGrid>}
      title="Resize Instance"
      className="resize-instance-dialog"
    />
  );
};

export default ResizeInstanceDialog;