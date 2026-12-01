import { useEffect, useState } from "react";
import "./details.scss";
import {
  useNavigate,
  useParams
} from "react-router-dom";
import { Box, Tabs, Tab } from "@mui/material";
import { ECPBreadcrumb, ECPGrid, ECPDivider, DetailTabPanel, ECPBackdrop, ECPAccordian as ECPAccordion, ECPTable, ConfirmDeleteModalModal, TypeDeleteModal } from "ecp-design-system";

type BackupDetailsResponse = {
  id: string;
  name: string;
  description: string;
  status: string;
  created: string;
  size: string;
  backup_type: string;
  instance_id: string;
  instance_name: string;
  project_id: string;
  availability_zone: string;
};

type SnapshotDetails = {
  id: string;
  name: string;
  description: string;
  size: string;
  status: string;
  created: string;
  updated: string;
  progress: string;
  os_type: string;
  min_disk: number;
  min_ram: number;
  // Additional snapshot metadata
  snapshot_type: string;
  error_details: string;
  workload_id: string;
  scheduled_on: string;
  time_taken: string;
  restore_size: string;
  backup_location: string;
  compression_type: string;
  encryption_status: string;
  checksum_algorithm: string;
  checksum_value: string;
  backup_method: string;
  retention_period: string;
  backup_frequency: string;
  storage_tier: string;
  region: string;
  availability_zone: string;
  instance_type: string;
  volume_count: number;
  total_volumes_size: string;
  compressed_size: string;
  deduplication_ratio: string;
  backup_window: string;
  last_modified: string;
  backup_policy: string;
  compliance_status: string;
  data_classification: string;
  backup_tags: string;
  recovery_point_objective: string;
  recovery_time_objective: string;
};

type MiscellaneousDetails = {
  backup_method: string;
  incremental: boolean;
  parent_backup_id?: string;
  retention_policy: string;
  encryption_enabled: boolean;
  compression_ratio: string;
  checksum: string;
  // Additional miscellaneous fields for testing
  backup_agent_version: string;
  network_bandwidth_used: string;
  cpu_usage_during_backup: string;
  memory_usage_during_backup: string;
  disk_io_operations: string;
  network_latency: string;
  backup_start_time: string;
  backup_end_time: string;
  backup_duration: string;
  data_transfer_rate: string;
  concurrent_operations: number;
  retry_count: number;
  error_recovery_attempts: number;
  backup_validation_status: string;
  integrity_check_passed: boolean;
  metadata_size: string;
  catalog_entry_id: string;
  backup_job_priority: string;
  resource_utilization: string;
  bandwidth_throttling: boolean;
  compression_algorithm_used: string;
};

