const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /cinder/volumes:
 *   post:
 *     summary: Get all volumes
 *     tags: [Cinder]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 title: Page
 *                 default: 1
 *               per_page:
 *                 type: integer
 *                 title: Per Page
 *                 default: 25
 *               sort:
 *                 type: string
 *                 title: Sort
 *                 default: "created:desc"
 *               volume_id:
 *                 type: string
 *                 title: Volume Id
 *               name:
 *                 type: string
 *                 title: Name
 *               status:
 *                 type: string
 *                 title: Status
 *               type:
 *                 type: string
 *                 title: Type
 *               az:
 *                 type: string
 *                 title: Az
 *               server_name:
 *                 type: string
 *                 title: Server Name
 *           example:
 *             page: 1
 *             per_page: 25
 *             sort: "created:desc"
 *             status: "available"
 *             type: "standard"
 *             az: "nova"
 *     responses:
 *       200:
 *         description: List of volumes
 */
router.post('/cinder/volumes', (req, res) => {
	res.json({
		"data": [
			{
				"id": "7e0be603-e8b4-4966-97b1-7804a4bb9268",
				"name": "DAR-Volume3",
				"description": "-",
				"size": "1 GiB",
				"status": "Available",
				"group": {
					"id": "b0f4c695-d821-4098-875e-83d9180ff16d",
					"name": "DAR-Group-3"
				},
				"type": "az2-stable1",
				"attached_to": "-",
				"availability_zone": "zone2",
				"bootable": "No",
				"encrypted": "No",
				"snapshot": "Yes"
			},
			{
				"id": "f69c1f66-efd5-472d-816a-72b9c57b7ac9",
				"name": "f69c1f66-efd5-472d-816a-72b9c57b7ac9",
				"description": "-",
				"size": "20 GiB",
				"status": "In-use",
				"group": null,
				"type": "az1-stable2",
				"attached_to": "DAR-VM3 on /dev/vda",
				"availability_zone": "zone1",
				"bootable": "Yes",
				"encrypted": "No",
				"snapshot": "No"
			},
			{
				"id": "037582c5-c575-4701-b3a2-e93c519f7e89",
				"name": "037582c5-c575-4701-b3a2-e93c519f7e89",
				"description": "-",
				"size": "20 GiB",
				"status": "In-use",
				"group": null,
				"type": "az1-stable2",
				"attached_to": "DAR-VM4 on /dev/vda",
				"availability_zone": "zone1",
				"bootable": "Yes",
				"encrypted": "No",
				"snapshot": "No"
			},
			{
				"id": "55cb3b81-a566-44d0-8b36-91464e361d9b",
				"name": "test",
				"description": "-",
				"size": "30 GiB",
				"status": "In-use",
				"group": null,
				"type": "az1-stable2",
				"attached_to": "DAR-VM2 on /dev/vda",
				"availability_zone": "zone1",
				"bootable": "Yes",
				"encrypted": "No",
				"snapshot": "No"
			},
			{
				"id": "de5b2914-3561-42a8-b27d-2877a38bd83b",
				"name": "LEOSTREAM-2019",
				"description": "-",
				"size": "150 GiB",
				"status": "Available",
				"group": null,
				"type": "az1-stable2",
				"attached_to": "-",
				"availability_zone": "zone1",
				"bootable": "Yes",
				"encrypted": "No",
				"snapshot": "Yes"
			},
			{
				"id": "4862dd81-3651-4e1c-b57b-6744999290e9",
				"name": "4862dd81-3651-4e1c-b57b-6744999290e9",
				"description": "-",
				"size": "10 GiB",
				"status": "In-use",
				"group": null,
				"type": "az1-stable2",
				"attached_to": "DAR-VM1 on /dev/vda",
				"availability_zone": "zone1",
				"bootable": "Yes",
				"encrypted": "No",
				"snapshot": "Yes"
			},
			{
				"id": "2079440e-ac50-41a8-aab1-3b7bfd8f6172",
				"name": "DAR-Volume1",
				"description": "-",
				"size": "10 GiB",
				"status": "In-use",
				"group": null,
				"type": "az1-stable2",
				"attached_to": "DAR-VM1 on /dev/vdb",
				"availability_zone": "zone1",
				"bootable": "No",
				"encrypted": "No",
				"snapshot": "Yes"
			}
		],
		"meta": {
			"page": 1,
			"per_page": 25,
			"total": 7,
			"has_prev": false,
			"has_next": false,
			"sort": "created:desc",
			"filters": {
				"volume_id": null,
				"name": null,
				"status": null,
				"type": null,
				"az": null,
				"server_name": null
			},
			"page_sizes": [
				25,
				50,
				100,
				"All"
			],
			"cache": {
				"last_updated": "2025-11-06T03:46:14.845396+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Volumes Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}:
 *   get:
 *     summary: Get volume details
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: volume_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Volume details
 */
router.get('/cinder/volumes/:volume_id', (req, res) => {
	const { volume_id } = req.params;
	res.json({
		"data": {
			"name": volume_id,
			"id": volume_id,
			"description": "-",
			"project_id": "3c748645f70b4746b20857f8eb446a00",
			"status": "In-use",
			"group": {
				"id": "test",
				"name": "test"
			},
			"specs": {
				"size": "20 GiB",
				"type": "az1-stable2",
				"bootable": "Yes",
				"encrypted": "No",
				"created": "Oct. 15, 2025, 5:40 a.m."
			},
			"attachments": [
				{
					"server_attached": "DAR-VM3 on /dev/vda",
					"server_id": "ed2c7329-7a52-4276-853b-9e0cb79d295a",
					"device": "/dev/vda"
				},
				{
					"server_attached": "DAR-VM4 on /dev/vda",
					"server_id": "ed2c7328-7a52-4276-853b-9e0cb79d295a",
					"device": "/dev/vda"
				}
			],
			"volume_source": {
				"type": "Image",
				"name": "bm-win2k19",
				"id": "f0fdecd4-5b9f-48b1-bad3-bda222517287"
			},
			"metadata": {
				"key_name": "None",
				"image_name": "TCSECP Ubuntu 18.04 LTS",
				"image_id": "550f4e04-0990-4a64-99fe-2c3a786d28d1",
				"neeraj": "test-metadata"
			},
			"snapshots": [
            {
                "id": "025e2e9d-ad6d-4519-995d-32e06a2fd83e",
                "description": "",
                "name": "test",
                "status": "Available",
                "size": "1 GiB",
                "created": "Dec. 17, 2025, 6:01 a.m.",
                "group_snapshot_name": "-",
                "group_snapshot_id": "-"
            },
            {
                "id": "f5e685d8-19c4-4168-8d66-78a1243d7c07",
                "description": "Test",
                "name": "Dar-test123",
                "status": "Available",
                "size": "1 GiB",
                "created": "Nov. 5, 2025, 7:37 a.m.",
                "group_snapshot_name": "-",
                "group_snapshot_id": "-"
            },
            {
                "id": "9635d0d1-4cff-4b67-bbe1-79ee43396930",
                "description": "",
                "name": "DAR-Volume3-Snapshot1",
                "status": "Available",
                "size": "1 GiB",
                "created": "Nov. 3, 2025, 6:34 a.m.",
                "group_snapshot_name": "-",
                "group_snapshot_id": "-"
            }
        ]
		},
		"status": {
			"code": 200,
			"message": "Volume Detail Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/volume_snapshots:
 *   get:
 *     summary: Get volume snapshots
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: List of volume snapshots
 */
router.get('/cinder/volume_snapshots', (req, res) => {
	res.json({
		"data": [
			{
				"id": "f5e685d8-19c4-4168-8d66-78a1243d7c07",
				"name": "Dar-test123",
				"description": "Test",
				"size": "1 GB",
				"status": "AVAILABLE",
				"group_snapshot_id": "-",
				"group_snapshot_name": "-",
				"volume_id": "7e0be603-e8b4-4966-97b1-7804a4bb9268",
				"volume_name": "DAR-Volume3"
			},
			{
				"id": "66047aa1-02a8-496b-9661-9a7ee55799bd",
				"name": "DAR-Group3-GroupShapShot1",
				"description": "-",
				"size": "1 GB",
				"status": "AVAILABLE",
				"group_snapshot_id": "5c34d106-84d0-4690-a99b-a2ef8007d08b",
				"group_snapshot_name": "DAR-Group3-GroupShapShot1",
				"volume_id": "7e0be603-e8b4-4966-97b1-7804a4bb9268",
				"volume_name": "DAR-Volume3"
			},
			{
				"id": "9635d0d1-4cff-4b67-bbe1-79ee43396930",
				"name": "DAR-Volume3-Snapshot1",
				"description": "-",
				"size": "1 GB",
				"status": "AVAILABLE",
				"group_snapshot_id": "-",
				"group_snapshot_name": "-",
				"volume_id": "7e0be603-e8b4-4966-97b1-7804a4bb9268",
				"volume_name": "DAR-Volume3"
			},
			{
				"id": "24c1c549-889f-450c-927f-49b2737d613a",
				"name": "DAR-Volume1-Snapshot",
				"description": "-",
				"size": "10 GB",
				"status": "AVAILABLE",
				"group_snapshot_id": "-",
				"group_snapshot_name": "-",
				"volume_id": "2079440e-ac50-41a8-aab1-3b7bfd8f6172",
				"volume_name": "DAR-Volume1"
			},
			{
				"id": "6c218ff4-9495-4d77-ad18-e4423908eb13",
				"name": "snapshot for DAR-VM1-Snapshot",
				"description": "-",
				"size": "10 GB",
				"status": "AVAILABLE",
				"group_snapshot_id": "-",
				"group_snapshot_name": "-",
				"volume_id": "4862dd81-3651-4e1c-b57b-6744999290e9",
				"volume_name": "4862dd81-3651-4e1c-b57b-6744999290e9"
			},
			{
				"id": "46aeab61-1f75-45ff-80ca-c40d4e0a2d60",
				"name": "snapshot for DAR-VM1-Snapshot",
				"description": "-",
				"size": "10 GB",
				"status": "AVAILABLE",
				"group_snapshot_id": "-",
				"group_snapshot_name": "-",
				"volume_id": "2079440e-ac50-41a8-aab1-3b7bfd8f6172",
				"volume_name": "DAR-Volume1"
			},
			{
				"id": "2cbc8fb9-1b8c-423a-b1ee-6a5591d0e880",
				"name": "LeoStream-Snapshot",
				"description": "LeoStream-Snapshot",
				"size": "150 GB",
				"status": "AVAILABLE",
				"group_snapshot_id": "-",
				"group_snapshot_name": "-",
				"volume_id": "de5b2914-3561-42a8-b27d-2877a38bd83b",
				"volume_name": "LEOSTREAM-2019"
			}
		],
		"meta": {
			"total": 7,
			"cache": {
				"last_updated": "2025-11-06T03:49:29.907290+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Volume Snapshots Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/volume_snapshots/{snapshot_id}:
 *   get:
 *     summary: Get volume snapshot details
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: snapshot_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Volume snapshot details
 */
router.get('/cinder/volume_snapshots/:snapshot_id', (req, res) => {
	const { snapshot_id } = req.params;
	res.json({
		"data": {
			"name": "DAR-Volume1-Snapshot",
			"id": snapshot_id,
			"description": "-",
			"project_id": "3c748645f70b4746b20857f8eb446a00",
			"status": "Available",
			"volume_id": "2079440e-ac50-41a8-aab1-3b7bfd8f6172",
			"volume_name": "DAR-Volume1",
			"group_snapshot_id": "-",
			"group_snapshot_name": "-",
			"size": "10 GiB",
			"created": "Oct. 7, 2025, 9:05 a.m.",
			"metadata": "None"
		},
		"status": {
			"code": 200,
			"message": "Snapshot Detail Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/containers:
 *   get:
 *     summary: Get containers
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: List of containers
 */
router.get('/cinder/containers', (req, res) => {
	res.json({
		"data": [
			{
				"name": "ECP-Portal-CodeBackUp",
				"object_count": 25,
				"size_human": "163.69 MB",
				"date_created": "Sep 3, 2025 12:17:50 PM",
				"storage_policy": "default-placement",
				"public_access_link": "https://radosgw2.tcsecp.com:443/swift/v1/AUTH_3c748645f70b4746b20857f8eb446a00/ECP-Portal-CodeBackUp"
			},
			{
				"name": "PrivateContainer",
				"object_count": 2,
				"size_human": "47.51 MB",
				"date_created": "Sep 18, 2025 07:55:33 AM",
				"storage_policy": "default-placement",
				"public_access_link": "https://radosgw2.tcsecp.com:443/swift/v1/AUTH_3c748645f70b4746b20857f8eb446a00/PrivateContainer"
			},
			{
				"name": "Test",
				"object_count": 3,
				"size_human": "5.81 KB",
				"date_created": "Sep 18, 2025 06:22:35 AM",
				"storage_policy": "default-placement",
				"public_access_link": null
			},
			{
				"name": "UX-Test",
				"object_count": 3,
				"size_human": "5.95 MB",
				"date_created": "Oct 15, 2025 05:16:33 AM",
				"storage_policy": "default-placement",
				"public_access_link": null
			},
			{
				"name": "test",
				"object_count": 0,
				"size_human": "0 B",
				"date_created": "Oct 16, 2025 08:15:37 AM",
				"storage_policy": "default-placement",
				"public_access_link": null
			}
		],
		"status": {
			"code": 200,
			"message": "Containers listed successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/containers/{container}:
 *   get:
 *     summary: Get container details
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: container
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: path
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Container details
 *   delete:
 *     summary: Delete container
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: container
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Container deleted
 */
router.get('/cinder/containers/:container', (req, res) => {
	const { container } = req.params;
	const { path } = req.query;

	// If path parameter is provided, return filtered response for that path
	if (path) {
		return res.json({
			"data": {
				"name": "ECP-Portal-CodeBackUp",
				"object_count": 26,
				"size_human": "177.56 MB",
				"date_created": "Sep 3, 2025",
				"storage_policy": "default-placement",
				"public_access_link": "https://radosgw2.tcsecp.com:443/swift/v1/AUTH_3c748645f70b4746b20857f8eb446a00/ECP-Portal-CodeBackUp",
				"objects": [
					{
						"name": "ecp-ui-git-code-backup.zip",
						"bytes": 72087010,
						"size_human": "68.75 MB",
						"content_type": "application/zip",
						"hash": "94ffdc5442f9eae4e52194eff1622f38",
						"last_modified": "Nov 5, 2025 07:32:54 PM"
					},
					{
						"name": "old",
						"bytes": 0,
						"size_human": "Folder",
						"content_type": "folder",
						"hash": null,
						"last_modified": null
					}
				],
				"cursor": {
					"path": "UI",
					"prefix": "UI/",
					"delimiter": "/"
				}
			},
			"status": {
				"code": 200,
				"message": "Container detail fetched successfully"
			},
			"error": null
		});
	}
	return res.json({
		"data": {
			"name": "ECP-Portal-CodeBackUp",
			"object_count": 26,
			"size_human": "177.56 MB",
			"date_created": "Sep 3, 2025",
			"storage_policy": "default-placement",
			"public_access_link": "https://radosgw2.tcsecp.com:443/swift/v1/AUTH_3c748645f70b4746b20857f8eb446a00/ECP-Portal-CodeBackUp",
			"objects": [
				{
					"name": "BFF",
					"bytes": 0,
					"size_human": "Folder",
					"content_type": "folder",
					"hash": null,
					"last_modified": null
				},
				{
					"name": "Script",
					"bytes": 0,
					"size_human": "Folder",
					"content_type": "folder",
					"hash": null,
					"last_modified": null
				},
				{
					"name": "UI",
					"bytes": 0,
					"size_human": "Folder",
					"content_type": "folder",
					"hash": null,
					"last_modified": null
				},
				{
					"name": "test.txt",
					"bytes": 1191,
					"size_human": "1.16 KB",
					"content_type": "text/plain",
					"hash": "d57084be2ae7169df49486626e239fe7",
					"last_modified": "Nov 6, 2025 03:55:47 AM"
				}
			],
			"cursor": {
				"path": "",
				"prefix": "",
				"delimiter": "/"
			}
		},
		"status": {
			"code": 200,
			"message": "Container detail fetched successfully"
		},
		"error": null
	});
});

router.delete('/cinder/containers/:container', (req, res) => {
	const { container } = req.params;
	res.json({
		"data": [
			{
				"container": "ECP-Del-Container"
			}
		],
		"status": {
			"code": 200,
			"message": "Container deleted successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/container/create_container:
 *   post:
 *     summary: Create container
 *     tags: [Cinder]
 *     responses:
 *       201:
 *         description: Container created
 */
router.post('/cinder/container/create_container', (req, res) => {
	res.status(201).json({
		"data": [
			{
				"container": "ECP-Test-Container"
			}
		],
		"status": {
			"code": 201,
			"message": "Container created successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/containers/{container}/folders:
 *   post:
 *     summary: Create folder in container
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: container
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Folder created
 */
router.post('/cinder/containers/:container/folders', (req, res) => {
	const { container } = req.params;
	res.status(201).json({
		"data": [
			{
				"folder": "test/"
			}
		],
		"status": {
			"code": 201,
			"message": "Folder created successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/containers/{container}/upload:
 *   post:
 *     summary: Upload file to container
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: container
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File uploaded
 */
router.post('/cinder/containers/:container/upload', (req, res) => {
	const { container } = req.params;
	res.json({
		"data": [
			{
				"file": "my-key.pem",
				"bytes": 1675
			}
		],
		"status": {
			"code": 200,
			"message": "File uploaded successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/containers/{container}/objects/{name}:
 *   delete:
 *     summary: Delete object from container
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: container
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Object deleted
 */
router.delete('/cinder/containers/:container/objects/:name', (req, res) => {
	const { container, name } = req.params;
	res.json({
		"data": [
			{
				"deleted": "my-key.pem"
			}
		],
		"status": {
			"code": 200,
			"message": "Object deleted"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/containers/{container}/objects/{name}/edit:
 *   post:
 *     summary: Edit object in container
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: container
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File updated
 */
router.post('/cinder/containers/:container/objects/:name/edit', (req, res) => {
	const { container, name } = req.params;
	res.json({
		"data": [
			{
				"edited": container+"/"+name,
				"bytes": 1675
			}
		],
		"status": {
			"code": 200,
			"message": "File updated successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/containers/{container}/objects/{name}/copy:
 *   post:
 *     summary: Copy object in container
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: container
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Object copied
 */
router.post('/cinder/containers/:container/objects/:name/copy', (req, res) => {
	const { container, name } = req.params;
	res.json({
		"data": [
			{
				"copied": {
					"from": container+"/"+name,
					"to": "ECP-Test-Container/new-key.pem"
				}
			}
		],
		"status": {
			"code": 200,
			"message": "Object copied"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/containers/{container}/objects/{name}/download:
 *   get:
 *     summary: Download object from container
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: container
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File downloaded
 */
router.get('/cinder/containers/:container/objects/:name/download', (req, res) => {
	const { container, name } = req.params;

	// Set download headers similar to the real API
	const filename = name || 'downloaded-file.txt';
	const fileExtension = filename.split('.').pop() || 'txt';

	// Determine content type based on file extension - default to text/plain
	let contentType = 'text/plain';
	if (fileExtension === 'pem') {
		contentType = 'application/pem-certificate-chain';
	} else if (fileExtension === 'json') {
		contentType = 'application/json';
	} else if (fileExtension === 'zip') {
		contentType = 'application/zip';
	}

	// Mock file content - default to text content for unknown file types
	let mockContent = '';
	if (fileExtension === 'pem') {
		mockContent = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC8z2NOsM6f83IQ
dqiL4yT9G3jfnMDI57rS69oq8ooUirAn4to/SH8ZkjAaHMUFFcLtyRrMYcORCqdr
UNZNm9fptlQNlzprs5IvI4+8ACPvm5KiuKnDzn7h9U+nmBnHCvMYhrrN5qIkuspl
7JV1TlI6A8t9ZeFfrqBevlvCzC+T43ZzP9VVJ2xBAs15qRunvpi46M8URyq5v1KB
ETXAJfHWLhKJJN4nh/yyCtL6xLi97V/v0P8EIzMxk8dK3HjjlTaLA+Ky9ahR1eS6
zXrDVYTs+/h4plqVE0EotW7XJr4iOKrURVg5vWCLO7zxuCJehS7A01rLNqytvn9K
zlwz75ddAgMBAAECggEBALBf+e9HvXrz7RBpLKw0gVXIhJzk2QRhzKYhBhGFIVJH
-----END PRIVATE KEY-----`;
	} else if (fileExtension === 'json') {
		mockContent = JSON.stringify({ message: 'Mock JSON file content', timestamp: new Date().toISOString() }, null, 2);
	} else {
		// Default to text content for all other file types (including .txt, .log, .config, .md, etc.)
		mockContent = `This is a mock text file content for ${filename}.
File type: ${fileExtension}
Generated on: ${new Date().toISOString()}
Container: ${container}

This is sample text content that can be used for testing downloads of various file types.
The actual file content would depend on the specific file being downloaded.`;
	}

	// Set response headers to mimic file download
	res.set({
		'Content-Type': contentType,
		'Content-Disposition': `attachment; filename="${filename}"; filename*=UTF-8''${filename}`,
		'Content-Length': Buffer.byteLength(mockContent, 'utf8'),
		'Accept-Ranges': 'bytes',
		'ETag': 'eb9c8a7bab05f3b8cfacbdef1cf5906a',
		'Last-Modified': new Date().toUTCString(),
		'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
		'Vary': 'Origin,Access-Control-Request-Method,Access-Control-Request-Headers',
		'X-Request-ID': '572ca48ec361f3401ce873c7a83323df',
		'X-Session-ID': 'f1bb18f6-9dca-4779-aba7-c4b37a17e99b',
		'X-User-Name': '1739052',
		'X-User-Request-ID': '1739052-f1bb18f69dca'
	});

	// Send the file content
	res.status(200).send(mockContent);
});

/**
 * @swagger
 * /cinder/object_store/summary:
 *   get:
 *     summary: Get object store summary
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Object store summary
 */
router.get('/cinder/object_store/summary', (req, res) => {
	res.json({
		"data": {
			"project_id": "3c748645f70b4746b20857f8eb446a00",
			"container_count": 6,
			"total_objects": 41,
			"total_bytes": 234200421,
			"total_size_human": "223.35 MB"
		},
		"status": {
			"code": 200,
			"message": "Object Store Summary Calculated Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/groups:
 *   get:
 *     summary: Get groups
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: List of groups
 */
router.get('/cinder/groups', (req, res) => {
	res.json({
		"data": [
			{
				"id": "2ea552dc-0fa9-4a9f-80ef-0bfaeac51390",
				"name": "newSnapGrp",
				"description": "snapGrp",
				"status": "Available",
				"availability_zone": "zone2",
				"volume_type": "az2-stable1",
				"has_snapshots": "No"
			},
			{
				"id": "66555c94-779b-4a32-918e-8a3dd3fa2039",
				"name": "nameGroup",
				"description": "grp",
				"status": "Error",
				"availability_zone": "nova",
				"volume_type": "zone1, az1-arbor, az2-stable1, test_zone, stg-ent-storage, az1-stable2",
				"has_snapshots": "No"
			},
			{
				"id": "500ad608-af77-47d9-9e5d-382f668aae19",
				"name": "abcGroup",
				"description": "grpp",
				"status": "Available",
				"availability_zone": "zone1",
				"volume_type": "az1-arbor-new",
				"has_snapshots": "No"
			},
			{
				"id": "36ae4e5e-160a-40b4-ade1-501cff5b7c31",
				"name": "aa",
				"description": "aa",
				"status": "Available",
				"availability_zone": "zone2",
				"volume_type": "az2-stable1",
				"has_snapshots": "No"
			},
			{
				"id": "8c99d6df-8998-4c63-b312-1836125ceb11",
				"name": "DAR-Group-4",
				"description": "-",
				"status": "Error",
				"availability_zone": "zone2",
				"volume_type": "az1-stable1",
				"has_snapshots": "No"
			},
			{
				"id": "088075e2-1d0b-4c4a-9b39-ea7d37353dcf",
				"name": "DAR-Group-4",
				"description": "-",
				"status": "Available",
				"availability_zone": "zone2",
				"volume_type": "az2-stable2",
				"has_snapshots": "No"
			},
			{
				"id": "b0f4c695-d821-4098-875e-83d9180ff16d",
				"name": "DAR-Group-3",
				"description": "-",
				"status": "Available",
				"availability_zone": "zone2",
				"volume_type": "az2-stable1",
				"has_snapshots": "Yes"
			}
		],
		"meta": {
			"total": 7,
			"cache": {
				"last_updated": "2025-11-20T04:59:38.560014+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Groups fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/groups/{group_id}:
 *   get:
 *     summary: Get group details
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Group details
 *   delete:
 *     summary: Delete group
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       202:
 *         description: Group deletion initiated
 */
router.get('/cinder/groups/:group_id', (req, res) => {
	const { group_id } = req.params;
	res.json({
		"data": {
			"name": "newSnapGrp",
			"id": group_id,
			"description": "snapGrp",
			"status": "Available",
			"availability_zone": "zone2",
			"group_type": "0faccd78-7868-426b-940b-3ad3153a1357",
			"created": "Nov. 17, 2025, 5:50 p.m.",
			"replication_status": "disabled",
			"volume_type": "az2-stable1",
			"volumes": [
				{
					"id": "0a332c37-0f92-4939-8518-33cae10ff49e",
					"name": "0a332c37-0f92-4939-8518-33cae10ff49e"
				},
				{
					"id": "cfbec9e3-a7db-44f5-a44a-6422a79f8e3f",
					"name": "DAR-Group3-GroupShapShot12"
				}
			]
		},
		"status": {
			"code": 200,
			"message": "Group detail fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/group_snapshots:
 *   get:
 *     summary: Get group snapshots
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: List of group snapshots
 */
router.get('/cinder/group_snapshots', (req, res) => {
	res.json({
		"data": [
			{
				"id": "5c34d106-84d0-4690-a99b-a2ef8007d08b",
				"name": "DAR-Group3-GroupShapShot1",
				"description": "-",
				"status": "Available",
				"group": "DAR-Group-3",
				"group_id": "b0f4c695-d821-4098-875e-83d9180ff16d"
			}
		],
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-11-20T05:00:48.239291+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Group Snapshots Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/group_snapshots/{group_snapshot_id}:
 *   get:
 *     summary: Get group snapshot details
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: group_snapshot_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Group snapshot details
 *   delete:
 *     summary: Delete group snapshot
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: group_snapshot_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       202:
 *         description: Group snapshot deletion initiated
 */
router.get('/cinder/group_snapshots/:group_snapshot_id', (req, res) => {
	const { group_snapshot_id } = req.params;
	res.json({
		"data": {
			"name": "DAR-Group3-GroupShapShot1",
			"id": group_snapshot_id,
			"status": "Available",
			"group": "DAR-Group-3",
			"group_id": "b0f4c695-d821-4098-875e-83d9180ff16d",
			"group_type": "0faccd78-7868-426b-940b-3ad3153a1357",
			"created": "Nov. 3, 2025, 6:35 a.m.",
			"snapshot_volume_type": "az2-stable1",
			"snapshot_volumes": [
				{
					"id": "7e0be603-e8b4-4966-97b1-7804a4bb9268",
					"name": "DAR-Volume3"
				}
			]
		},
		"status": {
			"code": 200,
			"message": "Group Snapshot Detail Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/group_types:
 *   get:
 *     summary: Get group types
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: List of group types
 */
router.get('/cinder/group_types', (req, res) => {
  res.json({
    "data": [
      {
        "id": "0faccd78-7868-426b-940b-3ad3153a1357",
        "name": "az2-test-vol-gp-1"
      }
    ],
    "meta": {
      "total": 1,
      "cache": {
        "last_updated": "2025-12-02T07:21:12.702880+00:00"
      }
    },
    "status": {
      "code": 200,
      "message": "Group Types fetched successfully"
    },
    "error": null
  });
});

/*
Create group request
{
  "name": "swagger-test-group",
  "group_type": "0faccd78-7868-426b-940b-3ad3153a1357",
  "volume_types": "test_zone",
  "description": "Test group created from swagger",
  "availability_zone": "zone1"
}
*/
/**
 * @swagger
 * /cinder/groups/create_group:
 *   post:
 *     summary: Create group
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Group created successfully
 */
router.post('/cinder/groups/create_group', (req, res) => {
  res.json({
    "data": {
      "id": "c88b7ec9-3e4d-4150-9906-5c22d2db6862",
      "name": "swagger-test-group",
      "status": "Creating"
    },
    "status": {
      "code": 200,
      "message": "Group Created Successfully"
    },
    "error": null
  });
});

/**
Create request 
{
  "name": "swagger-group-snapshot",
  "description": "group snapshot created from swagger"
}
 */
/**
 * @swagger
 * /cinder/groups/{group_id}/create_group_snapshot:
 *   post:
 *     summary: Create group snapshot
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Group snapshot created
 */
router.post('/cinder/groups/:group_id/create_group_snapshot', (req, res) => {
  const { group_id } = req.params;
  res.json({
    "data": {
      "id": "a3ed37ee-3340-40f0-b124-dff4660f2fa0",
      "name": "swagger-group-snapshot",
      "status": "Creating"
    },
    "status": {
      "code": 200,
      "message": "Group Snapshot Created Successfully"
    },
    "error": null
  });
});

/*
{
  "name": "swagger-group-edited",
  "description": "edited group using swagger"
}
*/
/**
 * @swagger
 * /cinder/groups/{group_id}/edit_group:
 *   post:
 *     summary: Edit group
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Group updated
 */
router.post('/cinder/groups/:group_id/edit_group', (req, res) => {
  const { group_id } = req.params;
  res.json({
    "data": {
      "id": group_id,
      "name": "swagger-group-edited",
      "status": "Available",
      "description": "edited group using swagger"
    },
    "status": {
      "code": 200,
      "message": "Group Updated Successfully"
    },
    "error": null
  });
});

/*
{
  "name": "cloned-group-from-swagger",
  "description": "Cloned group using swagger",
  "source_group_id": "a435e720-51a8-465d-8ea5-966dd957ded2"
}
  */
/**
 * @swagger
 * /cinder/groups/clone_group:
 *   post:
 *     summary: Clone group
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Group cloned
 */
router.post('/cinder/groups/clone_group', (req, res) => {
  res.json({
    "data": {
      "id": "79eb1800-1445-442c-aea9-bf87b509e22f",
      "name": "cloned-group-from-swagger",
      "status": "Creating"
    },
    "status": {
      "code": 200,
      "message": "Group Cloned"
    },
    "error": null
  });
});

/**
 {
  "add_volumes": [
    "506f2545-bae5-4fb6-a074-856b2735b4c3"
  ],
  "remove_volumes": [
  ]
}
 */
/**
 * @swagger
 * /cinder/groups/{group_id}/manage_volumes:
 *   post:
 *     summary: Manage group volumes
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       202:
 *         description: Group volumes update initiated
 */
router.post('/cinder/groups/:group_id/manage_volumes', (req, res) => {
  const { group_id } = req.params;
  res.json({
    "data": [
      {
        "group_id": group_id,
        "added_volumes": [
          "506f2545-bae5-4fb6-a074-856b2735b4c3"
        ],
        "removed_volumes": [],
        "add_count": 1,
        "remove_count": 0
      }
    ],
    "status": {
      "code": 202,
      "message": "Group volumes update initiated"
    },
    "error": null
  });
});

/**
 * @swagger
 * /cinder/groups/{group_id}/remove_all_volumes:
 *   post:
 *     summary: Remove all volumes from group
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       202:
 *         description: All volumes removal initiated
 */
router.post('/cinder/groups/:group_id/remove_all_volumes', (req, res) => {
  const { group_id } = req.params;
  res.status(202).json({
    "data": [
      {
        "group_id": group_id,
        "removed_volumes": [
          "405b7bb4-6a77-4495-b95a-b5cb352674ed",
          "506f2545-bae5-4fb6-a074-856b2735b4c3"
        ],
        "count": 2
      }
    ],
    "status": {
      "code": 202,
      "message": "All volumes removal initiated"
    },
    "error": null
  });
});

router.delete('/cinder/groups/:group_id', (req, res) => {
  const { group_id } = req.params;
  res.json({
    "data": [
      {
        "deleted": group_id,
        "delete_volumes": false
      }
    ],
    "status": {
      "code": 202,
      "message": "Group deletion initiated"
    },
    "error": null
  });
});

router.delete('/cinder/group_snapshots/:group_snapshot_id', (req, res) => {
  const { group_snapshot_id } = req.params;
  res.json({
    "data": [
      {
        "deleted": group_snapshot_id
      }
    ],
    "status": {
      "code": 202,
      "message": "Group snapshot deletion initiated"
    },
    "error": null
  });
});

/**
 {
  "name": "swagger-group-snap",
  "description": "swagger group",
  "group_snapshot_id": "a3ed37ee-3340-40f0-b124-dff4660f2fa0"
}
 */
/**
 * @swagger
 * /cinder/group_snapshots/create_group:
 *   post:
 *     summary: Create group from snapshot
 *     tags: [Cinder]
 *     responses:
 *       202:
 *         description: Group creation from snapshot initiated
 */
router.post('/cinder/group_snapshots/create_group', (req, res) => {
  res.json({
    "data": {
      "id": "278b8f46-750d-4536-ab99-44613755781c",
      "name": "swagger-group-snap",
      "status": "Creating",
      "group_snapshot_id": "a3ed37ee-3340-40f0-b124-dff4660f2fa0"
    },
    "status": {
      "code": 202,
      "message": "Group creation from snapshot initiated"
    },
    "error": null
  });
});

/**
 * @swagger
 * /cinder/volume_type:
 *   get:
 *     summary: List Volume Types
 *     tags: [Cinder]
 *     parameters:
 *       - name: refresh
 *         in: query
 *         required: false
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/cinder/volume_type', (req, res) => {
    res.json({
        "data": [
            {
                "id": "32e60d10-5c4f-4693-863d-e8978a33e54a",
                "name": "az1-arbor-new"
            },
            {
                "id": "bc86353d-6299-4bfc-bae3-a59742f98a23",
                "name": "test_zone"
            },
            {
                "id": "4890585b-7d51-42d3-a828-d56d5122d5ab",
                "name": "az1-stable2-new"
            },
            {
                "id": "c8d7b768-752e-4d64-86dc-9f1b8e2f27aa",
                "name": "stg-ent-storage"
            },
            {
                "id": "ca15cda4-847b-4cdc-9cf1-ac1cde573d6b",
                "name": "az2-arbor"
            },
            {
                "id": "323118d4-387e-4d2b-80ad-b56a4d8f0067",
                "name": "az2-stable1"
            },
            {
                "id": "f905892c-af0e-4d96-b38a-b6e11cdf92c2",
                "name": "az2-stable2"
            },
            {
                "id": "faf52bd1-595c-46b5-a967-d1e982e1677c",
                "name": "az1-stable2"
            },
            {
                "id": "316e3d26-1cfe-479a-a828-b462c0b51f8b",
                "name": "az1-stable1"
            },
            {
                "id": "27545da7-1fb8-4c9a-ab52-c7e8a89fbf4e",
                "name": "az1-arbor"
            },
            {
                "id": "208bd43f-07ee-4663-a733-356b99a674e7",
                "name": "zone1"
            }
        ],
        "meta": {
            "total": 11,
            "cache": {
                "last_updated": "2025-12-09T12:46:29.828498+00:00"
            }
        },
        "status": {
            "code": 200,
            "message": "Volume Type Names Fetched Successfully"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volume_summary:
 *   get:
 *     summary: Volume Summary
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Volume summary data
 */
router.get('/cinder/volume_summary', (req, res) => {
	res.json({
		"data": [
			{
				"title": "Total Volume",
				"max": "100",
				"percent": "75%",
				"current": "75",
				"remaining": "25",
				"subtitle": "Number of Volumes 75 of 100 Used"
			},
			{
				"title": "Total Volume Storage",
				"max": "1000 GiB",
				"percent": "88%",
				"current": "880 GiB",
				"remaining": "120 GiB",
				"subtitle": "Total Gibibytes 880 of 1,000 GiB Used"
			},
			{
				"title": "Number of Snapshots",
				"max": "10",
				"percent": "100%",
				"current": "10",
				"remaining": "0",
				"subtitle": "Number of Snapshots 10 of 10 Used"
			}
		],
		"status": {
			"code": 200,
			"message": "Volume Summary Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/snapshot_summary:
 *   get:
 *     summary: Snapshot Summary
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Snapshot summary data
 */
router.get('/cinder/snapshot_summary', (req, res) => {
    res.json({
        "data": [
            {
                "title": "Total Snapshot Storage",
                "max": "10000 GiB",
                "percent": "84%",
                "current": "8447 GiB",
                "remaining": "1553 GiB",
                "subtitle": "Total Gibibytes 8,447 of 10,000 GiB Used"
            },
            {
                "title": "Number of Snapshots",
                "max": "100",
                "percent": "4%",
                "current": "4",
                "remaining": "96",
                "subtitle": "Number of Snapshots 4 of 100 Used"
            }
        ],
        "status": {
            "code": 200,
            "message": "Snapshot Summary Fetched Successfully"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/disk-formats:
 *   get:
 *     summary: List Disk Formats
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: List of disk formats
 */
router.get('/cinder/disk-formats', (req, res) => {
    res.json({
        "data": [
            {
                "value": "qcow2",
                "label": "QCOW2 - QEMU Emulator"
            },
            {
                "value": "raw",
                "label": "Raw"
            },
            {
                "value": "vdi",
                "label": "VDI - Virtual Disk Image"
            },
            {
                "value": "vhd",
                "label": "VHD - Virtual Hard Disk"
            },
            {
                "value": "vmdk",
                "label": "VMDK - Virtual Machine Disk"
            }
        ],
        "status": {
            "code": 200,
            "message": "Disk formats fetched successfully"
        }
    });
});

/**
 * @swagger
 * /cinder/create_volume:
 *   post:
 *     summary: Create Volume
 *     tags: [Cinder]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "my-volume"
 *               size:
 *                 type: integer
 *                 example: 10
 *               description:
 *                 type: string
 *                 example: "Storage volume"
 *               volume_type:
 *                 type: string
 *                 example: "standard"
 *               availability_zone:
 *                 type: string
 *                 example: "nova"
 *               source_type:
 *                 type: string
 *                 example: "blank"
 *               image_id:
 *                 type: string
 *                 example: "ubuntu-22.04"
 *               metadata:
 *                 type: object
 *           example:
 *             name: "data-volume"
 *             size: 50
 *             description: "Volume for database storage"
 *             volume_type: "ssd"
 *             availability_zone: "nova"
 *             source_type: "blank"
 *     responses:
 *       200:
 *         description: Volume created successfully
 */
router.post('/cinder/create_volume', (req, res) => {
    res.json({
        "data": [
            {
                "id": "65613ce1-d65f-43d6-80d9-33905f916530",
                "name": "os-disk",
                "size": "40 GiB",
                "status": "creating"
            }
        ],
        "status": {
            "code": 200,
            "message": "Volume Created Successfully (image)"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/edit:
 *   post:
 *     summary: Edit Volume
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Volume updated successfully
 */
router.post('/cinder/volumes/:volume_id/edit', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": [
            {
                "name": "aswini-test",
                "description": "testing",
                "bootable": true
            }
        ],
        "status": {
            "code": 200,
            "message": "Volume updated"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/extend:
 *   post:
 *     summary: Extend Volume
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Volume extension initiated
 */
router.post('/cinder/volumes/:volume_id/extend', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": [
            {
                "volume_id": volume_id,
                "new_size": 20
            }
        ],
        "status": {
            "code": 200,
            "message": "Extend initiated"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/attachments:
 *   get:
 *     summary: Get Attachments
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Volume attachments retrieved
 */
router.get('/cinder/volumes/:volume_id/attachments', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": [
            {
                "attachment_id": "a32ceeab-6c38-4f3a-a6e1-1b95be4f91aa",
                "server_id": "a459582c-ef1f-413a-9e96-251fe7c13379",
                "device": "/dev/vda"
            }
        ],
        "status": {
            "code": 200,
            "message": "Attachments fetched (1)"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/attachable-servers:
 *   get:
 *     summary: List servers for volume attach (ACTIVE/SHUTOFF)
 *     tags: [Cinder]
 *     parameters:
 *       - in: path
 *         name: volume_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attachable servers list
 */
router.get('/cinder/volumes/:volume_id/attachable-servers', (req, res) => {
	const { volume_id } = req.params;
	// Example response taken from storage CSV; volume_id is echoed in description only
	res.json({
		"data": [
			{
				"server_id": "ac6764ee-94da-4e5f-a590-7731ba82d703",
				"server_name": "aswini-demo-2"
			},
			{
				"server_id": "a2135a59-7d05-4ae3-b0ca-fee9f2380ae0",
				"server_name": "aswini-test"
			},
			{
				"server_id": "d29aed0f-35a9-40f1-af2c-6fc5e910bf74",
				"server_name": "test-ash"
			}
		],
		"status": {
			"code": 200,
			"message": `Attachable servers fetched for volume ${volume_id} (3)`
		},
		"error": null
	});
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/attachments:
 *   post:
 *     summary: Attach Volume
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Volume attach requested
 */
router.post('/cinder/volumes/:volume_id/attachments', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": {
            "id": volume_id,
            "server_id": "a2135a59-7d05-4ae3-b0ca-fee9f2380ae0",
            "volume_id": volume_id,
            "device": "/dev/vdc"
        },
        "status": {
            "code": 200,
            "message": "Volume attach requested"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/attachments:
 *   delete:
 *     summary: Detach Volume
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Volume detach requested
 */
router.delete('/cinder/volumes/:volume_id/attachments', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": {
            "volume_id": volume_id,
            "server_id": "a2135a59-7d05-4ae3-b0ca-fee9f2380ae0"
        },
        "status": {
            "code": 200,
            "message": "Volume detach requested"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/actions/create_snapshot:
 *   post:
 *     summary: Create Snapshot
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Snapshot creation requested
 */
router.post('/cinder/volumes/:volume_id/actions/create_snapshot', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": {
            "id": "0e68a4c4-811a-40f4-ba53-76a57d5837ac",
            "name": "ash-snap"
        },
        "status": {
            "code": 200,
            "message": "Snapshot creation requested"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/actions/retype:
 *   post:
 *     summary: Retype Volume
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Retype requested
 */
router.post('/cinder/volumes/:volume_id/actions/retype', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": {
            "volume_id": volume_id,
            "new_type": "az1-stable1",
            "migration_policy": "on-demand"
        },
        "status": {
            "code": 200,
            "message": "Retype requested"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/actions/upload_image:
 *   post:
 *     summary: Upload Volume to Image
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Upload to image requested
 */
router.post('/cinder/volumes/:volume_id/actions/upload_image', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": {
            "image_id": "a73505f2-7f31-4ace-b4bd-2aa85e254b46",
            "image_name": "aswini-test-img"
        },
        "status": {
            "code": 200,
            "message": "Upload to image requested"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}/metadata:
 *   post:
 *     summary: Update Metadata
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Metadata updated successfully
 */
router.post('/cinder/volumes/:volume_id/metadata', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": {
            "test": "env1",
            "test2": "test1"
        },
        "status": {
            "code": 200,
            "message": "Metadata updated successfully"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/{volume_id}:
 *   delete:
 *     summary: Delete Volume
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Delete requested
 */
router.delete('/cinder/volumes/:volume_id', (req, res) => {
    const { volume_id } = req.params;
    res.json({
        "data": {
            "volume_id": volume_id,
            "mode": "delete",
            "cascade": false
        },
        "status": {
            "code": 200,
            "message": "Delete requested"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volumes/actions/bulk_delete:
 *   post:
 *     summary: Delete Multiple Volume
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Bulk delete requested
 */
router.post('/cinder/volumes/actions/bulk_delete', (req, res) => {
    res.json({
        "data": [
            {
                "volume_id": "2f52c68d-bc06-410d-8ff5-81df076b37af",
                "ok": true,
                "mode": "delete",
                "error": null
            },
            {
                "volume_id": "bcdb817b-b4db-457c-a035-498f9b7e2a0a",
                "ok": true,
                "mode": "delete",
                "error": null
            }
        ],
        "status": {
            "code": 200,
            "message": "Bulk delete requested"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volume_snapshots/{snapshot_id}:
 *   delete:
 *     summary: Delete Snapshot
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Snapshot deleted
 */
router.delete('/cinder/volume_snapshots/:snapshot_id', (req, res) => {
    const { snapshot_id } = req.params;
    res.json({
        "data": [
            {
                "id": snapshot_id,
                "status": "deleted"
            }
        ],
        "status": {
            "code": 200,
            "message": "Snapshot deleted"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volume_snapshots/{snapshot_id}/edit:
 *   post:
 *     summary: Edit Snapshot
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Snapshot updated
 */
router.post('/cinder/volume_snapshots/:snapshot_id/edit', (req, res) => {
    const { snapshot_id } = req.params;
    res.json({
        "data": [
            {
                "id": snapshot_id,
                "name": "test",
                "description": "testing desc"
            }
        ],
        "status": {
            "code": 200,
            "message": "Snapshot updated"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volume_snapshots/{snapshot_id}/metadata:
 *   post:
 *     summary: Update Snapshot Metadata
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Metadata updated successfully
 */
router.post('/cinder/volume_snapshots/:snapshot_id/metadata', (req, res) => {
    const { snapshot_id } = req.params;
    res.json({
        "data": {
            "env": "prod",
            "test": "testing"
        },
        "status": {
            "code": 200,
            "message": "Metadata updated successfully"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/volume_snapshots/delete_snapshots:
 *   post:
 *     summary: Delete Multiple Snapshot
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Snapshots delete completed with some errors
 */
router.post('/cinder/volume_snapshots/delete_snapshots', (req, res) => {
    res.json({
        "data": [
            {
                "requested": 2,
                "deleted": 0,
                "failed": 2,
                "results": [
                    {
                        "id": "2b499f85-2f3c-432f-9293-6319292c3d25",
                        "status": "error",
                        "code": 400
                    },
                    {
                        "id": "e37e80e5-90c8-4916-ae0e-0941011a1311",
                        "status": "error",
                        "code": 400
                    }
                ]
            }
        ],
        "status": {
            "code": 200,
            "message": "Snapshots delete completed with some errors"
        },
        "error": null
    });
});

/**
 * @swagger
 * /cinder/containers/{container}/objects:delete:
 *   post:
 *     summary: Delete Multiple Objects
 *     tags: [Cinder]
 *     responses:
 *       200:
 *         description: Objects bulk-deleted
 */
router.post('/cinder/containers/:container/objects:delete', (req, res) => {
    const { container } = req.params;
    res.json({
        "data": [
            {
                "Number Deleted": 2,
                "Number Not Found": 0,
                "Response Body": "",
                "Response Status": "200 OK",
                "Errors": []
            }
        ],
        "status": {
            "code": 200,
            "message": "Objects bulk-deleted"
        },
        "error": null
    });
});

//fetch workload list data
router.get('/cinder/workloads', (req, res) => {
    res.json({
        "data": [
             {
            id: '1a2b3c4d-5e6f-7890-abcd-ef1234567890',
            name: 'test-win-workload',
            description: 'data no desc',
            created_at: '2024-12-23T11:15:40Z',
            status: 'available',
            workload_type: 'parallel',
            scheduler_trust: 'established',
            snapshots: {
                total: 3,
                success: 1,
                error: 0
            }
        },
        {
            id: '2b3c4d5e-6f78-9012-bcde-f23456789012',
            name: 'backup-linux-workload',
            description: 'Linux backup workload for production',
            created_at: '2024-12-22T09:30:15Z',
            status: 'available',
            workload_type: 'serial',
            scheduler_trust: 'established',
            snapshots: {
                total: 5,
                success: 4,
                error: 1
            }
        },
        ],
        "status": {
            "code": 200,
            "message": "workloads data Fetched Successfully"
        },
        "error": null
    });
});

module.exports = router;