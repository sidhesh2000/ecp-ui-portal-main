const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /glance/images:
 *   get:
 *     summary: Get all images
 *     tags: [Glance]
 *     responses:
 *       200:
 *         description: List of images
 */
router.get('/glance/images', (req, res) => {
	res.json({
		"data": [
			{
				"id": "e9b23def-b5bf-4d0d-879e-04ae0c3e8f3b",
				"name": "focal",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "568 MB",
				"min_disk": "3",
				"min_ram": "0",
				"updated_at": "May 13, 2022 09:59:05 AM"
			},
			{
				"id": "59b3ee47-0e9e-4570-ba5d-9d5e63e659ad",
				"name": "fedora-coreos-32",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.74 GB",
				"min_disk": "10",
				"min_ram": "2",
				"updated_at": "Jul 27, 2022 12:43:25 PM"
			},
			{
				"id": "adba0ad1-76f4-4441-bac7-015cd4440719",
				"name": "TCSECP Microsoft Windows Server 2019 Datacenter Edition",
				"type": "Image",
				"os_type": "windows",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "15.00 GB",
				"min_disk": "30",
				"min_ram": "0",
				"updated_at": "Aug 14, 2024 06:03:42 AM"
			},
			{
				"id": "550f4e04-0990-4a64-99fe-2c3a786d28d1",
				"name": "TCSECP Ubuntu 18.04 LTS",
				"type": "Image",
				"os_type": "ubuntu",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "536 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 19, 2022 01:38:16 PM"
			}
		],
		"meta": {
			"total": 96,
			"cache": {
				"last_updated": "2025-12-02T08:12:10.147234+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Images Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /glance/{image_id}:
 *   get:
 *     summary: Get image details
 *     tags: [Glance]
 *     parameters:
 *       - in: path
 *         name: image_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Image details
 */
router.get('/glance/:image_id', (req, res) => {
	const { image_id } = req.params;
	res.json({
		"data": [
			{
				"image": {
					"id": image_id,
					"name": "focal",
					"type": "-",
					"status": "Active",
					"active": "Yes",
					"size": "568 MB",
					"min_disk": "3",
					"min_ram": "0",
					"disk_format": "QCOW2",
					"container_format": "BARE",
					"created_at": "May 13, 2022 09:58:49 AM",
					"updated_at": "May 13, 2022 09:59:05 AM"
				},
				"security": {
					"owner": "8ffaa57bb28e4aabb764f0dba58f440e",
					"filename": "-",
					"visibility": "Public",
					"protected": "No",
					"checksum": "efbb61d5ed3d773683c6b57e690a5b7e"
				},
				"custom_properties": {
					"virtual_size": "-",
					"properties": "{'hypervisor_type': 'qemu', 'architecture': 'x86_64'}",
					"owner_specified.shade.md5": "efbb61d5ed3d773683c6b57e690a5b7e",
					"owner_specified.shade.object": "images/focal",
					"owner_specified.shade.sha256": "1df09816277273d37f0acbabbbc41c0713e0b4c3cd209902dddce04decbb3969",
					"stores": "ceph",
					"direct_url": "rbd://8a2e33da-af2d-11ec-978d-85fbfd774b30/glance/e9b23def-b5bf-4d0d-879e-04ae0c3e8f3b/snap",
					"os_hidden": "false",
					"os_hash_algo": "sha512",
					"os_hash_value": "88aa00e13ed4270b390ba4da3890cf45e665a6dca9a172fc99e5c2a8cd9db3d04639a4badfcb695f78ab35126faea71ac45174f2a7bc29e67064ccc6b837f89b",
					"kernel_id": "-",
					"ramdisk_id": "-",
					"locations": [
						{
							"url": "rbd://8a2e33da-af2d-11ec-978d-85fbfd774b30/glance/e9b23def-b5bf-4d0d-879e-04ae0c3e8f3b/snap",
							"metadata": {
								"store": "ceph"
							}
						}
					],
					"tags": [],
					"file": "/v2/images/e9b23def-b5bf-4d0d-879e-04ae0c3e8f3b/file",
					"schema": "/v2/schemas/image",
					"metadata": {
						"properties": "{'hypervisor_type': 'qemu', 'architecture': 'x86_64'}",
						"owner_specified.shade.md5": "efbb61d5ed3d773683c6b57e690a5b7e",
						"owner_specified.shade.object": "images/focal",
						"owner_specified.shade.sha256": "1df09816277273d37f0acbabbbc41c0713e0b4c3cd209902dddce04decbb3969",
						"stores": "ceph",
						"direct_url": "rbd://8a2e33da-af2d-11ec-978d-85fbfd774b30/glance/e9b23def-b5bf-4d0d-879e-04ae0c3e8f3b/snap",
						"os_hidden": "false",
						"os_hash_algo": "sha512",
						"os_hash_value": "88aa00e13ed4270b390ba4da3890cf45e665a6dca9a172fc99e5c2a8cd9db3d04639a4badfcb695f78ab35126faea71ac45174f2a7bc29e67064ccc6b837f89b"
					}
				}
			}
		],
		"status": {
			"code": 200,
			"message": "Image Detail Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /glance/images/os_type_summary:
 *   get:
 *     summary: Get OS type summary
 *     tags: [Glance]
 *     responses:
 *       200:
 *         description: OS type summary
 */
router.get('/glance/images/os_type_summary', (req, res) => {
	res.json({
		"data": {
			"linux": 0,
			"windows": 5,
			"ubuntu": 1,
			"centos": 0,
			"rhel": 0,
			"debian": 0,
			"other": 0,
			"unknown": 90,
			"total": 96
		},
		"status": {
			"code": 200,
			"message": "Image OS type summary fetched successfully"
		},
		"error": null
	});
});

// ==================== ADDITIONAL GLANCE APIs ====================

/**
 * @swagger
 * /glance/{image_id}:
 *   delete:
 *     summary: Delete Image
 *     tags: [Glance]
 *     parameters:
 *       - in: path
 *         name: image_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Image deleted successfully
 */
router.delete('/glance/:image_id', (req, res) => {
	const { image_id } = req.params;
	res.json({
		"data": [
			{
				"image_id": image_id,
				"status": "deleted",
				"detail": null
			}
		],
		"status": {
			"code": 200,
			"message": "Image deleted successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /glance/images/boot-assets:
 *   get:
 *     summary: List Boot Assets
 *     tags: [Glance]
 *     responses:
 *       200:
 *         description: List of boot assets
 */
router.get('/glance/images/boot-assets', (req, res) => {
	res.json({
		"data": [
			{
				"id": "550f4e04-0990-4a64-99fe-2c3a786d28d1",
				"name": "TCSECP Ubuntu 18.04 LTS",
				"disk_format": "qcow2",
				"container_format": "bare",
				"visibility": "public",
				"size": "2.5 GB",
				"status": "active"
			},
			{
				"id": "7c8a9f2d-1234-5678-9abc-def012345678",
				"name": "CentOS 7 Minimal",
				"disk_format": "qcow2",
				"container_format": "bare",
				"visibility": "public",
				"size": "1.8 GB",
				"status": "active"
			},
			{
				"id": "9e3b4c5d-6789-0123-4567-890123456789",
				"name": "Windows Server 2019",
				"disk_format": "qcow2",
				"container_format": "bare",
				"visibility": "private",
				"size": "12.5 GB",
				"status": "active"
			}
		],
		"meta": {
			"total": 3,
			"cache": {
				"last_updated": "2025-12-02T07:48:42.922451+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Boot Assets Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /glance/images/choices:
 *   get:
 *     summary: List Image Choices
 *     tags: [Glance]
 *     responses:
 *       200:
 *         description: List of image choices for forms
 */
router.get('/glance/images/choices', (req, res) => {
	res.json({
		"data": [
			{
				"value": "550f4e04-0990-4a64-99fe-2c3a786d28d1",
				"label": "TCSECP Ubuntu 18.04 LTS"
			},
			{
				"value": "7c8a9f2d-1234-5678-9abc-def012345678",
				"label": "CentOS 7 Minimal"
			},
			{
				"value": "9e3b4c5d-6789-0123-4567-890123456789",
				"label": "Windows Server 2019"
			},
			{
				"value": "b4f8d2e1-3456-7890-1234-567890123456",
				"label": "Ubuntu 20.04 LTS"
			}
		],
		"status": {
			"code": 200,
			"message": "Image Choices Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /glance/{image_id}/edit:
 *   post:
 *     summary: Edit Image
 *     tags: [Glance]
 *     parameters:
 *       - in: path
 *         name: image_id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "test-machine"
 *               visibility:
 *                 type: string
 *                 example: "private"
 *               protected:
 *                 type: boolean
 *                 example: true
 *               min_disk:
 *                 type: integer
 *                 example: 10
 *               min_ram:
 *                 type: integer
 *                 example: 0
 *           example:
 *             name: "ubuntu-server"
 *             visibility: "private"
 *             protected: false
 *             min_disk: 20
 *             min_ram: 512
 *     responses:
 *       200:
 *         description: Image edited successfully
 */
router.post('/glance/:image_id/edit', (req, res) => {
	const { image_id } = req.params;
	res.json({
		"data": {
			"id": image_id,
			"name": req.body.name || "test-machine",
			"status": "active"
		},
		"status": {
			"code": 200,
			"message": "Image updated successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /glance/{image_id}/metadata:
 *   post:
 *     summary: Update, Add, Update, Remove Metadata
 *     tags: [Glance]
 *     parameters:
 *       - in: path
 *         name: image_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Image metadata updated successfully
 */
router.post('/glance/:image_id/metadata', (req, res) => {
	const { image_id } = req.params;
	res.json({
		"data": {
			"id": image_id,
			"name": "test-machine",
			"status": "active"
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
 * /glance/create_image:
 *   post:
 *     summary: Create Image
 *     tags: [Glance]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image_name:
 *                 type: string
 *                 description: Name for the image
 *               image_description:
 *                 type: string
 *                 description: Description for the image
 *               disk_format:
 *                 type: string
 *                 enum: [iso, qcow2, raw, vdi, vhd, vmdk, aki, ami, ari]
 *                 description: Disk format
 *               container_format:
 *                 type: string
 *                 enum: [bare, ovf, ova, ami, aki, ari, docker]
 *                 description: Container format
 *               os_type:
 *                 type: string
 *                 description: Operating system type
 *               min_disk:
 *                 type: integer
 *                 default: 0
 *                 description: Minimum disk size in GB
 *               min_ram:
 *                 type: integer
 *                 default: 0
 *                 description: Minimum RAM in MB
 *               architecture:
 *                 type: string
 *                 description: CPU architecture
 *               visibility:
 *                 type: string
 *                 enum: [private, shared, community, public]
 *                 default: private
 *               protected:
 *                 type: boolean
 *                 default: false
 *               metadata:
 *                 type: string
 *                 description: Comma-separated key=value pairs
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Image file to upload
 *               kernel_id:
 *                 type: string
 *                 description: Kernel image ID for AMI format
 *               ramdisk_id:
 *                 type: string
 *                 description: Ramdisk image ID for AMI format
 *             required:
 *               - image_name
 *               - disk_format
 *               - container_format
 *               - file
 *           example:
 *             image_name: "aswini-test"
 *             image_description: "Test Ubuntu image"
 *             disk_format: "qcow2"
 *             container_format: "bare"
 *             os_type: "linux"
 *             min_disk: 0
 *             min_ram: 0
 *             architecture: "x86_64"
 *             visibility: "private"
 *             protected: false
 *             metadata: "test=aswini, image=test1"
 *     responses:
 *       200:
 *         description: Image created successfully
 */
router.post('/glance/create_image', (req, res) => {
	res.json({
		"data": [
			{
				"id": "new-image-" + Date.now(),
				"name": req.body.image_name || req.body.name || "New Image",
				"status": "active"
			}
		],
		"status": {
			"code": 200,
			"message": "Image Created Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /glance/images/delete:
 *   post:
 *     summary: Delete Multiple Images
 *     tags: [Glance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               image_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: List of image IDs to delete
 *             required:
 *               - image_ids
 *           example:
 *             image_ids:
 *               - "e86e44cf-3045-4966-aaa1-90e27986120a"
 *               - "b888f332-3eda-46f9-9927-c243ff5c63f3"
 *     responses:
 *       200:
 *         description: Images deleted successfully
 */
router.post('/glance/images/delete', (req, res) => {
	const image_ids = req.body.image_ids || [];
	const results = image_ids.map(id => ({
		"image_id": id,
		"deleted": true,
		"code": 204,
		"message": "Deleted"
	}));
	
	res.json({
		"data": results,
		"status": {
			"code": 200,
			"message": `Bulk delete completed: ${image_ids.length} deleted, 0 failed`
		},
		"error": null
	});
});

module.exports = router;