const Details = () => {
  const { id } = useParams<{ id: string }>()
  const backupId = id ?? '';
  const navigate = useNavigate();

  const [backupDetail, setBackupDetail] = useState<BackupDetailsResponse>();
  const [snapshotDetails, setSnapshotDetails] = useState<SnapshotDetails>();
  const [miscellaneousDetails, setMiscellaneousDetails] = useState<MiscellaneousDetails>();

  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [instanceSubTab, setInstanceSubTab] = useState(0); // New state for instance sub-tabs
  const [loading] = useState(false);
  const [accordionExpanded, setAccordionExpanded] = useState<{ [key: string]: boolean }>({});
  const [buttonData, setButtonData] = useState([]);
  const [rowToDelete, setRowToDelete] = useState<any>(null);
  const [deleteConfirmationDialog, setDeleteConfirmationDialog] = useState(false);
  const [finalDeleteDialog, setFinalDeleteDialog] = useState(false);

  const currentItem = backupDetail?.name || 'Backup Details';
  console.log(buttonData)
  useEffect(() => {
    // Mock data - Replace with actual API call
    const mockBackupDetail: BackupDetailsResponse = {
      id: backupId,
      name: 'Instance-Backup-001',
      description: 'Daily backup of production instance',
      status: 'available',
      created: '2026-03-20T10:30:00Z',
      size: '25 GB',
      backup_type: 'full',
      instance_id: 'instance-123',
      instance_name: 'prod-web-server',
      project_id: 'project-456',
      availability_zone: 'nova-1'
    };

    const mockSnapshotDetails: SnapshotDetails = {
      id: 'snapshot-789',
      name: 'prod-web-server-snapshot',
      description: 'Snapshot created during backup process',
      size: '25 GB',
      status: 'active',
      created: '2026-03-20T10:30:00Z',
      updated: '2026-03-20T10:35:00Z',
      progress: '100%',
      os_type: 'linux',
      min_disk: 20,
      min_ram: 512,
      // Additional comprehensive snapshot data for testing scroll
      snapshot_type: 'Incremental Backup',
      error_details: 'None - Successful backup',
      workload_id: 'workload-12345-production',
      scheduled_on: '2026-03-20T10:00:00Z',
      time_taken: '5 minutes 42 seconds',
      restore_size: '23.5 GB (94% of original)',
      backup_location: 'us-east-1-backup-storage-tier-1',
      compression_type: 'GZIP with LZ4 algorithm',
      encryption_status: 'AES-256 encryption enabled',
      checksum_algorithm: 'SHA-256 with MD5 verification',
      checksum_value: 'sha256:a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
      backup_method: 'Live snapshot with consistent state',
      retention_period: '30 days (production policy)',
      backup_frequency: 'Daily at 02:00 AM UTC',
      storage_tier: 'Premium SSD with high IOPS',
      region: 'US East 1 (Northern Virginia)',
      availability_zone: 'us-east-1a (Primary AZ)',
      instance_type: 'Compute Optimized - c5.large',
      volume_count: 3,
      total_volumes_size: '300 GB across all volumes',
      compressed_size: '18.2 GB (compression ratio 72.8%)',
      deduplication_ratio: '2.3:1 (efficient deduplication)',
      backup_window: '02:00 AM - 04:00 AM UTC (2-hour window)',
      last_modified: '2026-03-20T10:35:22Z',
      backup_policy: 'Production-Critical-Daily-Retention-30d',
      compliance_status: 'SOC2 Type II compliant, GDPR compliant',
      data_classification: 'Confidential - Production workload data',
      backup_tags: 'env:production, team:devops, criticality:high',
      recovery_point_objective: '1 hour (maximum data loss acceptable)',
      recovery_time_objective: '30 minutes (maximum recovery time)'
    };

    const mockMiscellaneousDetails: MiscellaneousDetails = {
      backup_method: 'snapshot',
      incremental: false,
      retention_policy: '30 days',
      encryption_enabled: true,
      compression_ratio: '2.5:1',
      checksum: 'sha256:abc123def456',
      // Additional comprehensive miscellaneous data for testing scroll
      backup_agent_version: 'ECP Backup Agent v3.2.1 (build 2024.03.15)',
      network_bandwidth_used: '125 Mbps (peak), 87 Mbps (average)',
      cpu_usage_during_backup: '15% average, 28% peak on primary core',
      memory_usage_during_backup: '1.2 GB RAM, 450 MB buffer cache',
      disk_io_operations: '2,547 IOPS read, 1,823 IOPS write',
      network_latency: '12ms average, 45ms peak to storage endpoint',
      backup_start_time: '2026-03-20T10:30:15.234Z',
      backup_end_time: '2026-03-20T10:36:02.891Z',
      backup_duration: '5 minutes 47.657 seconds total duration',
      data_transfer_rate: '89.2 MB/s sustained, 156 MB/s burst',
      concurrent_operations: 4,
      retry_count: 2,
      error_recovery_attempts: 1,
      backup_validation_status: 'PASSED - All checksums verified successfully',
      integrity_check_passed: true,
      metadata_size: '15.6 MB catalog and index metadata',
      catalog_entry_id: 'cat-entry-789456123-backup-prod-001',
      backup_job_priority: 'HIGH - Production workload classification',
      resource_utilization: 'CPU: 15%, Memory: 12%, Network: 8%',
      bandwidth_throttling: false,
      compression_algorithm_used: 'LZ4 with GZIP fallback for text files'
    };

    setBackupDetail(mockBackupDetail);
    setSnapshotDetails(mockSnapshotDetails);
    setMiscellaneousDetails(mockMiscellaneousDetails);
  }, [backupId]);

  // Mock data for instance sub-tabs with basic info and grouped details
  const instanceSubTabsData = [
    {
      label: 'Inst-1',
      headerInfo: {
        ipAddress: '192.168.1.10',
        networkName: 'Production Network',
        qemuAgentName: 'guest-agent-v1.2.3'
      },
      instanceInfo: {
        'Instance Name': 'prod-web-server-01',
        'Instance ID': 'inst-001-abc123',
        'Status': 'Active',
        'Availability Zone': 'us-east-1a',
        'Key Pair': 'prod-keypair-01',
        'Image Name': 'Ubuntu 20.04 LTS',
        'Created': '2024-03-15 10:30:22',
        'Uptime': '15 days, 6 hours'
      },
      securityGroups: [
        {
          name: 'default',
          type: 'ingress'
        },
        {
          name: 'web-servers',
          type: 'egress'
        },
        {
          name: 'ssh-access',
          type: 'ingress'
        }
      ],
      flavours: [
        {
          vcpus: 2,
          disk: '80 GB',
          ram: '4 GB'
        }
      ],
      networkInfo: [
        {
          ipAddress: '192.168.1.10',
          network: 'Production Network',
          macAddress: '02:42:ac:11:00:02'
        },
        {
          ipAddress: '10.0.1.10',
          network: 'Management Network',
          macAddress: '02:42:ac:12:00:03'
        }
      ],
      volumes: [
        {
          name: 'root-volume',
          size: '80 GB',
          type: 'SSD',
          mountpoint: '/',
          restoreSize: '65 GB'
        },
        {
          name: 'data-volume',
          size: '100 GB',
          type: 'HDD',
          mountpoint: '/data',
          restoreSize: '45 GB'
        }
      ],
      miscellaneous: [
        {
          property: 'OS Type',
          value: 'Ubuntu 20.04 LTS'
        },
        {
          property: 'Kernel Version',
          value: '5.4.0-74-generic'
        },
        {
          property: 'Architecture',
          value: 'x86_64'
        },
        {
          property: 'Virtualization',
          value: 'KVM'
        },
        {
          property: 'CPU Usage',
          value: '45%'
        },
        {
          property: 'Memory Usage',
          value: '2.1 GB / 4 GB'
        }
      ]
    },
    {
      label: 'Inst-2',
      headerInfo: {
        ipAddress: '192.168.1.11',
        networkName: 'Production Network',
        qemuAgentName: 'guest-agent-v1.2.1'
      },
      instanceInfo: {
        'Instance Name': 'prod-web-server-02',
        'Instance ID': 'inst-002-def456',
        'Status': 'Active',
        'Availability Zone': 'us-east-1b',
        'Key Pair': 'prod-keypair-02',
        'Image Name': 'Ubuntu 20.04 LTS',
        'Created': '2024-03-12 14:20:15',
        'Uptime': '12 days, 3 hours'
      },
      securityGroups: [
        {
          name: 'default',
          type: 'ingress'
        },
        {
          name: 'backup-servers',
          type: 'egress'
        }
      ],
      flavours: [
        {
          vcpus: 2,
          disk: '80 GB',
          ram: '4 GB'
        }
      ],
      networkInfo: [
        {
          ipAddress: '192.168.1.11',
          network: 'Production Network',
          macAddress: '02:42:ac:11:00:03'
        },
        {
          ipAddress: '172.16.1.11',
          network: 'Backup Network',
          macAddress: '02:42:ac:13:00:04'
        }
      ],
      volumes: [
        {
          name: 'root-volume',
          size: '80 GB',
          type: 'SSD',
          mountpoint: '/',
          restoreSize: '70 GB'
        }
      ],
      miscellaneous: [
        {
          property: 'OS Type',
          value: 'Ubuntu 20.04 LTS'
        },
        {
          property: 'CPU Usage',
          value: '32%'
        },
        {
          property: 'Memory Usage',
          value: '1.8 GB / 4 GB'
        }
      ]
    },
    {
      label: 'Inst-3',
      headerInfo: {
        ipAddress: '192.168.1.20',
        networkName: 'Database Network',
        qemuAgentName: 'guest-agent-v1.3.0'
      },
      instanceInfo: {
        'Instance Name': 'prod-database-01',
        'Instance ID': 'inst-003-ghi789',
        'Status': 'Active',
        'Availability Zone': 'us-east-1c',
        'Key Pair': 'db-keypair-01',
        'Image Name': 'CentOS 8',
        'Created': '2024-02-28 09:15:30',
        'Uptime': '25 days, 14 hours'
      },
      securityGroups: [
        {
          name: 'database',
          type: 'ingress'
        },
        {
          name: 'monitoring',
          type: 'egress'
        },
        {
          name: 'backup-access',
          type: 'ingress'
        }
      ],
      flavours: [
        {
          vcpus: 4,
          disk: '200 GB',
          ram: '8 GB'
        }
      ],
      networkInfo: [
        {
          ipAddress: '192.168.1.20',
          network: 'Database Network',
          macAddress: '02:42:ac:14:00:05'
        },
        {
          ipAddress: '10.1.1.20',
          network: 'Storage Network',
          macAddress: '02:42:ac:15:00:06'
        },
        {
          ipAddress: '172.16.1.20',
          network: 'Backup Network',
          macAddress: '02:42:ac:16:00:07'
        }
      ],
      volumes: [
        {
          name: 'root-volume',
          size: '50 GB',
          type: 'SSD',
          mountpoint: '/',
          restoreSize: '30 GB'
        },
        {
          name: 'db-data-volume',
          size: '200 GB',
          type: 'NVMe',
          mountpoint: '/var/lib/mysql',
          restoreSize: '145 GB'
        },
        {
          name: 'logs-volume',
          size: '50 GB',
          type: 'HDD',
          mountpoint: '/var/log',
          restoreSize: '25 GB'
        }
      ],
      miscellaneous: [
        {
          property: 'OS Type',
          value: 'CentOS 8'
        },
        {
          property: 'Kernel Version',
          value: '4.18.0-348.el8.x86_64'
        },
        {
          property: 'CPU Usage',
          value: '67%'
        },
        {
          property: 'Memory Usage',
          value: '6.2 GB / 8 GB'
        },
        {
          property: 'Database Version',
          value: 'MySQL 8.0.28'
        }
      ]
    },
    {
      label: 'Inst-4',
      headerInfo: {
        ipAddress: '192.168.1.30',
        networkName: 'Cache Network',
        qemuAgentName: 'guest-agent-v1.1.5'
      },
      instanceInfo: {
        'Instance Name': 'prod-cache-01',
        'Instance ID': 'inst-004-jkl012',
        'Status': 'Active',
        'Availability Zone': 'us-east-1a',
        'Key Pair': 'cache-keypair-01',
        'Image Name': 'Redis Alpine',
        'Created': '2024-03-18 16:45:12',
        'Uptime': '8 days, 22 hours'
      },
      securityGroups: [
        {
          name: 'cache-access',
          type: 'ingress'
        },
        {
          name: 'monitoring',
          type: 'egress'
        }
      ],
      flavours: [
        {
          vcpus: 1,
          disk: '40 GB',
          ram: '2 GB'
        }
      ],
      networkInfo: [
        {
          ipAddress: '192.168.1.30',
          network: 'Cache Network',
          macAddress: '02:42:ac:17:00:08'
        }
      ],
      volumes: [
        {
          name: 'cache-volume',
          size: '40 GB',
          type: 'SSD',
          mountpoint: '/',
          restoreSize: '8 GB'
        }
      ],
      miscellaneous: [
        {
          property: 'OS Type',
          value: 'Redis Alpine'
        },
        {
          property: 'Kernel Version',
          value: '5.10.104-linuxkit'
        },
        {
          property: 'CPU Usage',
          value: '23%'
        },
        {
          property: 'Memory Usage',
          value: '1.2 GB / 2 GB'
        }
      ]
    }
  ];

  const mainTabs = [
    'Overview',
    'Restores'
  ];

  // Handle checkbox selection - console.log when checkbox is checked
  const passSelectedDataToStack = (data: any) => {
    console.log('=== passSelectedDataToStack CALLED ===');
    console.log('Added this row:', data);
    console.log('Type:', typeof data);
    console.log('Length:', data?.length);
    setButtonData(data);
  }

  // Test if function exists
  useEffect(() => {
    console.log('passSelectedDataToStack function exists:', typeof passSelectedDataToStack);
    console.log('restoreHistoryData:', restoreHistoryData);
  }, []);

  // Restore history data
  const restoreHistoryData = [
    {
      id: 1,
      created_at: '2026-03-20 11:00:00',
      name: 'Restore Job 1',
      description: 'Restore to prod-web-server-01',
      type: 'Full',
      size: '25 GB',
      status: 'Completed',
    },
    {
      id: 2,
      created_at: '2026-03-19 09:30:00',
      name: 'Restore Job 2',
      description: 'Restore to prod-web-server-02',
      type: 'Incremental',
      size: '10 GB',
      status: 'Failed',
    },
    {
      id: 3,
      created_at: '2026-03-18 15:45:00',
      name: 'Restore Job 3',
      description: 'Restore to prod-database-01',
      type: 'Full',
      size: '50 GB',
      status: 'In Progress',
    },
  ];

  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;
    return (
      <div
        style={{ height: '100%' }}
        role="tabpanel"
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index &&
          <Box sx={{ height: '100%', overflowY: 'auto' }}>
            {children}
          </Box>}
      </div>
    );
  }

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  const handleMainChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setMainTab(newValue);
    setSubTab(0);
    setInstanceSubTab(0); // Reset instance sub-tabs when main tab changes
  };

  const handleSubChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setSubTab(newValue);
    setInstanceSubTab(0); // Reset instance sub-tabs when sub-tab changes
  };

  const handleInstanceSubChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setInstanceSubTab(newValue);
  };

  // Overview subtabs configuration
  const subTabConfig = [
    // --- SNAPSHOT DETAILS ---
    {
      label: 'Snapshot Details',
      render: () => (
        <DetailTabPanel
          rows={[
            // Basic Information
            ['Snapshot ID', snapshotDetails?.id],
            ['Name', snapshotDetails?.name],
            ['Description', snapshotDetails?.description || "-"],
            ['Size', snapshotDetails?.size],
            ['Status', snapshotDetails?.status],
            ['Created', snapshotDetails?.created],
            ['Updated', snapshotDetails?.updated],
            ['Progress', snapshotDetails?.progress],
            ['OS Type', snapshotDetails?.os_type],
            ['Min Disk (GB)', snapshotDetails?.min_disk],
            ['Min RAM (MB)', snapshotDetails?.min_ram],

            // Extended Snapshot Information
            ['Snapshot Type', snapshotDetails?.snapshot_type],
            ['Error Details', snapshotDetails?.error_details],
            ['Workload ID', snapshotDetails?.workload_id],
            ['Scheduled On', snapshotDetails?.scheduled_on],
            ['Time Taken', snapshotDetails?.time_taken],
            ['Restore Size', snapshotDetails?.restore_size],
            ['Backup Location', snapshotDetails?.backup_location],
            ['Compression Type', snapshotDetails?.compression_type],
            ['Encryption Status', snapshotDetails?.encryption_status],
            ['Checksum Algorithm', snapshotDetails?.checksum_algorithm],
            ['Checksum Value', snapshotDetails?.checksum_value],
            ['Backup Method', snapshotDetails?.backup_method],
            ['Retention Period', snapshotDetails?.retention_period],
            ['Backup Frequency', snapshotDetails?.backup_frequency],
            ['Storage Tier', snapshotDetails?.storage_tier],
            ['Region', snapshotDetails?.region],
            ['Availability Zone', snapshotDetails?.availability_zone],
            ['Instance Type', snapshotDetails?.instance_type],
            ['Volume Count', snapshotDetails?.volume_count],
            ['Total Volumes Size', snapshotDetails?.total_volumes_size],
            ['Compressed Size', snapshotDetails?.compressed_size],
            ['Deduplication Ratio', snapshotDetails?.deduplication_ratio],
            ['Backup Window', snapshotDetails?.backup_window],
            ['Last Modified', snapshotDetails?.last_modified],
            ['Backup Policy', snapshotDetails?.backup_policy],
            ['Compliance Status', snapshotDetails?.compliance_status],
            ['Data Classification', snapshotDetails?.data_classification],
            ['Backup Tags', snapshotDetails?.backup_tags],
            ['Recovery Point Objective', snapshotDetails?.recovery_point_objective],
            ['Recovery Time Objective', snapshotDetails?.recovery_time_objective],
          ]}
          columns={8}
        />
      )
    },

    // --- INSTANCE DETAILS ---
    {
      label: 'Instance Details',
      render: () => (
        <ECPGrid container columns={12} sx={{ height: "100%", overflowY: "auto" }} className="class1">
          <ECPGrid size={3} sx={{
            borderRight: 1,
            height: "100%",
            borderColor: "divider",
            overflowY: "auto"

          }}>
            <Tabs
              value={instanceSubTab}
              onChange={handleInstanceSubChange}
              orientation="vertical"
              sx={{ height: "100%", paddingTop: "16px", overflowY: "auto" }}
              className="instance-nested-tabs"
            >
              {instanceSubTabsData.map((tab, index) => (
                <Tab
                  key={index}
                  label={tab.label}
                  className="class2"
                  sx={{
                    alignItems: "stretch",
                    justifyContent: "flex-start",
                    marginBottom: "4px",
                    borderRadius: "4px 0 0 4px",
                    textTransform: "none",
                    textAlign: "left",
                    minHeight: "40px",
                    fontSize: "0.875rem",
                    overflowY: "auto"

                  }}
                />
              ))}
            </Tabs>
          </ECPGrid>

          <ECPGrid size={9}>
            {instanceSubTabsData.map((tab, index) => (
              <TabPanel value={instanceSubTab} index={index} key={index} >
                <div style={{ paddingTop: '16px', paddingLeft: '16px', paddingRight: '16px', overflowY: "auto" }}>
                  {/* Header Info Section - Custom layout without borders */}
                  <ECPGrid container spacing={2} sx={{ marginBottom: '24px', overflowY: "auto" }}>
                    <ECPGrid size={12}>
                      <Box
                        sx={{
                          backgroundColor: '#CDECFD',
                          padding: '16px',
                          borderRadius: '8px'
                          , overflowY: "auto"
                        }}
                      >
                        {/* Custom header info layout without bottom borders */}
                        <Box sx={{ paddingLeft: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }, fontFamily: "poppins" }}>
                          {[
                            ['IP Address', tab.headerInfo.ipAddress],
                            ['Network Name', tab.headerInfo.networkName],
                            ['QEMU Agent Name', tab.headerInfo.qemuAgentName]
                          ].map(([label, value]) => (
                            <Box key={label}>
                              <ECPGrid container columns={8}>
                                <ECPGrid container size={2} sx={{
                                  justifyContent: "flex-end",
                                  color: "#262626",
                                  fontWeight: "500",
                                  padding: "0px 8px",
                                  fontSize: '16px',
                                  textAlign: 'right',
                                  wordBreak: "break-word",
                                  overflowWrap: "break-word",
                                }}>
                                  {label}
                                </ECPGrid>

                                <ECPGrid container size={5} sx={{
                                  justifyContent: "flex-start",
                                  padding: "0px 8px",
                                  fontSize: '16px',
                                  color: "#262626",
                                  wordBreak: "break-all"
                                }}>
                                  {value}
                                </ECPGrid>

                                <ECPGrid container size={1}></ECPGrid>
                              </ECPGrid>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    </ECPGrid>
                  </ECPGrid>

                  {/* Accordions Section */}
                  <ECPGrid container spacing={2} className="backup-details-accordions">
                    {/* Instance Info Accordion */}
                    <ECPGrid size={12}>
                      <ECPAccordion
                        title="Instance Info"
                        expanded={accordionExpanded[`${tab.label}-instance-info`] || false}
                        handleExpand={() => setAccordionExpanded(prev => ({
                          ...prev,
                          [`${tab.label}-instance-info`]: !prev[`${tab.label}-instance-info`]
                        }))}
                      >
                        <DetailTabPanel
                          rows={Object.entries(tab.instanceInfo).map(([key, value]) => [key, value as string])}
                          columns={8}
                        />
                      </ECPAccordion>
                    </ECPGrid>

                    {/* Security Group Accordion */}
                    <ECPGrid size={12}>
                      <ECPAccordion
                        title="Security Groups"
                        expanded={accordionExpanded[`${tab.label}-security-groups`] || false}
                        handleExpand={() => setAccordionExpanded(prev => ({
                          ...prev,
                          [`${tab.label}-security-groups`]: !prev[`${tab.label}-security-groups`]
                        }))}
                      >
                        {(() => {
                          const securityGroupColumns: any[] = [
                            {
                              id: 'name',
                              label: 'Name',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'type',
                              label: 'Type',
                              type: 'text',
                              disablePadding: false
                            }
                          ];

                          return (
                            <div className="backup-details-security-groups-table">
                              <ECPTable
                                rows={tab.securityGroups}
                                columns={securityGroupColumns}
                                showRefreshButton={false}
                                showDeleteButton={false}
                                showMoreActionButton={false}
                                showActionButton={false}
                                showCheckBox={false}
                                sx={{
                                  '& .MuiTable-root': {
                                    tableLayout: 'fixed',
                                    width: '100%'
                                  },
                                  '& .MuiTableCell-root': {
                                    padding: '8px 12px',
                                    fontSize: '0.8rem'
                                  }
                                }}
                              />
                            </div>
                          );
                        })()}
                      </ECPAccordion>
                    </ECPGrid>

                    {/* Flavours Accordion */}
                    <ECPGrid size={12}>
                      <ECPAccordion
                        title="Flavours"
                        expanded={accordionExpanded[`${tab.label}-flavours`] || false}
                        handleExpand={() => setAccordionExpanded(prev => ({
                          ...prev,
                          [`${tab.label}-flavours`]: !prev[`${tab.label}-flavours`]
                        }))}
                      >
                        {(() => {
                          const flavourColumns: any[] = [
                            {
                              id: 'vcpus',
                              label: 'VCPUs',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'disk',
                              label: 'Disk',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'ram',
                              label: 'RAM',
                              type: 'text',
                              disablePadding: false
                            }
                          ];

                          return (
                            <div className="backup-details-flavours-table">
                              <ECPTable
                                rows={tab.flavours}
                                columns={flavourColumns}
                                showRefreshButton={false}
                                showDeleteButton={false}
                                showMoreActionButton={false}
                                showActionButton={false}
                                showCheckBox={false}
                                sx={{
                                  '& .MuiTable-root': {
                                    tableLayout: 'fixed',
                                    width: '100%'
                                  },
                                  '& .MuiTableCell-root': {
                                    padding: '8px 12px',
                                    fontSize: '0.8rem'
                                  }
                                }}
                              />
                            </div>
                          );
                        })()}
                      </ECPAccordion>
                    </ECPGrid>

                    {/* Network Info Accordion */}
                    <ECPGrid size={12}>
                      <ECPAccordion
                        title="Network Info"
                        expanded={accordionExpanded[`${tab.label}-network-info`] || false}
                        handleExpand={() => setAccordionExpanded(prev => ({
                          ...prev,
                          [`${tab.label}-network-info`]: !prev[`${tab.label}-network-info`]
                        }))}
                      >
                        {(() => {
                          const networkColumns: any[] = [
                            {
                              id: 'ipAddress',
                              label: 'IP Address',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'network',
                              label: 'Network',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'macAddress',
                              label: 'MAC Address',
                              type: 'text',
                              disablePadding: false
                            }
                          ];

                          return (
                            <div className="backup-details-network-info-table">
                              <ECPTable
                                rows={tab.networkInfo}
                                columns={networkColumns}
                                showRefreshButton={false}
                                showDeleteButton={false}
                                showMoreActionButton={false}
                                showActionButton={false}
                                showCheckBox={false}
                                sx={{
                                  '& .MuiTable-root': {
                                    tableLayout: 'fixed',
                                    width: '100%'
                                  },
                                  '& .MuiTableCell-root': {
                                    padding: '8px 12px',
                                    fontSize: '0.8rem'
                                  }
                                }}
                              />
                            </div>
                          );
                        })()}
                      </ECPAccordion>
                    </ECPGrid>

                    {/* Volume Accordion */}
                    <ECPGrid size={12}>
                      <ECPAccordion
                        title="Volumes"
                        expanded={accordionExpanded[`${tab.label}-volumes`] || false}
                        handleExpand={() => setAccordionExpanded(prev => ({
                          ...prev,
                          [`${tab.label}-volumes`]: !prev[`${tab.label}-volumes`]
                        }))}
                      >
                        {(() => {
                          const volumeColumns: any[] = [
                            {
                              id: 'name',
                              label: 'Name',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'size',
                              label: 'Size',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'type',
                              label: 'Type',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'mountpoint',
                              label: 'Mount Point',
                              type: 'text',
                              disablePadding: false
                            },
                            {
                              id: 'restoreSize',
                              label: 'Restore Size',
                              type: 'text',
                              disablePadding: false
                            }
                          ];

                          return (
                            <div className="backup-details-volumes-table">
                              <ECPTable
                                rows={tab.volumes}
                                columns={volumeColumns}
                                showRefreshButton={false}
                                showDeleteButton={false}
                                showMoreActionButton={false}
                                showActionButton={false}
                                showCheckBox={false}
                                sx={{
                                  '& .MuiTable-root': {
                                    tableLayout: 'fixed',
                                    width: '100%'
                                  },
                                  '& .MuiTableCell-root': {
                                    padding: '8px 12px',
                                    fontSize: '0.8rem'
                                  }
                                }}
                              />
                            </div>
                          );
                        })()}
                      </ECPAccordion>
                    </ECPGrid>

                    {/* Miscellaneous Accordion */}
                    <ECPGrid size={12}>
                      <ECPAccordion
                        title="Miscellaneous"
                        expanded={accordionExpanded[`${tab.label}-miscellaneous`] || false}
                        handleExpand={() => setAccordionExpanded(prev => ({
                          ...prev,
                          [`${tab.label}-miscellaneous`]: !prev[`${tab.label}-miscellaneous`]
                        }))}
                      >
                        <DetailTabPanel
                          rows={tab.miscellaneous.map(item => [item.property, item.value])}
                          columns={8}
                        />
                      </ECPAccordion>
                    </ECPGrid>
                  </ECPGrid>
                </div>
              </TabPanel>
            ))}
          </ECPGrid>
        </ECPGrid>
      )
    },

    // --- MISCELLANEOUS ---
    {
      label: 'Miscellaneous',
      render: () => (
        <DetailTabPanel
          rows={[
            // Basic Miscellaneous Information
            ['Backup Method', miscellaneousDetails?.backup_method],
            ['Incremental', miscellaneousDetails?.incremental ? 'Yes' : 'No'],
            ['Parent Backup ID', miscellaneousDetails?.parent_backup_id || "-"],
            ['Retention Policy', miscellaneousDetails?.retention_policy],
            ['Encryption Enabled', miscellaneousDetails?.encryption_enabled ? 'Yes' : 'No'],
            ['Compression Ratio', miscellaneousDetails?.compression_ratio],
            ['Checksum', miscellaneousDetails?.checksum],

            // Extended Miscellaneous Information
            ['Backup Agent Version', miscellaneousDetails?.backup_agent_version],
            ['Network Bandwidth Used', miscellaneousDetails?.network_bandwidth_used],
            ['CPU Usage During Backup', miscellaneousDetails?.cpu_usage_during_backup],
            ['Memory Usage During Backup', miscellaneousDetails?.memory_usage_during_backup],
            ['Disk I/O Operations', miscellaneousDetails?.disk_io_operations],
            ['Network Latency', miscellaneousDetails?.network_latency],
            ['Backup Start Time', miscellaneousDetails?.backup_start_time],
            ['Backup End Time', miscellaneousDetails?.backup_end_time],
            ['Backup Duration', miscellaneousDetails?.backup_duration],
            ['Data Transfer Rate', miscellaneousDetails?.data_transfer_rate],
            ['Concurrent Operations', miscellaneousDetails?.concurrent_operations],
            ['Retry Count', miscellaneousDetails?.retry_count],
            ['Error Recovery Attempts', miscellaneousDetails?.error_recovery_attempts],
            ['Backup Validation Status', miscellaneousDetails?.backup_validation_status],
            ['Integrity Check Passed', miscellaneousDetails?.integrity_check_passed ? 'Yes' : 'No'],
            ['Metadata Size', miscellaneousDetails?.metadata_size],
            ['Catalog Entry ID', miscellaneousDetails?.catalog_entry_id],
            ['Backup Job Priority', miscellaneousDetails?.backup_job_priority],
            ['Resource Utilization', miscellaneousDetails?.resource_utilization],
            ['Bandwidth Throttling', miscellaneousDetails?.bandwidth_throttling ? 'Enabled' : 'Disabled'],
            ['Compression Algorithm Used', miscellaneousDetails?.compression_algorithm_used],
          ]}
          columns={8}
        />
      )
    },
  ];

  const doClickCellLink = (rowInfo: any,columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo?.id}`)
  };

    //Delete row
  const confirmDeleteRestore = async () => {
    if (!rowToDelete) return;

    try {
      
    } catch (err: any) {
      
    } finally {
      handleCloseDeleteDialogs();
    }
  };
  //Single row action
  const doRowAction = (selectedRow: any) => {
    setRowToDelete(selectedRow);
    setDeleteConfirmationDialog(true);
  };
  const handleCloseDeleteDialogs = () => {
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(false);
    setRowToDelete(null);
  };

  const handleContinueDelete = () => {
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(true);
  };

  const columns: any[] = [
                      {
                        id: 'created_at',
                        label: 'Created At',
                        type: 'text',
                        disablePadding: false
                      },
                      {
                        id: 'name',
                        label: 'Name',
                        type: 'text',
                        disablePadding: false,
                        isLink: true,
                        link:'/backups/workloads/snapshots/details'
                      },
                      {
                        id: 'description',
                        label: 'Description',
                        type: 'text',
                        disablePadding: false
                      },
                      {
                        id: 'type',
                        label: 'Type',
                        type: 'text',
                        disablePadding: false
                      },
                      {
                        id: 'size',
                        label: 'Size',
                        type: 'text',
                        disablePadding: false
                      },
                      {
                        id: 'status',
                        label: 'Status',
                        type: 'text',
                        disablePadding: false
                      },
                      {
                      label: '',
                      id: 'restore-action-delete',
                      type: 'action',
                      disablePadding: false
                      }
                    ]

  return (
    <>
      <ECPBackdrop
        statusText={'Loading...'}
        open={loading}
      />

            {/* Delete Modal Level 1 */}
            <TypeDeleteModal
                isOpen={ deleteConfirmationDialog  }
                deleteItem={
                rowToDelete?.name ||
                "this restore"
                }
                handleModalClose={handleCloseDeleteDialogs}
                handleModalOpen={handleContinueDelete}
            />

            {/* Delete Modal Level 2 */}
            <ConfirmDeleteModalModal
                isOpen={finalDeleteDialog}
                handleDelete={confirmDeleteRestore}
                handleModalClose={handleCloseDeleteDialogs}
            />



      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12} >
          <ECPGrid container size={12} columns={12}
            sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/backups/workloads/snapshot/${currentItem}`}
              onNavigate={(path: any) => navigate(path)} />
          </ECPGrid>

          {/* divider */}
          <ECPGrid size={12} >
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Detail Section */}
      <ECPGrid size={12} sx={{
        alignItems: "stretch", backgroundColor: "#f5f5f5",
        marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
        paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
        marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
        height: "calc(100vh - 205px)",
        overflow: "hidden",
        fontFamily: "poppins"
      }}>
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          <ECPGrid size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
            }}>
            <Tabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical" sx={{ height: "100%" }}
            >
              {mainTabs.map((label, index) => (
                <Tab key={index} label={label} {...primaryTabProps(index)} sx={{
                  justifyContent: "flex-start",
                  alignItems: "stretch",
                  marginBottom: "4px",
                  borderRadius: "4px 0 0 4px",
                  textTransform: "none",
                  textAlign: "left",
                }} />
              ))}
            </Tabs>
          </ECPGrid>

          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
            {/* Overview Tab Panel */}
            <TabPanel value={mainTab} index={0}>
              {backupDetail && (
                <ECPGrid container columns={10} className="class4" sx={{
                  alignItems: "stretch", height: "100%", font: "poppins"
                }}>
                  <ECPGrid size={2} className="class3" sx={{
                    borderRight: 1, height: "100%",
                    borderColor: "divider", paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                  }}>
                    <Tabs value={subTab} className="tab3" onChange={handleSubChange} orientation="vertical"
                      sx={{
                        height: "100%",
                        alignItems: "space-around",
                      }}
                    >
                      {subTabConfig.map((tab: any, index) => (
                        <Tab key={index} label={tab.label} className="tab2"
                          sx={{
                            alignItems: "stretch",
                            justifyContent: "flex-start",
                            marginBottom: "4px",
                            borderRadius: "4px 0 0 4px",
                            textTransform: "none",
                            textAlign: "left"
                          }}
                        />
                      ))}
                    </Tabs>
                  </ECPGrid>

                  <ECPGrid size={8} className="class8" sx={{ paddingTop: id === "tabpanel-1" ? "0px" : { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                    {subTabConfig.map((tab: any, index) => (
                      <TabPanel value={subTab} index={index} key={index} >
                        {tab.render()}
                      </TabPanel>
                    ))}
                  </ECPGrid>
                </ECPGrid>
              )}
            </TabPanel>

            {/* Restores Tab Panel */}
            <TabPanel value={mainTab} index={1}>
              <ECPGrid container columns={12} sx={{
                alignItems: "stretch", height: "100%", font: "poppins"
              }}>
                <ECPGrid size={12} sx={{
                  paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
                  paddingX: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' }
                }}>
                  <ECPTable
                    columns={columns}
                    rows={restoreHistoryData}
                    showRefreshButton={false}
                    showDeleteButton={false}
                    showActionButton={false}
                    showCheckBox={false}
                    showMoreActionButton={false}
                    showRowDeleteButton
                    actionType="delete"
                    rowBtnLabel="DELETE RESTORE"
                    doRowAction={doRowAction}
                    doClickCellLink={doClickCellLink}
                    passSelectedDataToStack={passSelectedDataToStack}
                  />
                </ECPGrid>
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>


    </>
  );
};

export default Details;