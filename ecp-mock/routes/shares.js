const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /shares:
 *   get:
 *     summary: List Shares
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of shares
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       share_id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       size:
 *                         type: number
 *                       status:
 *                         type: string
 *                       protocol:
 *                         type: string
 *                       visibility:
 *                         type: string
 */
router.get('/shares', (req, res) => {
  res.json({
    data: [
      {
        share_id: "5bd1fddc-c138-4d02-9720-84df2deea826",
        name: "aswini-share-grp",
        description: "-",
        metadata: {},
        size: 1,
        status: "available",
        protocol: "NFS",
        visibility: "Private",
        share_network: "stg-netapp-admin-05",
        share_group: "aswini-share-group",
        share_group_id: "94dcb505-4903-47dd-861b-45e145030f2b"
      },
      {
        share_id: "fa4329e9-7de3-42e8-aa1b-3e7a765a7a21",
        name: "aswini-test",
        description: "-",
        metadata: {
          env: "prod"
        },
        size: 1,
        status: "available",
        protocol: "NFS",
        visibility: "Private",
        share_network: "stg-netapp-admin-05",
        share_group: null,
        share_group_id: null
      },
      {
        share_id: "ba62a570-4c1f-4d6e-9250-c25b3ad6baf0",
        name: "stg-adm-share-2",
        description: "-",
        metadata: {},
        size: 1,
        status: "available",
        protocol: "NFS",
        visibility: "Private",
        share_network: "stg-netapp-admin-05",
        share_group: null,
        share_group_id: null
      }
    ],
    meta: {
      total: 26,
      cache: {
        last_updated: "2025-12-22T06:54:07.803820+00:00"
      }
    },
    status: {
      code: 200,
      message: "Shares fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/{share_id}:
 *   get:
 *     summary: Get Share Detail
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: share_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Share details
 */
router.get('/shares/:share_id', (req, res) => {
  const { share_id } = req.params;
  res.json({
    data: {
      core: {
        name: "aswini-test",
        id: share_id,
        description: null,
        status: "available",
        snapshot_id: null,
        visibility: "private",
        availability_zone: "nova",
        size: "1 GiB",
        protocol: "NFS",
        share_type_id: "b4ce9359-1cc2-4c69-971b-e0290508b487",
        share_type_name: "stg-afs-prem-01",
        share_network_id: "9d7968fa-e11c-4946-b3df-8fdff3477771",
        share_group_id: null,
        mount_snapshot_support: false,
        created_at: "December 20, 2025, 03:00 a.m.",
        task_state: "None"
      },
      export_locations: [
        {
          path: "172.16.38.11:/share_8e9db684_4a88_4378_a342_130e178bf44f",
          preferred: true
        },
        {
          path: "172.16.38.10:/share_8e9db684_4a88_4378_a342_130e178bf44f",
          preferred: false
        }
      ],
      access_rules: [
        {
          id: "03f6b721-0e8c-487b-82bf-6c319435d4d7",
          access_type: "ip",
          access_to: "0.0.0.0",
          access_level: "rw",
          state: "active",
          access_key: "None",
          created_at: "December 21, 2025, 05:14 p.m.",
          updated_at: "December 21, 2025, 05:14 p.m."
        }
      ],
      metadata: {
        env: "prod"
      }
    },
    status: {
      code: 200,
      message: "Share detail fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/{share_id}/rules:
 *   get:
 *     summary: List Share Access Rules
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: share_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Share access rules
 */
router.get('/shares/:share_id/rules', (req, res) => {
  res.json({
    data: [
      {
        id: "03f6b721-0e8c-487b-82bf-6c319435d4d7",
        access_type: "ip",
        access_to: "0.0.0.0",
        access_level: "rw",
        status: "active",
        access_key: "None",
        created_at: "December 21, 2025, 05:14 p.m.",
        updated_at: "December 21, 2025, 05:14 p.m."
      }
    ],
    status: {
      code: 200,
      message: "Share access rules fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/snapshots/share_snapshots:
 *   get:
 *     summary: List Share Snapshots
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of share snapshots
 */
router.get('/shares/snapshots/share_snapshots', (req, res) => {
  res.json({
    data: [
      {
        id: "e0c2dfd6-4b09-4aaa-8182-1f775a1d0c09",
        name: "test",
        description: "-",
        size: "10 GiB",
        status: "creating",
        source_share: "test-radha-8",
        share_id: "b3a3bd7f-12ff-4107-8741-dc92f0e18643"
      },
      {
        id: "156cf67e-4095-4fa6-9796-2ecefb7e6f19",
        name: "-",
        description: "-",
        size: "10 GiB",
        status: "available",
        source_share: "test-radha-10",
        share_id: "d51385e1-3028-45a5-b7d2-471ff237ae0c"
      }
    ],
    meta: {
      total: 7,
      cache: {
        last_updated: "2025-12-18T08:03:00.215906+00:00"
      }
    },
    status: {
      code: 200,
      message: "Share snapshots fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/snapshots/{snapshot_id}:
 *   get:
 *     summary: Get Share Snapshot Detail
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: snapshot_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Share snapshot details
 */
router.get('/shares/snapshots/:snapshot_id', (req, res) => {
  const { snapshot_id } = req.params;
  res.json({
    data: {
      core: {
        name: "test-share-radha-4-4msnap-1",
        id: snapshot_id,
        description: "test snap 2",
        status: "available",
        size: "1 GiB",
        created_at: "April 30, 2024, 09:53 p.m.",
        source: "test-radha-4",
        source_share_id: "3c6c32f9-377f-4e7c-9cca-004bccbcc5d4"
      }
    },
    status: {
      code: 200,
      message: "Share snapshot detail fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/networks/share_networks:
 *   get:
 *     summary: List Share Networks
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of share networks
 */
router.get('/shares/networks/share_networks', (req, res) => {
  res.json({
    data: [
      {
        share_network_id: "0746f865-11bd-4f74-9a42-668fdd3e7ced",
        name: "stg-afs-nw-cifs",
        neutron_net: "9122318f-8484-44ec-be18-40530b8fa259",
        neutron_net_name: "Netapp-admin-Net02",
        neutron_subnet: "cc3d6a55-5035-4d26-9ec9-73721faf84f8",
        ip_version: 4,
        network_type: "-",
        segmentation_id: "-"
      },
      {
        share_network_id: "26d871b4-3f29-422c-9bc5-32ebed357e23",
        name: "stg-afs-admin-cifs-01",
        neutron_net: "9122318f-8484-44ec-be18-40530b8fa259",
        neutron_net_name: "Netapp-admin-Net02",
        neutron_subnet: "cc3d6a55-5035-4d26-9ec9-73721faf84f8",
        ip_version: 4,
        network_type: "-",
        segmentation_id: "-"
      }
    ],
    meta: {
      total: 10,
      cache: {
        last_updated: "2025-12-18T08:14:39.960476+00:00"
      }
    },
    status: {
      code: 200,
      message: "Share networks fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/networks/{share_network_id}:
 *   get:
 *     summary: Get Share Network Detail
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: share_network_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Share network details
 */
router.get('/shares/networks/:share_network_id', (req, res) => {
  const { share_network_id } = req.params;
  res.json({
    data: {
      core: {
        id: share_network_id,
        name: "stg-afs-nw-cifs",
        description: "-",
        neutron_net_id: "9122318f-8484-44ec-be18-40530b8fa259",
        neutron_net_name: "Netapp-admin-Net02",
        neutron_subnet_id: "cc3d6a55-5035-4d26-9ec9-73721faf84f8",
        neutron_subnet_name: "cc3d6a55-5035-4d26-9ec9-73721faf84f8"
      },
      security_services: [
        {
          id: "d376b0cb-d666-4e23-8395-997243bb9bad",
          name: "sst-cifs-sec",
          type: "Active Directory"
        }
      ]
    },
    status: {
      code: 200,
      message: "Share network detail fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/security/security_services:
 *   get:
 *     summary: List Security Services
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of security services
 */
router.get('/shares/security/security_services', (req, res) => {
  res.json({
    data: [
      {
        security_service_id: "2a434d04-f26b-4dc5-aac8-27e57ee67e49",
        name: "sst-cifs-admin-security-01",
        dns_ip: "172.16.34.51",
        server: "172.16.34.51",
        domain: "adc.com",
        user: "manila-svc"
      },
      {
        security_service_id: "2e044500-7faa-494e-82f5-bc5e33deaad6",
        name: "sst-adm-cifs-sec-01",
        dns_ip: "172.16.34.51",
        server: "-",
        domain: "adc.com",
        user: "manila-svc"
      }
    ],
    meta: {
      total: 6,
      cache: {
        last_updated: "2025-12-18T08:19:37.249453+00:00"
      }
    },
    status: {
      code: 200,
      message: "Security services fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/security/{security_service_id}:
 *   get:
 *     summary: Get Security Service Detail
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: security_service_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Security service details
 */
router.get('/shares/security/:security_service_id', (req, res) => {
  const { security_service_id } = req.params;
  res.json({
    data: {
      core: {
        id: security_service_id,
        name: "sst-cifs-admin-security-01",
        description: "-",
        service_type: "Active Directory",
        created_at: "June 04, 2024, 03:49 p.m.",
        dns_ip: "172.16.34.51",
        server: "172.16.34.51",
        domain: "adc.com",
        user: "manila-svc"
      }
    },
    status: {
      code: 200,
      message: "Security service detail fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/groups/share_groups:
 *   get:
 *     summary: List Share Groups
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of share groups
 */
router.get('/shares/groups/share_groups', (req, res) => {
  res.json({
    data: [
      {
        id: "fae39618-e629-43a9-a31a-aff342c921ba",
        name: "ash-test",
        status: "available",
        availability_zone: "nova",
        share_network: "stg-netapp-admin-05",
        share_network_id: "9d7968fa-e11c-4946-b3df-8fdff3477771",
        source_share_group_snapshot: "bb7fb774-4e8d-4498-9497-821500b9fe82"
      },
      {
        id: "94dcb505-4903-47dd-861b-45e145030f2b",
        name: "aswini-share-group",
        status: "available",
        availability_zone: "nova",
        share_network: "stg-netapp-admin-05",
        share_network_id: "9d7968fa-e11c-4946-b3df-8fdff3477771",
        source_share_group_snapshot: "-"
      },
      {
        id: "65ad0c9e-f23a-421d-961b-81472fa1c984",
        name: "65ad0c9e-f23a-421d-961b-81472fa1c984",
        status: "available",
        availability_zone: "nova",
        share_network: "stg-netapp-admin-05",
        share_network_id: "9d7968fa-e11c-4946-b3df-8fdff3477771",
        source_share_group_snapshot: "-"
      }
    ],
    meta: {
      total: 3,
      cache: {
        last_updated: "2025-12-22T10:04:07.502601+00:00"
      }
    },
    status: {
      code: 200,
      message: "Share groups fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/groups/share_groups/{share_group_id}:
 *   get:
 *     summary: Get Share Group Detail
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: share_group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Share group details
 */
router.get('/shares/groups/share_groups/:share_group_id', (req, res) => {
  const { share_group_id } = req.params;
  res.json({
    data: {
      core: {
        id: share_group_id,
        name: "ash-test",
        description: "-",
        status: "available",
        availability_zone: "nova",
        share_network_id: "9d7968fa-e11c-4946-b3df-8fdff3477771",
        share_network_name: "stg-netapp-admin-05",
        consistent_snapshot_support: true,
        source_share_group_snapshot_id: "bb7fb774-4e8d-4498-9497-821500b9fe82",
        created_at: "December 22, 2025, 08:19 a.m."
      },
      members: [
        {
          share_id: "7f59a211-e32e-40c7-ba3f-d1d5de4fa397",
          share_name: "aswini-test",
          status: "available"
        },
        {
          share_id: "92af5318-495c-4609-908f-2bf51d5627c8",
          share_name: "92af5318-495c-4609-908f-2bf51d5627c8",
          status: "available"
        }
      ],
      share_types: [
        {
          id: "b4ce9359-1cc2-4c69-971b-e0290508b487",
          name: "stg-afs-prem-01",
          visibility: "Public",
          network_handling_enabled: true
        }
      ],
      share_group_type: [
        {
          share_group_type_id: "95dde38f-6de6-4118-a947-7696c9992aa7",
          share_group_type_name: "stg-afs-sg-prem-st-01",
          share_group_type_specs: {}
        }
      ]
    },
    status: {
      code: 200,
      message: "Share group detail fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/group_snapshots/share_group_snapshots:
 *   get:
 *     summary: List Group Snapshots
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of share group snapshots
 */
router.get('/shares/group_snapshots/share_group_snapshots', (req, res) => {
  res.json({
    data: [
      {
        id: "bb7fb774-4e8d-4498-9497-821500b9fe82",
        name: "test",
        description: "-",
        created_at: "December 22, 2025, 08:19 a.m.",
        status: "available",
        source_share_group_id: "94dcb505-4903-47dd-861b-45e145030f2b",
        share_group_name: "aswini-share-group"
      },
      {
        id: "a0a6a831-006a-4346-8db9-9eb00699d72a",
        name: "aswini-share-grp-snap",
        description: "-",
        created_at: "December 20, 2025, 03:02 a.m.",
        status: "available",
        source_share_group_id: "94dcb505-4903-47dd-861b-45e145030f2b",
        share_group_name: "aswini-share-group"
      }
    ],
    meta: {
      total: 2,
      cache: {
        last_updated: "2025-12-22T11:43:02.499472+00:00"
      }
    },
    status: {
      code: 200,
      message: "Share group snapshots fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/group_snapshots/share_group_snapshots/{snapshot_id}:
 *   get:
 *     summary: Get Share Group Snapshot Detail
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: snapshot_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Share group snapshot details
 */
router.get('/shares/group_snapshots/share_group_snapshots/:snapshot_id', (req, res) => {
  const { snapshot_id } = req.params;
  res.json({
    data: {
      id: snapshot_id,
      name: "test",
      description: "-",
      status: "available",
      created_at: "December 22, 2025, 08:19 a.m.",
      share_group_id: "94dcb505-4903-47dd-861b-45e145030f2b",
      share_group_name: "aswini-share-group"
    },
    status: {
      code: 200,
      message: "Share group snapshot detail fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /shares/shares/share_types:
 *   get:
 *     summary: List Share Types
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of share types
 */
router.get('/shares/shares/share_types', (req, res) => {
  res.json({
    "data": [
      {
        "id": "b920bbff-b8c3-44cb-9e62-cbf6cb3a95d5",
        "name": "ganso1"
      },
      {
        "id": "b860177f-7ca7-4f5c-8468-16eafc139981",
        "name": "ganso2"
      },
      {
        "id": "1e610c6a-9658-4668-95a1-e4975c72a074",
        "name": "ganso3"
      },
      {
        "id": "faf212d4-04bb-411b-9f82-6dd9a6b3a371",
        "name": "ganso4"
      },
      {
        "id": "b4ce9359-1cc2-4c69-971b-e0290508b487",
        "name": "stg-afs-prem-01"
      },
      {
        "id": "69b39700-1223-4a2d-a5a9-3a60c6b605e7",
        "name": "stg-afs-std-01"
      },
      {
        "id": "7548eee6-3308-4d74-a31d-6cbefada5c72",
        "name": "stg-afs-std-02"
      }
    ],
    "meta": {
      "total": 7
    },
    "status": {
      "code": 200,
      "message": "Share types fetched successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares:
 *   post:
 *     summary: Create Share
 *     tags: [Shares]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "my-share"
 *               size:
 *                 type: integer
 *                 example: 10
 *               protocol:
 *                 type: string
 *                 example: "NFS"
 *               description:
 *                 type: string
 *                 example: "My file share"
 *               share_type:
 *                 type: string
 *                 example: "default"
 *               availability_zone:
 *                 type: string
 *                 example: "nova"
 *           example:
 *             name: "project-data"
 *             size: 100
 *             protocol: "NFS"
 *             description: "Shared storage for project"
 *             share_type: "default"
 *             availability_zone: "nova"
 *     responses:
 *       201:
 *         description: Share created successfully
 */
router.post('/shares', (req, res) => {
  res.json({
    "data": {
      "id": "cf186638-bc9b-4630-9aa0-8519b6e937ba",
      "name": "aswini-share",
      "description": "-",
      "status": "creating",
      "size": "1 GiB",
      "protocol": "NFS",
      "share_type_id": "7548eee6-3308-4d74-a31d-6cbefada5c72",
      "share_network_id": "1ea80cd4-d2c5-4073-9492-5b18e2a5d1bc",
      "share_group_id": "",
      "availability_zone": "nova",
      "visibility": "private",
      "created_at": "December 17, 2025, 08:30 a.m."
    },
    "status": {
      "code": 201,
      "message": "Share created successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}:
 *   delete:
 *     summary: Delete Share
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share deletion requested
 */
router.delete('/shares/:share_id', (req, res) => {
  const { share_id } = req.params;
  res.json({
    "data": {
      "share_id": share_id,
      "status": "deleting"
    },
    "status": {
      "code": 200,
      "message": "Share deletion requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}:
 *   post:
 *     summary: Edit Share
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share updated successfully
 */
router.post('/shares/:share_id', (req, res) => {
  const { share_id } = req.params;
  res.json({
    "data": {
      "id": share_id,
      "name": "updated-share-name",
      "description": "updated description"
    },
    "status": {
      "code": 200,
      "message": "Share updated successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}/extend:
 *   post:
 *     summary: Extend Share
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share extension requested
 */
router.post('/shares/:share_id/extend', (req, res) => {
  const { share_id } = req.params;
  res.json({
    "data": {
      "share_id": share_id,
      "new_size": 5
    },
    "status": {
      "code": 200,
      "message": "Share extension requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}/rules:
 *   post:
 *     summary: Add Rule
 *     tags: [Shares]
 *     responses:
 *       201:
 *         description: Access rule created successfully
 */
router.post('/shares/:share_id/rules', (req, res) => {
  const { share_id } = req.params;
  res.json({
    "data": {
      "id": "7b0f64e7-bb1f-4c77-81bb-55fc8c36ec5a",
      "access_type": "ip",
      "access_to": "0.0.0.0",
      "access_level": "rw",
      "state": "new",
      "access_key": "None"
    },
    "status": {
      "code": 201,
      "message": "Access rule created successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}/rules/{rule_id}:
 *   delete:
 *     summary: Delete Share Rule
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Access rule deletion requested
 */
router.delete('/shares/:share_id/rules/:rule_id', (req, res) => {
  const { share_id, rule_id } = req.params;
  res.json({
    "data": {
      "rule_id": rule_id,
      "share_id": share_id
    },
    "status": {
      "code": 200,
      "message": "Access rule deletion requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}/rules/delete:
 *   post:
 *     summary: Delete Multiple Rules
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Multiple rules deletion completed
 */
router.post('/shares/:share_id/rules/delete', (req, res) => {
  const { share_id } = req.params;
  res.json({
    "data": {
      "share_id": share_id,
      "deleted_rules": 2,
      "failed_rules": 0
    },
    "status": {
      "code": 200,
      "message": "Multiple rules deletion completed"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/networks/share_networks:
 *   post:
 *     summary: Create Share Network
 *     tags: [Shares]
 *     responses:
 *       201:
 *         description: Share network created successfully
 */
router.post('/shares/networks/share_networks', (req, res) => {
  res.json({
    "data": {
      "share_network_id": "de066ea4-3bc9-4384-ab0c-47b7512a33b9",
      "name": "aswini-test",
      "description": "share-network-test",
      "neutron_net_id": "503b6604-ae20-4272-b9b9-adcb79a229eb",
      "neutron_subnet_id": "de23580d-4350-4473-b9de-4c0db46df9b8"
    },
    "status": {
      "code": 201,
      "message": "Share network created successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/networks/share_networks/{share_network_id}:
 *   post:
 *     summary: Update Share Network
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share network updated successfully
 */
router.post('/shares/networks/share_networks/:share_network_id', (req, res) => {
  const { share_network_id } = req.params;
  res.json({
    "data": {
      "core": {
        "id": share_network_id,
        "name": "aswini-share-net",
        "description": "testing",
        "neutron_net_id": "503b6604-ae20-4272-b9b9-adcb79a229eb",
        "neutron_net_name": "Development_Network",
        "neutron_subnet_id": "de23580d-4350-4473-b9de-4c0db46df9b8",
        "neutron_subnet_name": "Development_Subnet_Network"
      }
    },
    "status": {
      "code": 200,
      "message": "Share network updated successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/networks/share_networks/{share_network_id}:
 *   delete:
 *     summary: Delete Share Network
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share network deletion requested
 */
router.delete('/shares/networks/share_networks/:share_network_id', (req, res) => {
  const { share_network_id } = req.params;
  res.json({
    "data": {
      "share_network_id": share_network_id
    },
    "status": {
      "code": 200,
      "message": "Share network deletion requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/networks/share_network/delete:
 *   post:
 *     summary: Delete Multiple Share Network
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Multiple share networks deletion completed
 */
router.post('/shares/networks/share_network/delete', (req, res) => {
  res.json({
    "data": {
      "deleted_networks": 2,
      "failed_networks": 0
    },
    "status": {
      "code": 200,
      "message": "Multiple share networks deletion completed"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/security/security_services:
 *   post:
 *     summary: Create Security Service
 *     tags: [Shares]
 *     responses:
 *       201:
 *         description: Security service created successfully
 */
router.post('/shares/security/security_services', (req, res) => {
  res.json({
    "data": {
      "id": "65ba0091-bb3e-45ef-af84-4b9257e799e0",
      "name": "test-security-service",
      "description": "Test security service",
      "type": "active_directory"
    },
    "status": {
      "code": 201,
      "message": "Security service created successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/security/{security_service_id}:
 *   delete:
 *     summary: Delete Security Service
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Security service deletion requested
 */
router.delete('/shares/security/:security_service_id', (req, res) => {
  const { security_service_id } = req.params;
  res.json({
    "data": {
      "security_service_id": security_service_id
    },
    "status": {
      "code": 200,
      "message": "Security service deletion requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/security/{security_service_id}/edit:
 *   post:
 *     summary: Edit Security Service
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Security service updated successfully
 */
router.post('/shares/security/:security_service_id/edit', (req, res) => {
  const { security_service_id } = req.params;
  res.json({
    "data": {
      "id": security_service_id,
      "name": "updated-security-service",
      "description": "Updated description"
    },
    "status": {
      "code": 200,
      "message": "Security service updated successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/security/security_services/delete:
 *   post:
 *     summary: Delete Multiple Security Services
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Multiple security services deletion completed
 */
router.post('/shares/security/security_services/delete', (req, res) => {
  res.json({
    "data": {
      "deleted_services": 2,
      "failed_services": 0
    },
    "status": {
      "code": 200,
      "message": "Multiple security services deletion completed"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/groups/share_groups:
 *   post:
 *     summary: Create Share Group
 *     tags: [Shares]
 *     responses:
 *       201:
 *         description: Share group created successfully
 */
router.post('/shares/groups/share_groups', (req, res) => {
  res.json({
    "data": {
      "id": "94dcb505-4903-47dd-861b-45e145030f2b",
      "name": "test-share-group",
      "status": "creating"
    },
    "status": {
      "code": 201,
      "message": "Share group created successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/groups/share_groups/{share_group_id}:
 *   post:
 *     summary: Update Group
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share group updated successfully
 */
router.post('/shares/groups/share_groups/:share_group_id', (req, res) => {
  const { share_group_id } = req.params;
  res.json({
    "data": {
      "id": share_group_id,
      "name": "updated-share-group",
      "description": "Updated description"
    },
    "status": {
      "code": 200,
      "message": "Share group updated successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/groups/share_groups/{share_group_id}:
 *   delete:
 *     summary: Delete Share Group
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share group deletion requested
 */
router.delete('/shares/groups/share_groups/:share_group_id', (req, res) => {
  const { share_group_id } = req.params;
  res.json({
    "data": {
      "share_group_id": share_group_id
    },
    "status": {
      "code": 200,
      "message": "Share group deletion requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/share_groups/delete:
 *   post:
 *     summary: Delete Multiple Share Groups
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Multiple share groups deletion completed
 */
router.post('/shares/share_groups/delete', (req, res) => {
  res.json({
    "data": {
      "deleted_groups": 2,
      "failed_groups": 0
    },
    "status": {
      "code": 200,
      "message": "Multiple share groups deletion completed"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/groups/share_group_types:
 *   get:
 *     summary: List Share Group Types
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of share group types
 */
router.get('/shares/groups/share_group_types', (req, res) => {
  res.json({
    "data": [
      {
        "id": "a4d4b7c3-2e15-4a8f-bb3e-e7d8f9a1b2c3",
        "name": "default_group_type"
      },
      {
        "id": "b5e6c8d4-3f26-5b9g-cc4f-f8e9g0b2c3d4",
        "name": "dhss_true_group_type"
      }
    ],
    "meta": {
      "total": 2
    },
    "status": {
      "code": 200,
      "message": "Share group types fetched successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/groups/share_group_types/{share_group_type_id}/share_types:
 *   get:
 *     summary: List Share Types for Group Type
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: List of share types for the group type
 */
router.get('/shares/groups/share_group_types/:share_group_type_id/share_types', (req, res) => {
  const { share_group_type_id } = req.params;
  res.json({
    "data": [
      {
        "id": "b4ce9359-1cc2-4c69-971b-e0290508b487",
        "name": "stg-afs-prem-01"
      },
      {
        "id": "7548eee6-3308-4d74-a31d-6cbefada5c72",
        "name": "stg-afs-std-02"
      }
    ],
    "meta": {
      "total": 2
    },
    "status": {
      "code": 200,
      "message": "Share types for group type fetched successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}/snapshots:
 *   post:
 *     summary: Create Share Snapshot From Share
 *     tags: [Shares]
 *     responses:
 *       201:
 *         description: Share snapshot created successfully
 */
router.post('/shares/:share_id/snapshots', (req, res) => {
  const { share_id } = req.params;
  res.json({
    "data": {
      "id": "a1b2c3d4-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
      "name": "snapshot-from-share",
      "status": "creating",
      "share_id": share_id
    },
    "status": {
      "code": 201,
      "message": "Share snapshot created successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}/revert:
 *   post:
 *     summary: Revert Share To Snapshot
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: share_id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the share to revert
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               snapshot_id:
 *                 type: string
 *                 title: Snapshot Id
 *                 description: Share snapshot UUID to revert to
 *             required:
 *               - snapshot_id
 *           example:
 *             snapshot_id: "a1b2c3d4-5e6f-7a8b-9c0d-1e2f3a4b5c6d"
 *     responses:
 *       200:
 *         description: Share revert to snapshot requested
 */
router.post('/shares/:share_id/revert', (req, res) => {
  const { share_id } = req.params;
  const { snapshot_id } = req.body;
  res.json({
    "data": {},
    "status": {
      "code": 200,
      "message": "Share revert to snapshot requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/snapshots/{snapshot_id}:
 *   delete:
 *     summary: Delete Share Snapshot
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share snapshot deletion requested
 */
router.delete('/shares/snapshots/:snapshot_id', (req, res) => {
  const { snapshot_id } = req.params;
  res.json({
    "data": {
      "snapshot_id": snapshot_id
    },
    "status": {
      "code": 200,
      "message": "Share snapshot deletion requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/snapshots/{snapshot_id}/edit:
 *   post:
 *     summary: Edit Share Snapshot
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share snapshot updated successfully
 */
router.post('/shares/snapshots/:snapshot_id/edit', (req, res) => {
  const { snapshot_id } = req.params;
  res.json({
    "data": {
      "id": snapshot_id,
      "name": "updated-snapshot-name",
      "description": "Updated snapshot description"
    },
    "status": {
      "code": 200,
      "message": "Share snapshot updated successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/snapshots/share_snapshots/delete:
 *   post:
 *     summary: Delete Multiple Share Snapshots
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Multiple share snapshots deletion completed
 */
router.post('/shares/snapshots/share_snapshots/delete', (req, res) => {
  res.json({
    "data": {
      "deleted_snapshots": 3,
      "failed_snapshots": 0
    },
    "status": {
      "code": 200,
      "message": "Multiple share snapshots deletion completed"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/snapshots/share_snapshots/create_share:
 *   post:
 *     summary: Create Share From Snapshot
 *     tags: [Shares]
 *     responses:
 *       201:
 *         description: Share created from snapshot successfully
 */
router.post('/shares/snapshots/share_snapshots/create_share', (req, res) => {
  res.json({
    "data": {
      "id": "f1e2d3c4-b5a6-9e8f-7d6c-5b4a3e2d1c0b",
      "name": "share-from-snapshot",
      "status": "creating"
    },
    "status": {
      "code": 201,
      "message": "Share created from snapshot successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/group_snapshots/share_group_snapshots:
 *   post:
 *     summary: Create Group Snapshot from Share
 *     tags: [Shares]
 *     responses:
 *       201:
 *         description: Share group snapshot created successfully
 */
router.post('/shares/group_snapshots/share_group_snapshots', (req, res) => {
  res.json({
    "data": {
      "id": "g1h2i3j4-k5l6-m7n8-o9p0-q1r2s3t4u5v6",
      "name": "group-snapshot",
      "status": "creating"
    },
    "status": {
      "code": 201,
      "message": "Share group snapshot created successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/group_snapshots/share_group_snapshots/{snapshot_id}:
 *   post:
 *     summary: Update Group Snapshot
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share group snapshot updated successfully
 */
router.post('/shares/group_snapshots/share_group_snapshots/:snapshot_id', (req, res) => {
  const { snapshot_id } = req.params;
  res.json({
    "data": {
      "id": snapshot_id,
      "name": "updated-group-snapshot",
      "description": "Updated description"
    },
    "status": {
      "code": 200,
      "message": "Share group snapshot updated successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/group_snapshots/share_group_snapshots/{snapshot_id}:
 *   delete:
 *     summary: Delete Group Snapshot
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share group snapshot deletion requested
 */
router.delete('/shares/group_snapshots/share_group_snapshots/:snapshot_id', (req, res) => {
  const { snapshot_id } = req.params;
  res.json({
    "data": {
      "snapshot_id": snapshot_id
    },
    "status": {
      "code": 200,
      "message": "Share group snapshot deletion requested"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/share_group_snapshots/delete:
 *   post:
 *     summary: Delete Multiple Group Snapshots
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Multiple group snapshots deletion completed
 */
router.post('/shares/share_group_snapshots/delete', (req, res) => {
  res.json({
    "data": {
      "deleted_snapshots": 2,
      "failed_snapshots": 0
    },
    "status": {
      "code": 200,
      "message": "Multiple group snapshots deletion completed"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/group_snapshots/share_group_snapshots/create_share_group:
 *   post:
 *     summary: Create Share Group From Share Group Snapshot
 *     tags: [Shares]
 *     responses:
 *       201:
 *         description: Share group created from snapshot successfully
 */
router.post('/shares/group_snapshots/share_group_snapshots/create_share_group', (req, res) => {
  res.json({
    "data": {
      "id": "h2i3j4k5-l6m7-n8o9-p0q1-r2s3t4u5v6w7",
      "name": "group-from-snapshot",
      "status": "creating"
    },
    "status": {
      "code": 201,
      "message": "Share group created from snapshot successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/shares/delete:
 *   post:
 *     summary: Delete Multiple Share
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Multiple shares deletion completed
 */
router.post('/shares/shares/delete', (req, res) => {
  res.json({
    "data": {
      "deleted_shares": 3,
      "failed_shares": 0
    },
    "status": {
      "code": 200,
      "message": "Multiple shares deletion completed"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}/metadata:
 *   post:
 *     summary: Edit Share Metadata
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share metadata updated successfully
 */
router.post('/shares/:share_id/metadata', (req, res) => {
  const { share_id } = req.params;
  res.json({
    "data": {
      "env": "prod",
      "app": "web"
    },
    "status": {
      "code": 200,
      "message": "Share metadata updated successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/rules/choices:
 *   get:
 *     summary: Get Share Rule Choices
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share rule choices retrieved successfully
 */
router.get('/shares/rules/choices', (req, res) => {
  res.json({
    "data": {
      "access_types": ["ip", "user", "cert"],
      "access_levels": ["rw", "ro"]
    },
    "status": {
      "code": 200,
      "message": "Share rule choices retrieved successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/shares/protocols:
 *   get:
 *     summary: Get Share Protocols Choices
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Share protocols retrieved successfully
 */
router.get('/shares/shares/protocols', (req, res) => {
  res.json({
    "data": ["NFS", "CIFS", "GLUSTERFS", "HDFS"],
    "status": {
      "code": 200,
      "message": "Share protocols retrieved successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/shares/availability_zones:
 *   get:
 *     summary: List Availability Zone
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Availability zones retrieved successfully
 */
router.get('/shares/shares/availability_zones', (req, res) => {
  res.json({
    "data": [
      {"name": "nova"},
      {"name": "zone1"},
      {"name": "zone2"}
    ],
    "status": {
      "code": 200,
      "message": "Availability zones retrieved successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/security/security_services/types:
 *   get:
 *     summary: Get Security Service Types
 *     tags: [Shares]
 *     responses:
 *       200:
 *         description: Security service types retrieved successfully
 */
router.get('/shares/security/security_services/types', (req, res) => {
  res.json({
    "data": ["active_directory", "kerberos", "ldap"],
    "status": {
      "code": 200,
      "message": "Security service types retrieved successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /shares/{share_id}/snapshots:
 *   get:
 *     summary: List Snapshots for Share
 *     tags: [Shares]
 *     parameters:
 *       - in: path
 *         name: share_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Share ID
 *     responses:
 *       200:
 *         description: List of snapshots for the specified share
 */
router.get('/shares/:share_id/snapshots', (req, res) => {
  const { share_id } = req.params;
  res.json({
    "data": [
      {
        "id": "3999c06d-a4e2-4e09-8706-34e7a279a9fb",
        "name": "neeraj",
        "status": "available",
        "size": 1,
        "created_at": "January 15, 2026, 11:15 a.m."
      },
      {
        "id": "e1e6c0ad-64a1-4dd2-a175-cd1a01830df0",
        "name": "DAR-Sanpshot1",
        "status": "available",
        "size": 1,
        "created_at": "January 10, 2026, 05:21 a.m."
      }
    ],
    "meta": {
      "total": 2,
      "cache": {
        "last_updated": "2026-01-17T11:09:20.060729+00:00"
      }
    },
    "status": {
      "code": 200,
      "message": "Snapshots for the Share fetched successfully"
    },
    "error": null
  });
});

module.exports = router;
