const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /nova/servers:
 *   post:
 *     summary: Get all instances
 *     tags: [Nova]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 example: 1
 *               per_page:
 *                 type: integer
 *                 example: 25
 *               sort:
 *                 type: string
 *                 example: "created:desc"
 *               instance_id:
 *                 type: string
 *                 example: "string"
 *               instance_name:
 *                 type: string
 *                 example: "string"
 *               image_id:
 *                 type: string
 *                 example: "string"
 *               image_name:
 *                 type: string
 *                 example: "string"
 *               ipv4:
 *                 type: string
 *                 example: "string"
 *               flavor_id:
 *                 type: string
 *                 example: "string"
 *               flavor_name:
 *                 type: string
 *                 example: "string"
 *               keypair:
 *                 type: string
 *                 example: "string"
 *               status:
 *                 type: string
 *                 example: "string"
 *               az:
 *                 type: string
 *                 example: "string"
 *               vcpus:
 *                 type: string
 *                 example: "string"
 *           example:
 *             page: 1
 *             per_page: 25
 *             sort: "created:desc"
 *             instance_name: "web-server"
 *             status: "ACTIVE"
 *             flavor_name: "m1.medium"
 *     responses:
 *       200:
 *         description: List of instances
 */
router.post('/nova/servers', (req, res) => {
  res.json({
    "data": [
      {
        "instance_name": "ECP App Dev Server",
        "instance_id": "6ed53296-6593-4d65-aa10-6b76e6b3a7a3",
        "image_name": "LEOSTREAM-2019",
        "ip_address": "",
        "specs": {
          "flavor_name": "m1.tiny",
          "flavor_id": "656a7a32-af93-440c-83f2-766cd99a25d5",
          "disk": "0GB",
          "ram": "1GB",
          "vcpus": "1"
        },
        "key_pair": "a1",
        "status": "ERROR",
        "availability_zone": "-",
        "task": "None",
        "power_state": "No State",
        "age": "3 weeks",
        "locked": "Unlocked"
      },
      {
        "instance_name": "DAR-VM5",
        "instance_id": "a7adbda0-18e1-4e33-8206-ebcbc0be521d",
        "image_name": "-",
        "ip_address": "",
        "specs": {
          "flavor_name": "m1.tiny",
          "flavor_id": "656a7a32-af93-440c-83f2-766cd99a25d5",
          "disk": "0GB",
          "ram": "1GB",
          "vcpus": "1"
        },
        "key_pair": "DAR-KP1",
        "status": "ERROR",
        "availability_zone": "nova",
        "task": "None",
        "power_state": "No State",
        "age": "1 month",
        "locked": "Locked"
      },
      {
        "instance_name": "DAR-VM4",
        "instance_id": "059ff221-8fc4-4958-beb8-b3415f9fd4b6",
        "image_name": "bm-win2k19",
        "ip_address": "172.16.32.26",
        "specs": {
          "flavor_name": "test-flavor",
          "flavor_id": "89c9626a-c602-43c4-a689-9909c94b4198",
          "disk": "20GB",
          "ram": "2GB",
          "vcpus": "2"
        },
        "key_pair": "-",
        "status": "SHUTOFF",
        "availability_zone": "zone1",
        "task": "None",
        "power_state": "Shutdown",
        "age": "1 month, 2 weeks",
        "locked": "Unlocked"
      },
      {
        "instance_name": "DAR-VM3",
        "instance_id": "ed2c7329-7a52-4276-853b-9e0cb79d295a",
        "image_name": "bm-win2k19",
        "ip_address": "172.16.32.29",
        "specs": {
          "flavor_name": "test-flavor",
          "flavor_id": "89c9626a-c602-43c4-a689-9909c94b4198",
          "disk": "20GB",
          "ram": "2GB",
          "vcpus": "2"
        },
        "key_pair": "-",
        "status": "SHUTOFF",
        "availability_zone": "zone1",
        "task": "None",
        "power_state": "Shutdown",
        "age": "1 month, 2 weeks",
        "locked": "Unlocked"
      },
      {
        "instance_name": "DAR-VM2",
        "instance_id": "fef8eb9a-27c8-410e-bc85-1de2a17fee26",
        "image_name": "jammy-root-pwd",
        "ip_address": "10.10.10.4",
        "specs": {
          "flavor_name": "test-flavor",
          "flavor_id": "89c9626a-c602-43c4-a689-9909c94b4198",
          "disk": "20GB",
          "ram": "2GB",
          "vcpus": "2"
        },
        "key_pair": "-",
        "status": "ACTIVE",
        "availability_zone": "zone1",
        "task": "None",
        "power_state": "Running",
        "age": "1 month, 3 weeks",
        "locked": "Unlocked"
      },
      {
        "instance_name": "DAR-VM1",
        "instance_id": "2a4b0291-f0dc-41e4-8d3b-4887b4217ae9",
        "image_name": "TCSECP Ubuntu 18.04 LTS",
        "ip_address": "10.10.10.3",
        "specs": {
          "flavor_name": "Ubuntu",
          "flavor_id": "d3bf9842-006a-40cf-bc54-a29a67a55ce6",
          "disk": "10GB",
          "ram": "1GB",
          "vcpus": "1"
        },
        "key_pair": "-",
        "status": "ACTIVE",
        "availability_zone": "zone1",
        "task": "None",
        "power_state": "Running",
        "age": "2 months, 4 weeks",
        "locked": "Unlocked"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 25,
      "total": 6,
      "has_prev": false,
      "has_next": false,
      "sort": "created:desc",
      "filters": {
        "instance_id": null,
        "instance_name": null,
        "image_id": null,
        "image_name": null,
        "ipv4": null,
        "flavor_id": null,
        "flavor_name": "Ubuntu",
        "keypair": null,
        "status": null,
        "az": null,
        "vcpus": null
      },
      "page_sizes": [
        25,
        50,
        100,
        "All"
      ],
      "cache": {
        "last_updated": "2025-12-02T07:48:42.922451+00:00"
      },
      "summary": {
        "total_instances": 6,
        "active": 2,
        "shutoff": 2,
        "error": 2,
        "other": 0
      }
    },
    "status": {
      "code": 200,
      "message": "Instances Fetched Successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /nova/servers/{id}:
 *   get:
 *     summary: Get instance details
 *     tags: [Nova]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Instance details
 */
router.get('/nova/servers/:server_id', (req, res) => {
	const { server_id } = req.params;
	res.json({
		"data": [
			{
				"name": "DAR-VM1",
				"id": server_id,
				"description": "",
				"project_id": "3c748645f70b4746b20857f8eb446a00",
				"status": "Active",
				"locked": false,
				"availability_zone": "zone1",
				"created": "Mar. 5, 2026, 11:29 a.m.",
				"age": "17 hours, 53 minutes",
				"task": "None",
				"power_state": "Running",
				"specs": {
					"flavor_name": "Ubuntu",
					"flavor_id": "d3bf9842-006a-40cf-bc54-a29a67a55ce6",
					"disk": "10GB",
					"ram": "1GB",
					"vcpus": "1"
				},
				"ip": [
					{
						"network_name": "DAR-TestNetwork",
						"ipv4": "44.44.44.3, 192.168.101.99",
						"ipv6": ""
					}
				],
				"security_groups": [
					{
						"name": "default",
						"rules": [
							"ALLOW IPv4 any from security-group:93dd0fb8-6436-4507-8b92-d82c60fb944c",
							"ALLOW IPv6 any from security-group:93dd0fb8-6436-4507-8b92-d82c60fb944c",
							"ALLOW IPv4 any to 0.0.0.0/0",
							"ALLOW IPv6 any to ::/0"
						]
					}
				],
				"metadata": {
					"key_name": "None",
					"image_name": "ubuntu22.04-dev-root",
					"image_id": "cfa37f1e-887a-4be1-941b-b95c5a7d891b"
				},
				"volumes": {
					"volumes": [
						"01e6cea6-c02e-4a55-9528-feb53aa4afaa on /dev/vda"
					],
					"attachments": [
						{
							"volume_id": "01e6cea6-c02e-4a55-9528-feb53aa4afaa",
							"volume_name": "01e6cea6-c02e-4a55-9528-feb53aa4afaa",
							"device": "/dev/vda"
						}
					]
				}
			}
		],
		"status": {
			"code": 200,
			"message": "Instance Detail Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/servers/{id}/interfaces:
 *   get:
 *     summary: Get instance interfaces
 *     tags: [Nova]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Instance interfaces
 */
router.get('/nova/servers/:server_id/interfaces', (req, res) => {
	const { server_id } = req.params;
	res.json({
		"data": [
			{
				"port_id": "abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
				"name": "abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
				"network": "DAR-TestNetwork",
				"fixed_ips": "10.10.10.3",
				"mac_address": "02:ab:ed:6e:6d:5b",
				"status": "ACTIVE",
				"admin_state": "UP"
			}
		],
		"status": {
			"code": 200,
			"message": "Instance Interface Detail Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/servers/{id}/console-log:
 *   get:
 *     summary: Get instance console log
 *     tags: [Nova]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: length
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Instance console log
 */
router.get('/nova/servers/:server_id/console-log', (req, res) => {
	const { server_id } = req.params;
	const length = req.query.length ? parseInt(req.query.length, 10) : 35;
	res.json({
		"data": [
			{
				"instance_id": server_id,
				"length": length,
				"output": {
					"output": "[[0;32m  OK  [0m] Started Terminate Plymouth Boot Screen.\n[[0;32m  OK  [0m] Started LSB: automatic crash report generation.\n[[0;32m  OK  [0m] Started Login Service.\n[[0;32m  OK  [0m] Started Unattended Upgrades Shutdown.\n         Starting Authorization Manager...\n[[0;32m  OK  [0m] Started Authorization Manager.\n[[0;32m  OK  [0m] Started Accounts Service.\n[[0;32m  OK  [0m] Started Hostname Service.\n[[0;32m  OK  [0m] Started LSB: Record successful boot for GRUB.\n[[0;32m  OK  [0m] Started Dispatcher daemon for systemd-networkd.\n[[0;32m  OK  [0m] Started LXD - container startup/shutdown.\n[[0;32m  OK  [0m] Started Pollinate to seed the pseudo random number generator.\n         Starting OpenBSD Secure Shell server...\n[[0;32m  OK  [0m] Started Snap Daemon.\n         Starting Wait until snapd is fully seeded...\n         Starting Time & Date Service...\n[[0;32m  OK  [0m] Started OpenBSD Secure Shell server.\n[[0;32m  OK  [0m] Started Time & Date Service.\n[[0;32m  OK  [0m] Started Wait until snapd is fully seeded.\n         Starting Apply the settings specified in cloud-config...\n[   10.025687] cloud-init[1015]: Cloud-init v. 23.1.2-0ubuntu0~18.04.1 running 'modules:config' at Mon, 29 Sep 2025 09:58:47 +0000. Up 9.94 seconds.\n[[0;32m  OK  [0m] Started Apply the settings specified in cloud-config.\n[[0;32m  OK  [0m] Reached target Multi-User System.\n[[0;32m  OK  [0m] Reached target Graphical Interface.\n         Starting Update UTMP about System Runlevel Changes...\n         Starting Execute cloud user/final scripts...\n[[0;32m  OK  [0m] Started Update UTMP about System Runlevel Changes.\n[   10.414699] cloud-init[1047]: Cloud-init v. 23.1.2-0ubuntu0~18.04.1 running 'modules:final' at Mon, 29 Sep 2025 09:58:48 +0000. Up 10.29 seconds.\n[   10.415980] cloud-init[1047]: Cloud-init v. 23.1.2-0ubuntu0~18.04.1 finished at Mon, 29 Sep 2025 09:58:48 +0000. Datasource DataSourceOpenStackLocal [net,ver=2].  Up 10.40 seconds\n[[0;32m  OK  [0m] Started Execute cloud user/final scripts.\n[[0;32m  OK  [0m] Reached target Cloud-init target.\n\nUbuntu 18.04.6 LTS dar-vm1 ttyS0\n\ndar-vm1 login: "
				}
			}
		],
		"status": {
			"code": 200,
			"message": "Instance Console Log Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @openapi
 * /usage/summary:
 *   get:
 *     tags: [Compute]
 *     summary: Nova Usage Summary
 *     parameters:
 *       - name: from
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *           description: YYYY-MM-DD
 *       - name: to
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *           description: YYYY-MM-DD
 *       - name: sort_by
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [instance_name, vcpus, disk_gb, ram_gb, age]
 *           default: instance_name
 *         description: Sort By
 *       - name: sort_dir
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *         description: Sort Dir
 *     responses:
 *       200:
 *         description: Nova usage summary fetched successfully
 *         content:
 *           application/json:
 *             example:
 *               period_from: "2026-01-24"
 *               period_to: "2026-01-25"
 *               summary_rows:
 *                 - title: "Active Instances"
 *                   value: "79"
 *                 - title: "Active RAM"
 *                   value: "2.3TB"
 *                 - title: "This Period's VCPU-Hours"
 *                   value: "34559.80"
 *               items:
 *                 - instance_name: "aswini-test"
 *                   vcpus: "4"
 *                   ram_gb: "8GB"
 *                   disk_gb: "0"
 *                   age: "1 month, 1 week"
 *               status:
 *                 code: "200"
 *                 message: "Nova usage summary fetched successfully"
 *               error: ""
 */
router.get('/usage/summary', async (req, res) => {
	res.json({
		period_from: '2026-01-24',
		period_to: '2026-01-25',
		summary_rows: [
			{ title: 'Active Instances', value: '79' },
			{ title: 'Active RAM', value: '2.3TB' },
			{ title: "This Period's VCPU-Hours", value: '34559.80' },
			{ title: "This Period's GB-Hours", value: '149759.13' },
			{ title: "This Period's RAM-Hours", value: '116194655.57' }
		],
		items: [
			{ instance_name: 'aswini-test', vcpus: '4', ram_gb: '8GB', disk_gb: '0', age: '1 month, 1 week' },
			{ instance_name: 'clearml-jump2', vcpus: '4', ram_gb: '8GB', disk_gb: '0', age: '7 months, 2 weeks' }
		],
		status: { code: '200', message: 'Nova usage summary fetched successfully' },
		error: ''
	});
});

/**
 * @openapi
 * /usage/download_csv:
 *   get:
 *     tags: [Compute]
 *     summary: Nova Usage Summary Csv
 *     parameters:
 *       - name: from
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *           description: YYYY-MM-DD
 *       - name: to
 *         in: query
 *         required: true
 *         schema:
 *           type: string
 *           description: YYYY-MM-DD
 *     responses:
 *       200:
 *         description: CSV download
 *         content:
 *           text/csv:
 *             example: |
 *               instance_name,vcpus,ram_gb,disk_gb,age
 *               aswini-test,4,8GB,0,"1 month, 1 week"
 *               clearml-jump2,4,8GB,0,"7 months, 2 weeks"
 */
router.get('/usage/download_csv', (req, res) => {
	const csv = `instance_name,vcpus,ram_gb,disk_gb,age\naswini-test,4,8GB,0,"1 month, 1 week"\nclearml-jump2,4,8GB,0,"7 months, 2 weeks"\n`;
	res.set({ 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="usage-summary.csv"' });
	res.send(csv);
});

/**
 * @swagger
 * /nova/servers/{id}/console:
 *   get:
 *     summary: Get instance console
 *     tags: [Nova]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Instance console
 */
router.get('/nova/servers/:server_id/console', (req, res) => {
	const { server_id } = req.params;
	res.json({
		"data": [
			{
				"instance_id": server_id,
				"type": "novnc",
				"protocol": "vnc",
				"url": "https://iframetester.com"
			}
		],
		"status": {
			"code": 200,
			"message": "Instance Console Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/servers/{id}/action-log:
 *   get:
 *     summary: Get instance action log
 *     tags: [Nova]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Instance action log
 */
router.get('/nova/servers/:server_id/action-log', (req, res) => {
	const { server_id } = req.params;
	res.json({
		"data": [
			{
				"request_id": "req-e70c41ee-f1d2-4b0a-bec0-01b86732075f",
				"action": "detach_volume",
				"start_time": "Oct. 7, 2025, 9:04 a.m.",
				"user_id": "d2affbe1133f4363bf12e928e498d95e",
				"message": "-"
			},
			{
				"request_id": "req-0a8efacd-471a-4521-aab6-1c7c3fbfbb17",
				"action": "createImage",
				"start_time": "Oct. 7, 2025, 9:01 a.m.",
				"user_id": "d2affbe1133f4363bf12e928e498d95e",
				"message": "-"
			},
			{
				"request_id": "req-b254a345-80c8-4fe7-b0c3-4b13301ea7cc",
				"action": "unlock",
				"start_time": "Oct. 3, 2025, 10:08 a.m.",
				"user_id": "5c5d0da8264b4f2ab4cdfeb1a2277ec5",
				"message": "-"
			},
			{
				"request_id": "req-809dcfe3-0687-4ff8-9b84-fa977e501571",
				"action": "lock",
				"start_time": "Sept. 29, 2025, 10:16 a.m.",
				"user_id": "cc28bc1a5ec8429eadb11deb38048f9a",
				"message": "-"
			},
			{
				"request_id": "req-1ec7e187-2b5a-4176-a54a-9ab14fd571c0",
				"action": "unlock",
				"start_time": "Sept. 29, 2025, 10:15 a.m.",
				"user_id": "cc28bc1a5ec8429eadb11deb38048f9a",
				"message": "-"
			},
			{
				"request_id": "req-657ecd20-0fc8-4f08-a4bd-a223a7e14160",
				"action": "reboot",
				"start_time": "Sept. 8, 2025, 3:04 p.m.",
				"user_id": "5c0258a764af4d479ef93557374c2557",
				"message": "-"
			},
			{
				"request_id": "req-4bf76d43-88cb-4a61-9036-193e1724da18",
				"action": "lock",
				"start_time": "Sept. 8, 2025, 3:04 p.m.",
				"user_id": "5c0258a764af4d479ef93557374c2557",
				"message": "-"
			},
			{
				"request_id": "req-84ea7a34-e003-4db1-a233-95425eae8c53",
				"action": "start",
				"start_time": "Sept. 8, 2025, 3:02 p.m.",
				"user_id": "5c0258a764af4d479ef93557374c2557",
				"message": "-"
			},
			{
				"request_id": "req-25b9b707-daa0-413d-83c3-15e9883af069",
				"action": "stop",
				"start_time": "Sept. 8, 2025, 3:00 p.m.",
				"user_id": "5c0258a764af4d479ef93557374c2557",
				"message": "-"
			},
			{
				"request_id": "req-5c81e254-ae83-43ae-b018-359caa7b7eff",
				"action": "reboot",
				"start_time": "Sept. 8, 2025, 2:54 p.m.",
				"user_id": "5c0258a764af4d479ef93557374c2557",
				"message": "-"
			},
			{
				"request_id": "req-b3e68fd6-d4b4-4480-b086-f2a1dadef7f9",
				"action": "attach_volume",
				"start_time": "Sept. 8, 2025, 10:37 a.m.",
				"user_id": "d136f9dc01994bc98a826b731b357340",
				"message": "-"
			},
			{
				"request_id": "req-bed5c622-3301-4ee5-9d9e-8896817989aa",
				"action": "create",
				"start_time": "Sept. 3, 2025, 11:43 a.m.",
				"user_id": "d2affbe1133f4363bf12e928e498d95e",
				"message": "-"
			}
		],
		"status": {
			"code": 200,
			"message": "Instance Action Log Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/availability_zones:
 *   get:
 *     summary: List Availability Zones
 *     tags: [Nova]
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/nova/availability_zones', (req, res) => {
	res.json({
		"data": [
			{
				"name": "nova",
				"available": true
			},
			{
				"name": "zone1",
				"available": true
			},
			{
				"name": "zone2",
				"available": true
			}
		],
		"status": {
			"code": 200,
			"message": "Availability Zone fetched Successfully"
		},
		"error": null
	});
});

// ==================== FLAVORS APIs ====================

/**
 * @swagger
 * /flavors/flavors:
 *   get:
 *     summary: List Flavors
 *     tags: [Compute]
 *     responses:
 *       200:
 *         description: List of flavors
 */
router.get('/flavors/flavors', (req, res) => {
	res.json({
		"data": [
			{
				"name": "kvm-baremetal16",
				"vcpus": "72",
				"ram": "1024GB",
				"disk": "220GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "1741ece4-ec1b-4f2a-ae57-73271a7e1f1c",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1a.small",
				"vcpus": "1",
				"ram": "2GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "1e9c1169-1ce5-493a-8d30-80ceeeff59da",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "kvm-baremetal2",
				"vcpus": "72",
				"ram": "1512GB",
				"disk": "4096GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "2059b759-0826-4c28-a020-e40ff970bc2b",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1.4xlarge",
				"vcpus": "16",
				"ram": "32GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "2975d92f-e06b-4d31-8898-c768cf155868",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1a.medium",
				"vcpus": "2",
				"ram": "4GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "3adee4bb-61ae-4ff8-a4b2-9da455d43519",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1a.6xlarge",
				"vcpus": "24",
				"ram": "48GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "3d04c7a8-c413-4a7d-9b96-b32162ef02bb",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1.large",
				"vcpus": "4",
				"ram": "8GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "4fe3c8a8-1ba0-4159-8111-511096493fa9",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "m1.xlarge",
				"vcpus": "16",
				"ram": "16GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "5be5d841-b539-438a-963f-8763105050ef",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "m1.tiny",
				"vcpus": "1",
				"ram": "1GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "656a7a32-af93-440c-83f2-766cd99a25d5",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "Apstra",
				"vcpus": "8",
				"ram": "64GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "66d97ed4-5514-4ef6-bef8-3be2398858a7",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1a.2xlarge",
				"vcpus": "8",
				"ram": "16GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "6f1a41c5-0275-4802-a341-709c6963acb7",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1a.4xlarge",
				"vcpus": "16",
				"ram": "32GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "71b104a0-79ff-4772-bf52-db960e8bd35a",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "kvm-baremetal22",
				"vcpus": "72",
				"ram": "1512GB",
				"disk": "200GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "80d4afe8-df54-491f-be57-7e3f4d8efab1",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "jujucnt",
				"vcpus": "4",
				"ram": "8GB",
				"disk": "40GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "8328d45f-cbaf-47b9-9f66-bb0e5831054a",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "VPX",
				"vcpus": "2",
				"ram": "4GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "876a95aa-88fe-4c65-aa31-fd21e22a5aac",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "test-flavor",
				"vcpus": "2",
				"ram": "2GB",
				"disk": "20GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "89c9626a-c602-43c4-a689-9909c94b4198",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1.medium",
				"vcpus": "2",
				"ram": "4GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "8d89bd68-7fc4-4ec9-b6b9-dee2a9cb7b86",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "PA-VM100",
				"vcpus": "2",
				"ram": "6GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "92f4fa6f-798c-4c90-b02c-2b63d9604599",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1a.8xlarge",
				"vcpus": "32",
				"ram": "64GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "984f1b73-1525-48ab-a619-144d8a921181",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "test-dev",
				"vcpus": "1",
				"ram": "1GB",
				"disk": "10GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "9f082223-ac5c-4052-bdd2-5e27842aa2de",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "test-flavor01",
				"vcpus": "1",
				"ram": "2GB",
				"disk": "2GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "a52e2848-c215-48b1-9399-5b7322f80ae4",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1a.large",
				"vcpus": "4",
				"ram": "8GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "a83b2b23-0a05-41e9-8d7f-91777d692249",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1.xlarge",
				"vcpus": "8",
				"ram": "32GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "aa70c58c-3394-43d5-a05e-39a02aa27e4a",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1a.3xlarge",
				"vcpus": "12",
				"ram": "24GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "b0062ac2-6e78-48d1-beb6-24f9723deaf3",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "m1.small",
				"vcpus": "2",
				"ram": "2GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "b592901f-0045-43bf-9991-114a9456ed9b",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1.metal.gpu",
				"vcpus": "64",
				"ram": "512GB",
				"disk": "480GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "b60b2fd0-0013-4c0d-b902-49e33b68786b",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1.small",
				"vcpus": "1",
				"ram": "2GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "c0d5995e-fa9a-481c-9b92-1cf4db3bb4c5",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1.2xlarge",
				"vcpus": "8",
				"ram": "16GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "c27e6d9a-8c77-4f15-89cc-02d9da6a7748",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "db.vol",
				"vcpus": "2",
				"ram": "4GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "c93273a3-cdf3-45f4-8b2c-f567033bae2b",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "Ubuntu",
				"vcpus": "1",
				"ram": "1GB",
				"disk": "10GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "d3bf9842-006a-40cf-bc54-a29a67a55ce6",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1.6xlarge",
				"vcpus": "24",
				"ram": "48GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "d49814ac-17ba-4d40-af4e-18891c7cba05",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "g1t1.large.sev",
				"vcpus": "4",
				"ram": "8GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "d7734f90-e66e-4a00-9159-f8b89b9759ca",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "network-4C20R0D",
				"vcpus": "4",
				"ram": "15GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "eb58a263-54e1-42bc-91bd-099388bdded7",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1.3xlarge",
				"vcpus": "12",
				"ram": "24GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "ee5262ba-9282-4354-bbb2-57b293b36770",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "juju.m1small",
				"vcpus": "8",
				"ram": "16GB",
				"disk": "100GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "eed47971-30f5-4094-afaa-bd8bad553c80",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "g1t1a.12xlarge",
				"vcpus": "48",
				"ram": "96GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "f537c653-f34d-4a33-a900-6107cc8bff76",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "m1.large",
				"vcpus": "8",
				"ram": "8GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "f62df07b-b7d9-4eb4-ba31-9d8b2fdd607a",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "m1.medium1",
				"vcpus": "4",
				"ram": "8GB",
				"disk": "0GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "f77113ff-14bd-4006-87bd-70dc454bcd9b",
				"public": "No",
				"metadata": "No"
			},
			{
				"name": "kvm-baremetal3",
				"vcpus": "48",
				"ram": "512GB",
				"disk": "2000GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "ff2e798b-1843-4f79-a11e-b61955f886f2",
				"public": "No",
				"metadata": "Yes"
			},
			{
				"name": "trove-small",
				"vcpus": "2",
				"ram": "2GB",
				"disk": "10GB",
				"ephemeral": "0GB",
				"swap": "0MB",
				"rxtx_factor": "1.0",
				"id": "t1",
				"public": "No",
				"metadata": "No"
			}
		],
		"meta": {
			"total": 40,
			"cache": {
				"last_updated": "2025-12-22T11:38:40.124968+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Flavors Fetched Successfully"
		},
		"error": null
	});
});

// ==================== KEYPAIRS APIs ====================

/**
 * @swagger
 * /keypairs/keypairs:
 *   get:
 *     summary: Get all keypairs
 *     tags: [Compute]
 *     responses:
 *       200:
 *         description: List of keypairs
 */
router.get('/keypairs/keypairs', (req, res) => {
	res.json({
		"data": [
			{
				"name": "dev-key",
				"type": "ssh",
				"fingerprint": "62:9c:16:65:3e:f2:c5:7a:0f:18:c4:b9:69:be:f9:af",
				"public_key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQDXxsTuOliuhUwtF+4AxRChQQ6zDR/U3uMZAKdtZQwdmvSivwSSG7lMuRZ8KzxsL3R7D13urm8su2OyU/1eTLZuLCdbhCLDA5J7bVBBW5TyqdEu6RKzsZw6fRazukGJ6Bi7Alv/Lew6zF6K018xRLONt0fug97z98DBr7tVx6kdT4gIW7F9U66f5BjRZS1uuaVZOIgiOkAF1IJcZn1cj4Nkg4Tb7CCwG64Dfd150TI0j2f56WqHRxedEPfU7kuxriYc8v+DMiTfbkNhEYZFqfbX1Lm78JDXaqv/w9qPr7//UmCG6gawN0FPdraGkSvrwNxhb7ldj0TQOdEHjL2QvAdd Generated-by-Nova"
			},
			{
				"name": "mock-key",
				"type": "ssh",
				"fingerprint": "ea:56:8a:51:45:ad:22:81:25:fa:54:c7:da:ee:07:d4",
				"public_key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQCjOwQTvkDNVFge5dN2Xd6vdsmllxiZMfOtsL/obPeE73x7Ng+7vRwsnGUeb/XIMMFLYCiR6Ule8EPvxjbLD/ZRNbnNBCFv8ibr1j9DdtzeWssDb/0YR5Zqngwk5TGAzDwuQR+tqUg7HqM7S62iPXyYzWIpSpv3NHEpjcsPnQz7SG5kIZJc1k7s/HtZZpTTaP5/9hwjF4zRKaEUSE7/Y7uncldxbB+VlVfU2ZswqAXZDyVxmJPV3HJescEGu6C9HpoTuvFL4NC/N8uUo0v3NDBlFgvwuHBFcCWK90GK/+B+GXDSiQhhXVaN6ZmpqkGkz/GL67WPPzO9w7ycpSnn/359 Generated-by-Nova"
			},
			{
				"name": "prod-key",
				"type": "x509",
				"fingerprint": "b9:48:8c:76:42:7b:96:ac:a8:99:0d:4b:67:c4:b0:c9:4f:d4:08:75",
				"public_key": "-----BEGIN CERTIFICATE-----\nMIIDQjCCAiqgAwIBAgIUcSYGm+/N9wkCFdLov1cfgQ35eRAwDQYJKoZIhvcNAQEL\nBQAwKzEpMCcGA1UEAwwgNWM1ZDBkYTgyNjRiNGYyYWI0Y2RmZWIxYTIyNzdlYzUw\nHhcNMjUxMDIyMDgyNjMwWhcNMzUxMDIwMDgyNjMwWjArMSkwJwYDVQQDDCA1YzVk\nMGRhODI2NGI0ZjJhYjRjZGZlYjFhMjI3N2VjNTCCASIwDQYJKoZIhvcNAQEBBQAD\nggEPADCCAQoCggEBALzPY06wzp/zchB2qIvjJP0beN+cwMjnutLr2iryihSKsCfi\n2j9IfxmSMBocxQUVwu3JGsxhw5EKp2tQ1k2b1+m2VA2XOmuzki8jj7wAI++bkqK4\nqcPOfuH1T6eYGccK8xiGus3moiS6ymXslXVOUjoDy31l4V+uoF6+W8LML5PjdnM/\n1VUnbEECzXmpG6e+mLjozxRHKrm/UoERNcAl8dYuEokk3ieH/LIK0vrEuL3tX+/Q\n/wQjMzGTx0rceOOVNosD4rL1qFHV5LrNesNVhOz7+HimWpUTQSi1btcmviI4qtRF\nWDm9YIs7vPG4Il6FLsDTWss2rK2+f0rOXDPvl10CAwEAAaNeMFwwEwYDVR0lBAww\nCgYIKwYBBQUHAwIwRQYDVR0RBD4wPKA6BgorBgEEAYI3FAIDoCwMKjVjNWQwZGE4\nMjY0YjRmMmFiNGNkZmViMWEyMjc3ZWM1QGxvY2FsaG9zdDANBgkqhkiG9w0BAQsF\nAAOCAQEAGEkxY/S/Q1h8JC4YRWygCbFulTPLP/cd0YSd4OJpOS1OlJRJ45L9010v\nLfvelAi2KKLsVYEfxjTqhtG4NWUgYCmzfrRKBqncNmDKa2jn+D8pXgzJgqhLRubo\n5WuoyXwBenWoKImI1aKvNSx62xnsw6shrgN2L9lCSjlIlV6fzqXdzzM7v6sW2tgb\nZdzHrtdkLVP4GNV1IbumotKu84uYNylzTQX7REgvHKajWKeDA1OPGGXeBWbYpETp\nCTU3mv6EctecrvplqYH39E31QXwinByhXT88uLvlfZSeI0eog8PP/GFpLpzGZiA9\nFYJfck8v7n8wJoxIaaOXXfVQR/qQXg==\n-----END CERTIFICATE-----\n"
			},
			{
				"name": "ubuntu-key",
				"type": "ssh",
				"fingerprint": "29:55:ce:7a:36:31:73:0b:b2:c0:4d:69:23:90:a9:1c",
				"public_key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQDECg0pn5a+eC/Y9AJggOm8VmAzaI/FwZBtatrGW7lJFoOjnSSVXCRxUOC9U3cGHKu720lTteVPsEhzT+0aUn5u95YUdwATeIQzPA5SvaXw6BFou1NY6h8ovWS1UhIfFQYSMr2qJXskJspuyPfjD5b8QjVAyGSwN3B/+WER92K/cXaDE9kOTjVEajARuRJYNdsjEWJont+PCVhBnGT0Pcwey2XkJyOp+RYSviRKJPkYVEm/nrfzvgQtP8PAUr2FbfwBHbccjoUIaqdAfNCFw1+V5ha2s+Uv4TH2zFAJTAJ+nCLUSHyj/rO77HYYmFUd9Op9mCPJWBTJkOK9Dp0wuGdV Generated-by-Nova"
			}
		],
		"meta": {
			"total": 4,
			"cache": {
				"last_updated": "2025-10-11T03:10:21.220000+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Keypairs Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /keypairs/{keypair_name}:
 *   get:
 *     summary: Get keypair details
 *     tags: [Compute]
 *     parameters:
 *       - in: path
 *         name: keypair_name
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Keypair details
 */
router.get('/keypairs/:keypair_name', (req, res) => {
	const { keypair_name } = req.params;
	res.json({
		"data": [
			{
				"id": "124",
				"name": keypair_name,
				"fingerprint": "8d:dd:37:5b:40:b5:35:02:37:f5:2b:c3:b8:75:17:43",
				"created": "Oct 22, 2025 08:25:43 AM",
				"user_id": "5c5d0da8264b4f2ab4cdfeb1a2277ec5",
				"public_key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQCcuoKTtTB4Ftqm/NznO7/NicDxeNZfCQXeZKza4NqiAOZDc14/dyps1wZhVRyW+3Xl5jIMeGYTNFnUY3PuZQfl/2le282r0UtI777+GpiHvnJ1+ryQgkBPbckaDQG9Abw/3xF834mlNhakbKILnBaaddpR4Cbc9+wGuMPUlctNHISGmXvfM+B9iFQGzM0p/Hz1GItCFzBYPysIOevhzPxiADToeC82b+TshluoHM5b9xBdRLJ41jFqHJub2CqS67/A3/MWJ3MUd7IJ8WIyIc7G3cGhSpIb9VHaL64qViO6zjQ+XJ6oJ6uWXsCCgzaaSY3IqUqreREU/ZpKFpzeE3CH Generated-by-Nova"
			}
		],
		"status": {
			"code": 200,
			"message": "Keypair Detail Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /keypairs/create_keypair:
 *   post:
 *     summary: Create a keypair
 *     tags: [Compute]
 *     responses:
 *       200:
 *         description: Keypair created successfully
 */
router.post('/keypairs/create_keypair', (req, res) => {
	res.json({
		"data": [
			{
				"name": "api-key",
				"type": "ssh",
				"fingerprint": "62:9c:16:65:3e:f2:c5:7a:0f:18:c4:b9:69:be:f9:af",
				"user_id": "5c5d0da8264b4f2ab4cdfeb1a2277ec5",
				"created_at": null,
				"id": "api-key",
				"public_key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQDXxsTuOliuhUwtF+4AxRChQQ6zDR/U3uMZAKdtZQwdmvSivwSSG7lMuRZ8KzxsL3R7D13urm8su2OyU/1eTLZuLCdbhCLDA5J7bVBBW5TyqdEu6RKzsZw6fRazukGJ6Bi7Alv/Lew6zF6K018xRLONt0fug97z98DBr7tVx6kdT4gIW7F9U66f5BjRZS1uuaVZOIgiOkAF1IJcZn1cj4Nkg4Tb7CCwG64Dfd150TI0j2f56WqHRxedEPfU7kuxriYc8v+DMiTfbkNhEYZFqfbX1Lm78JDXaqv/w9qPr7//UmCG6gawN0FPdraGkSvrwNxhb7ldj0TQOdEHjL2QvAdd Generated-by-Neeraj",
				"private_key": null
			}
		],
		"status": {
			"code": 200,
			"message": "Keypair Created Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /keypairs/{name}:
 *   delete:
 *     summary: Delete a keypair
 *     tags: [Compute]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Keypair deleted successfully
 */
router.delete('/keypairs/:name', (req, res) => {
	const { name } = req.params;
	res.json({
		"data": [
			{
				"name": name,
				"status": "deleted",
				"detail": null
			}
		],
		"status": {
			"code": 200,
			"message": "Keypair deleted successfully"
		},
		"error": null
	});
});

// ==================== SERVER GROUPS APIs ====================

/**
 * @swagger
 * /server_group/server_groups:
 *   get:
 *     summary: Get all server groups
 *     tags: [Compute]
 *     responses:
 *       200:
 *         description: List of server groups
 */
router.get('/server_group/server_groups', (req, res) => {
	res.json({
		"data": [
			{
				"name": "dev-server-group",
				"id": "65799d97-ba61-4d9e-a38b-4c4dafac0d10",
				"policy": "affinity",
				"user_id": "cc28bc1a5ec8429eadb11deb38048f9a",
				"project_id": "3c748645f70b4746b20857f8eb446a00"
			}
		],
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-10-22T08:33:30.963315+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Server Groups Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /server_group/policy:
 *   get:
 *     summary: Get server group policies
 *     tags: [Compute]
 *     responses:
 *       200:
 *         description: List of policies
 */
router.get('/server_group/policy', (req, res) => {
	res.json({
		"data": [
			{
				"name": "affinity"
			},
			{
				"name": "anti-affinity"
			},
			{
				"name": "soft-affinity"
			},
			{
				"name": "soft-anti-affinity"
			}
		],
		"status": {
			"code": 200,
			"message": "Server Group Policies Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /server_group/{group_id}:
 *   get:
 *     summary: Server Group Detail
 *     tags: [Compute]
 *     parameters:
 *       - in: path
 *         name: group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Server group detail with instance members
 */
router.get('/server_group/:group_id', (req, res) => {
	res.json({
		"data": [
			{
				"name": "test-group-affinity",
				"id": "9843138f-9cc5-4de4-af59-c767f6a762a9",
				"policy": "affinity",
				"members": [
					{
						"instance_id": "cbc2f920-906a-42f0-ba0f-0bf98ac929d2",
						"instance_name": "demo-instance-01"
					},
					{
						"instance_id": "e54f2391-87b9-4b28-a1e3-f61ccbb2a26f",
						"instance_name": "demo-instance-02"
					}
				]
			}
		],
		"status": {
			"code": 200,
			"message": "Server Group Detail Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /server_group/create_servergroup:
 *   post:
 *     summary: Create a server group
 *     tags: [Compute]
 *     responses:
 *       200:
 *         description: Server group created successfully
 */
router.post('/server_group/create_servergroup', (req, res) => {
	res.json({
		"data": [
			{
				"id": "e80d2bdd-db48-4095-bdf0-fa9e165e98fb",
				"name": "test-group",
				"policy": "affinity"
			}
		],
		"status": {
			"code": 200,
			"message": "Server Group Created Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /server-groups/{server_group_id}:
 *   delete:
 *     summary: Delete a server group
 *     tags: [Compute]
 *     parameters:
 *       - in: path
 *         name: server_group_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Server group deleted successfully
 */
router.delete('/server-groups/:server_group_id', (req, res) => {
	const { server_group_id } = req.params;
	res.json({
		"data": [
			{
				"id": server_group_id,
				"status": "deleted",
				"detail": null
			}
		],
		"status": {
			"code": 200,
			"message": "Server group deleted successfully"
		},
		"error": null
	});
});

// ==================== ADDITIONAL NOVA APIs ====================

/**
 * @swagger
 * /nova/servers/{server_id}:
 *   delete:
 *     summary: Delete Server
 *     tags: [Nova]
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Server deleted successfully
 */
router.delete('/nova/servers/:server_id', (req, res) => {
	const { server_id } = req.params;
	res.json({
		"data": [
			{
				"server_id": server_id,
				"status": "deleted",
				"detail": null
			}
		],
		"status": {
			"code": 200,
			"message": "Server deleted successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/choices:
 *   get:
 *     summary: List Nova Choices
 *     tags: [Nova]
 *     responses:
 *       200:
 *         description: List of nova choices for forms
 */
router.get('/nova/choices', (req, res) => {
	res.json({
		"data": {
			"availability_zones": [
				{"value": "nova", "label": "nova"},
				{"value": "zone1", "label": "zone1"},
				{"value": "zone2", "label": "zone2"}
			],
			"key_pairs": [
				{"value": "dev-key", "label": "dev-key"},
				{"value": "mock-key", "label": "mock-key"},
				{"value": "prod-key", "label": "prod-key"}
			],
			"security_groups": [
				{"value": "default", "label": "default"},
				{"value": "web-servers", "label": "web-servers"}
			]
		},
		"status": {
			"code": 200,
			"message": "Nova Choices Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/compute_summary:
 *   get:
 *     summary: Compute Summary
 *     tags: [Nova]
 *     responses:
 *       200:
 *         description: Compute resource summary
 */
router.get('/nova/compute_summary', (req, res) => {
	res.json({
		"data": [
			{
				"label": "Instances",
				"used": "79",
				"total": "80",
				"remaining": "1",
				"percent_used": "99%"
			},
			{
				"label": "VCPUs",
				"used": "676",
				"total": "800",
				"remaining": "124",
				"percent_used": "84%"
			},
			{
				"label": "RAM",
				"used": "2.2 TB",
				"total": "3.3 TB",
				"remaining": "1.1 TB",
				"percent_used": "67%"
			}
		],
		"status": {
			"code": 200,
			"message": "Compute Limits Summary Fetched Successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/servers/{server_id}/actions/menu:
 *   get:
 *     summary: Server Actions Menu
 *     tags: [Nova]
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of available server actions
 */
router.get('/nova/servers/:server_id/actions/menu', (req, res) => {
	const { server_id } = req.params;
	res.json({
		"data": [
			{
				"id": "create_snapshot",
				"label": "Create Snapshot"
			},
			{
				"id": "associate_floating_ip",
				"label": "Associate Floating IP"
			},
			{
				"id": "disassociate_floating_ip",
				"label": "Disassociate Floating IP"
			},
			{
				"id": "attach_interface",
				"label": "Attach Interface"
			},
			{
				"id": "detach_interface",
				"label": "Detach Interface"
			},
			{
				"id": "edit_instance",
				"label": "Edit Instance"
			},
			{
				"id": "attach_volume",
				"label": "Attach Volume"
			},
			{
				"id": "detach_volume",
				"label": "Detach Volume"
			},
			{
				"id": "update_metadata",
				"label": "Update Metadata"
			},
			{
				"id": "edit_security_groups",
				"label": "Edit Security Groups"
			},
			{
				"id": "edit_port_security_groups",
				"label": "Edit Port Security Groups"
			},
			{
				"id": "remove_security_groups",
				"label": "Remove Security Groups"
			},
			{
				"id": "console",
				"label": "Console"
			},
			{
				"id": "view_log",
				"label": "View Log"
			},
			{
				"id": "rescue_instance",
				"label": "Rescue Instance"
			},
			{
				"id": "pause_instance",
				"label": "Pause Instance"
			},
			{
				"id": "suspend_instance",
				"label": "Suspend Instance"
			},
			{
				"id": "shelve_instance",
				"label": "Shelve Instance"
			},
			{
				"id": "resize_instance",
				"label": "Resize Instance"
			},
			{
				"id": "lock_instance",
				"label": "Lock Instance"
			},
			{
				"id": "soft_reboot",
				"label": "Soft Reboot Instance"
			},
			{
				"id": "hard_reboot",
				"label": "Hard Reboot Instance"
			},
			{
				"id": "start_instance",
				"label": "Start Instance"
			},
			{
				"id": "stop_instance",
				"label": "Shut Off Instance"
			},
			{
				"id": "rebuild_instance",
				"label": "Rebuild Instance"
			},
			{
				"id": "delete_instance",
				"label": "Delete Instance"
			},
			{
				"id": "unpause_instance",
				"label": "Unpause Instance"
			},
			{
				"id": "resume_instance",
				"label": "Resume Instance"
			},
			{
				"id": "unshelve_instance",
				"label": "Unshelve Instance"
			},
			{
				"id": "unlock_instance",
				"label": "Unlock Instance"
			},
			{
				"id": "unrescue_instance",
				"label": "Unrescue Instance"
			},
			{
				"id": "confirm_resize",
				"label": "Confirm Resize"
			},
			{
				"id": "revert_resize",
				"label": "Revert Resize"
			}
		],
		"status": {
			"code": 200,
			"message": "Instance Action Menu List Fetched Successfully"
		},
		"error": null
	}
	);
});

/**
 * @swagger
 * /nova/create_server:
 *   post:
 *     summary: Create Server
 *     tags: [Nova]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               instance_name:
 *                 type: string
 *                 example: "string"
 *               description:
 *                 type: string
 *                 example: "string"
 *               availability_zone:
 *                 type: string
 *                 example: "string"
 *               count:
 *                 type: integer
 *                 example: 1
 *               boot_source:
 *                 type: string
 *                 example: "image"
 *               image_id:
 *                 type: string
 *                 example: "string"
 *               snapshot_id:
 *                 type: string
 *                 example: "string"
 *               volume_id:
 *                 type: string
 *                 example: "string"
 *               volume_snapshot_id:
 *                 type: string
 *                 example: "string"
 *               create_new_volume:
 *                 type: boolean
 *                 example: false
 *               volume_size_gb:
 *                 type: integer
 *                 example: 1
 *               delete_volume_on_terminate:
 *                 type: boolean
 *                 example: false
 *               volume_type:
 *                 type: string
 *                 example: "string"
 *               flavor_id:
 *                 type: string
 *                 example: "string"
 *               networks:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["string"]
 *               ports:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["string"]
 *               security_groups:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["string"]
 *               keypair:
 *                 type: string
 *                 example: "string"
 *               user_data:
 *                 type: string
 *                 example: "string"
 *               disk_partition:
 *                 type: string
 *                 example: "automatic"
 *               config_drive:
 *                 type: boolean
 *                 example: false
 *               server_group:
 *                 type: string
 *                 example: "string"
 *               scheduler_hints:
 *                 type: object
 *                 example: {}
 *               metadata:
 *                 type: object
 *                 example: {"additionalProp1": "string", "additionalProp2": "string", "additionalProp3": "string"}
 *           example:
 *             instance_name: "string"
 *             description: "string"
 *             availability_zone: "string"
 *             count: 1
 *             boot_source: "image"
 *             image_id: "string"
 *             snapshot_id: "string"
 *             volume_id: "string"
 *             volume_snapshot_id: "string"
 *             create_new_volume: false
 *             volume_size_gb: 1
 *             delete_volume_on_terminate: false
 *             volume_type: "string"
 *             flavor_id: "string"
 *             networks: ["string"]
 *             ports: ["string"]
 *             security_groups: ["string"]
 *             keypair: "string"
 *             user_data: "string"
 *             disk_partition: "automatic"
 *             config_drive: false
 *             server_group: "string"
 *             scheduler_hints: {}
 *             metadata: {"additionalProp1": "string", "additionalProp2": "string", "additionalProp3": "string"}
 *     responses:
 *       200:
 *         description: Server created successfully
 */
router.post('/nova/create_server', (req, res) => {
	const body = req.body || {};
	const count = body.count || 1;
	const baseName = body.instance_name || "server";
	const servers = [];

	for (let i = 1; i <= count; i++) {
		servers.push({
			"id": "new-server-" + Date.now() + "-" + i,
			"name": count > 1 ? `${baseName}-${i}` : baseName,
			"status": "BUILD"
		});
	}

	res.json({
		"data": servers,
		"status": {
			"code": 200,
			"message": `Server(s) Created Successfully (count=${count})`
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/servers/delete:
 *   post:
 *     summary: Delete Multiple Servers
 *     tags: [Nova]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               server_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["string"]
 *           example:
 *             server_ids: ["server-id-1", "server-id-2"]
 *     responses:
 *       200:
 *         description: Servers deleted successfully
 */
router.post('/nova/servers/delete', (req, res) => {
	const server_ids = req.body.server_ids || [];
	res.json({
		"data": {
			"deleted": server_ids,
			"failed": []
		},
		"status": {
			"code": 202,
			"message": "All delete requests sent"
		},
		"error": null
	});
});

/**
 * @swagger
 * /nova/servers/{server_id}/actions:
 *   post:
 *     summary: Server Action Dispatch
 *     description: |
 *       Comprehensive server action endpoint supporting multiple action types:
 *       - **start**: Start/power on the server instance
 *       - **stop**: Stop/power off the server instance (graceful shutdown)
 *       - **reboot**: Restart the server instance (hard/soft reboot)
 *       - **lock**: Lock the server instance to prevent modifications
 *       - **unlock**: Unlock a previously locked server instance
 *       - **create_snapshot**: Create a snapshot/backup of the server
 *       - **associate_floating_ip**: Associate a floating IP to the server
 *       - **disassociate_floating_ip**: Remove floating IP association
 *       - **attach_interface**: Attach a network interface to the server
 *       - **detach_interface**: Detach a network interface from the server
 *       - **edit_instance**: Update server metadata (name, description)
 *       - **resize**: Change server flavor/size
 *       - **migrate**: Move server to different host
 *       - **pause**: Pause server execution
 *       - **unpause**: Resume paused server
 *       - **suspend**: Suspend server to disk
 *       - **resume**: Resume suspended server
 *       - **rebuild**: Rebuild server with new image
 *       - **rescue**: Boot server in rescue mode
 *       - **unrescue**: Exit rescue mode
 *       - **evacuate**: Evacuate server from failed host
 *       - **reset_state**: Reset server state
 *       - **attach_volume**: Attach block storage volume
 *       - **detach_volume**: Detach block storage volume
 *       - **create_image**: Create image from server
 *       - **backup**: Create scheduled backup
 *       - **restore**: Restore from backup
 *       - **shelve**: Shelve server (offload to storage)
 *       - **unshelve**: Unshelve server (restore from storage)
 *     tags: [Nova]
 *     parameters:
 *       - in: path
 *         name: server_id
 *         required: true
 *         schema:
 *           type: string
 *         description: The UUID of the server instance
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [start_server, stop_server, soft_reboot, hard_reboot, lock_instance, unlock_instance, create_snapshot, associate_floating_ip, disassociate_floating_ip, attach_interface, detach_interface, edit_instance, resize_instance, confirm_resize, migrate, pause_instance, unpause, suspend_instance, resume_instance, rebuild_instance, rescue_instance, unrescue, evacuate, reset_state, attach_volume, detach_volume, create_image, backup, restore, shelve_instance, unshelve_instance, update_metadata, edit_security_groups, edit_port_security_groups, console, view_log, delete_instance]
 *                 description: The action to perform on the server
 *             required:
 *               - action
 *           examples:
 *             start_server:
 *               summary: Start Server
 *               value: { "action": "start_server" }
 *             stop_server:
 *               summary: Stop Server
 *               value: { "action": "stop_server" }
 *             soft_reboot:
 *               summary: Soft Reboot Server
 *               value: { "action": "soft_reboot" }
 *             hard_reboot:
 *               summary: Hard Reboot Server
 *               value: { "action": "hard_reboot" }
 *             lock_instance:
 *               summary: Lock Instance
 *               value: { "action": "lock_instance" }
 *             unlock_instance:
 *               summary: Unlock Instance
 *               value: { "action": "unlock_instance" }
 *             create_snapshot:
 *               summary: Create Snapshot
 *               value: { "action": "create_snapshot", "snapshot_name": "backup-001" }
 *             associate_floating_ip:
 *               summary: Associate Floating IP
 *               value: { "action": "associate_floating_ip", "floating_ip_id": "172.10.10.5", "port_id": "port-uuid" }
 *             disassociate_floating_ip:
 *               summary: Disassociate Floating IP
 *               value: { "action": "disassociate_floating_ip", "floating_ip_id": "172.10.10.5" }
 *             attach_interface:
 *               summary: Attach Interface
 *               value: { "action": "attach_interface", "net_id": "864269cb-7aaa-4b3d-9f2c-ce1dc3567609", "fixed_ip": "192.168.1.100" }
 *             detach_interface:
 *               summary: Detach Interface
 *               value: { "action": "detach_interface", "port_id": "port-uuid" }
 *             edit_instance:
 *               summary: Edit Instance
 *               value: { "action": "edit_instance", "name": "updated-server-name", "description": "Updated description" }
 *             attach_volume:
 *               summary: Attach Volume
 *               value: { "action": "attach_volume", "volume_id": "volume-uuid", "device": "/dev/vdb" }
 *             detach_volume:
 *               summary: Detach Volume
 *               value: { "action": "detach_volume", "volume_id": "volume-uuid" }
 *             update_metadata:
 *               summary: Update Instance Metadata
 *               value: { "action": "update_metadata", "metadata": { "key1": "value1", "environment": "production" } }
 *             edit_security_groups:
 *               summary: Edit Security Groups
 *               value: { "action": "edit_security_groups", "port_id": "port-uuid", "security_group_ids": ["sg-uuid1", "sg-uuid2"] }
 *             console:
 *               summary: Get Console URL
 *               value: { "action": "console", "type": "novnc" }
 *             view_log:
 *               summary: View Instance Log
 *               value: { "action": "view_log", "length": 100 }
 *             pause_instance:
 *               summary: Pause Instance
 *               value: { "action": "pause_instance" }
 *             resume_instance:
 *               summary: Resume Instance (from pause or suspend)
 *               value: { "action": "resume_instance" }
 *             suspend_instance:
 *               summary: Suspend Instance
 *               value: { "action": "suspend_instance" }
 *             shelve_instance:
 *               summary: Shelve Instance
 *               value: { "action": "shelve_instance" }
 *             unshelve_instance:
 *               summary: Unshelve Instance
 *               value: { "action": "unshelve_instance" }
 *             resize_instance:
 *               summary: Resize Instance
 *               value: { "action": "resize_instance", "flavor_id": "new-flavor-uuid" }
 *             confirm_resize:
 *               summary: Confirm Resize
 *               value: { "action": "confirm_resize" }
 *             rebuild_instance:
 *               summary: Rebuild Instance
 *               value: { "action": "rebuild_instance", "image_id": "new-image-uuid", "disk_config": "AUTO" }
 *             rescue_instance:
 *               summary: Rescue Instance
 *               value: { "action": "rescue_instance", "image_id": "rescue-image-uuid", "adminPass": "rescue-password" }
 *             delete_instance:
 *               summary: Delete Instance
 *               value: { "action": "delete_instance" }
 *     responses:
 *       200:
 *         description: Action executed successfully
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
 *                       action:
 *                         type: string
 *                       ok:
 *                         type: boolean
 *                       instance_id:
 *                         type: string
 *                       details:
 *                         type: object
 *                 status:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                     message:
 *                       type: string
 *                 error:
 *                   type: object
 *       400:
 *         description: Invalid action or missing parameters
 *       404:
 *         description: Server not found
 *       500:
 *         description: Internal server error
 */
router.post('/nova/servers/:server_id/actions', (req, res) => {
	const { server_id } = req.params;
	const { action } = req.body;

	// Action response templates based on exact CSV data
	const actionResponses = {
		"start_server": {
			"data": [
				{
					"action": "start_server",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance started."
			},
			"error": null
		},
		"stop_server": {
			"data": [
				{
					"action": "stop_server",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance stopped."
			},
			"error": null
		},
		"create_snapshot": {
			"data": [
				{
					"action": "create_snapshot",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Snapshot for Instance created."
			},
			"error": null
		},
		"associate_floating_ip": {
			"data": [
				{
					"action": "associate_floating_ip",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Floating IP associated."
			},
			"error": null
		},
		"disassociate_floating_ip": {
			"data": [
				{
					"action": "disassociate_floating_ip",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Floating IP disassociated."
			},
			"error": null
		},
		"attach_interface": {
			"data": [
				{
					"action": "attach_interface",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Interface attached."
			},
			"error": null
		},
		"detach_interface": {
			"data": [
				{
					"action": "detach_interface",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Interface detached."
			},
			"error": null
		},
		"edit_instance": {
			"data": [
				{
					"action": "edit_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance attributes updated."
			},
			"error": null
		},
		"attach_volume": {
			"data": [
				{
					"action": "attach_volume",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Volume attached."
			},
			"error": null
		},
		"detach_volume": {
			"data": [
				{
					"action": "detach_volume",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Volume detached."
			},
			"error": null
		},
		"update_metadata": {
			"data": [
				{
					"action": "update_metadata",
					"ok": true,
					"instance_id": server_id,
					"final_metadata": req.body.metadata || {}
				}
			],
			"status": {
				"code": 200,
				"message": "Instance Metadata Updated Successfully"
			},
			"error": null
		},
		"edit_security_groups": {
			"data": [
				{
					"action": "edit_security_groups",
					"ok": true,
					"instance_id": server_id,
					"port_id": req.body.port_id,
					"final_security_group_ids": req.body.security_group_ids || []
				}
			],
			"status": {
				"code": 200,
				"message": "Port security groups updated."
			},
			"error": null
		},
		"edit_port_security_groups": {
			"data": [
				{
					"port_id": req.body.port_id || "sample-port-id",
					"name": req.body.port_id || "sample-port-id",
					"network": "sample-network",
					"fixed_ips": "192.168.1.100",
					"mac_address": "02:ab:cd:ef:12:34",
					"status": "ACTIVE",
					"admin_state": "UP"
				}
			],
			"status": {
				"code": 200,
				"message": "Instance Interface Detail Fetched Successfully"
			},
			"error": null
		},
		"console": {
			"data": [
				{
					"instance_id": server_id,
					"type": req.body.type || "novnc",
					"protocol": "vnc",
					"url": `https://nova.tcsecp.com:6080/vnc_auto.html?path=%3Ftoken%3D${Date.now()}`
				}
			],
			"status": {
				"code": 200,
				"message": "Instance Console Fetched Successfully"
			},
			"error": null
		},
		"view_log": {
			"data": [
				{
					"instance_id": server_id,
					"length": req.body.length || "100",
					"output": {
						"output": "Sample console log output for instance..."
					}
				}
			],
			"status": {
				"code": 200,
				"message": "Instance Console Log Fetched Successfully"
			},
			"error": null
		},
		"pause_instance": {
			"data": [
				{
					"action": "pause_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance paused."
			},
			"error": null
		},
		"unpause": {
			"data": [
				{
					"action": "unpause_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance unpaused."
			},
			"error": null
		},
		"suspend_instance": {
			"data": [
				{
					"action": "suspend_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance suspended."
			},
			"error": null
		},
		"resume_instance": {
			"data": [
				{
					"action": "resume_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance resumed."
			},
			"error": null
		},
		"shelve_instance": {
			"data": [
				{
					"action": "shelve_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance shelved."
			},
			"error": null
		},
		"unshelve_instance": {
			"data": [
				{
					"action": "unshelve_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance unshelved."
			},
			"error": null
		},
		"resize_instance": {
			"data": [
				{
					"action": "resize_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Resize started."
			},
			"error": null
		},
		"confirm_resize": {
			"data": [
				{
					"action": "confirm_resize",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Resize completed."
			},
			"error": null
		},
		"lock_instance": {
			"data": [
				{
					"action": "lock_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance locked."
			},
			"error": null
		},
		"unlock_instance": {
			"data": [
				{
					"action": "unlock_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance unlocked."
			},
			"error": null
		},
		"soft_reboot": {
			"data": [
				{
					"action": "soft_reboot",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Soft reboot started."
			},
			"error": null
		},
		"hard_reboot": {
			"data": [
				{
					"action": "hard_reboot",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Hard reboot started."
			},
			"error": null
		},
		"rebuild_instance": {
			"data": [],
			"status": {
				"code": 400,
				"message": "Request failed"
			},
			"error": {
				"type": "HTTPException",
				"details": "This instance is volume-backed. Rebuild with a different image is not supported."
			}
		},
		"rescue_instance": {
			"data": [],
			"status": {
				"code": 400,
				"message": "Request failed"
			},
			"error": {
				"type": "HTTPException",
				"details": `Requested rescue image '${req.body.image_id || 'default-image'}' is not supported`
			}
		},
		"unrescue": {
			"data": [
				{
					"action": "unrescue_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance unrescued."
			},
			"error": null
		},
		"evacuate": {
			"data": [
				{
					"action": "evacuate",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance evacuated."
			},
			"error": null
		},
		"reset_state": {
			"data": [
				{
					"action": "reset_state",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance state reset."
			},
			"error": null
		},
		"create_image": {
			"data": [
				{
					"action": "create_image",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Image created from instance."
			},
			"error": null
		},
		"backup": {
			"data": [
				{
					"action": "backup",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Backup created."
			},
			"error": null
		},
		"restore": {
			"data": [
				{
					"action": "restore",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance restored."
			},
			"error": null
		},
		"migrate": {
			"data": [
				{
					"action": "migrate",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance migrated."
			},
			"error": null
		},
		"delete_instance": {
			"data": [
				{
					"action": "delete_instance",
					"ok": true,
					"instance_id": server_id
				}
			],
			"status": {
				"code": 200,
				"message": "Instance deleted."
			},
			"error": null
		}
	};

	// Check if action is supported
	if (!action || !actionResponses[action]) {
		return res.status(400).json({
			"data": [],
			"status": {
				"code": 400,
				"message": `Unsupported action: ${action}. Supported actions: ${Object.keys(actionResponses).join(', ')}`
			},
			"error": {
				"type": "InvalidAction",
				"details": `Action '${action}' is not supported`
			}
		});
	}

	// Get response template for the action (exact CSV format)
	const response = actionResponses[action];

	// Handle error responses (rebuild, rescue)
	if (response.status.code !== 200) {
		return res.status(response.status.code).json(response);
	}

	// Return exact CSV response format
	res.json(response);
});

// ==================== ADDITIONAL FLAVORS APIs ====================

/**
 * @swagger
 * /flavors/impact:
 *   post:
 *     summary: Flavor Impact (Quota)
 *     tags: [Compute]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               flavor_id:
 *                 type: string
 *                 description: ID of the flavor
 *               count:
 *                 type: integer
 *                 default: 1
 *                 description: Number of instances
 *               volumes_added:
 *                 type: integer
 *                 default: 0
 *                 description: Number of additional volumes
 *               volume_gib_added:
 *                 type: integer
 *                 default: 0
 *                 description: Additional volume storage in GiB
 *             required:
 *               - flavor_id
 *           example:
 *             flavor_id: "1e9c1169-1ce5-493a-8d30-80ceeeff59da"
 *             count: 1
 *             volumes_added: 1
 *             volume_gib_added: 20
 *     responses:
 *       200:
 *         description: Flavor impact on quota usage calculated from request body
 */
router.post('/flavors/impact', (req, res) => {
	const { flavor_id, count, volumes_added, volume_gib_added } = req.body;
	res.json({
		"data": [
			{
				"title": "Total Instances",
				"max": "80",
				"percent": "100%",
				"current": "79",
				"added": count?.toString() || "1",
				"remaining": "0"
			},
			{
				"title": "Total VCPUs",
				"max": "800",
				"percent": "85%",
				"current": "676",
				"added": "1",
				"remaining": "123"
			},
			{
				"title": "Total RAM",
				"max": "3500000",
				"percent": "67%",
				"current": "2357248",
				"added": "2048",
				"remaining": "1140704"
			},
			{
				"title": "Total Volumes",
				"max": "300",
				"percent": "32%",
				"current": "96",
				"added": volumes_added?.toString() || "1",
				"remaining": "203"
			},
			{
				"title": "Total Volume Storage",
				"max": "10000",
				"percent": "88%",
				"current": "8794",
				"added": volume_gib_added?.toString() || "20",
				"remaining": "1186"
			}
		],
		"status": {
			"code": 200,
			"message": "Flavor Impact Calculated Successfully"
		},
		"error": null
	});
});

// ==================== ADDITIONAL KEYPAIRS APIs ====================

/**
 * @swagger
 * /keypairs/bulk-delete:
 *   post:
 *     summary: Multiple Delete Keypair
 *     tags: [Compute]
 *     responses:
 *       200:
 *         description: Keypairs deleted successfully
 */
router.post('/keypairs/bulk-delete', (req, res) => {
	const keypair_names = req.body.names || req.body.keypair_names || [];
	res.json({
		"data": keypair_names.map(name => ({
			"name": name,
			"status": "deleted",
			"detail": null
		})),
		"status": {
			"code": 200,
			"message": "All keypairs deleted successfully"
		},
		"error": null
	});
});

// ==================== ADDITIONAL SERVER GROUPS APIs ====================

/**
 * @swagger
 * /server-groups/bulk-delete:
 *   post:
 *     summary: Delete Multiple Server Group
 *     tags: [Compute]
 *     responses:
 *       200:
 *         description: Server groups deleted successfully
 */
router.post('/server-groups/bulk-delete', (req, res) => {
	const server_group_ids = req.body.ids || req.body.server_group_ids || [];
	res.json({
		"data": server_group_ids.map(id => ({
			"id": id,
			"status": "deleted",
			"detail": null
		})),
		"status": {
			"code": 200,
			"message": "All server groups deleted successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /glance/images/os_type:
 *   get:
 *     summary: List Images with OS Type
 *     tags: [Nova]
 *     responses:
 *       200:
 *         description: List of images with OS type information
 */
router.get('/glance/images/os_type', (req, res) => {
  res.json({
    "data": [
      {
        "id": "e4b5f7e5-3e6b-4131-a5ff-9c18d50e8fd2",
        "name": "LEOSTREAM-2019",
        "type": "Image",
        "os_type": "-",
        "status": "Active",
        "visibility": "Public",
        "protected": "No",
        "disk_format": "QCOW2",
        "size": "5.15 GB",
        "min_disk": "0",
        "min_ram": "0",
        "updated_at": "Sep 03, 2025 11:21:30 AM"
      },
      {
        "id": "5b1a28f6-4c29-403e-9714-fd8259843c90",
        "name": "windows-10-pro",
        "type": "Image",
        "os_type": "windows",
        "status": "Active",
        "visibility": "Public",
        "protected": "No",
        "disk_format": "QCOW2",
        "size": "19.40 GB",
        "min_disk": "0",
        "min_ram": "0",
        "updated_at": "Aug 28, 2025 11:37:32 AM"
      }
    ],
    "meta": {
      "total": 100,
      "cache": {
        "last_updated": "2025-10-11T10:35:22.127710+00:00"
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
 * /nova/network/ports:
 *   get:
 *     summary: List Ports for Instance
 *     tags: [Nova]
 *     responses:
 *       200:
 *         description: List of ports for instances
 */
router.get('/nova/network/ports', (req, res) => {
  res.json({
    "data": [
      {
        "id": "aa0902a8-5044-4f4f-80c3-cc13d431425f",
        "name": "INFSTK-AZ1LEA-VPG-3244",
        "ip": null,
        "admin_state": "Up",
        "status": "DOWN",
        "project_id": "3ea98598593745f58de5fc60755bcdf2",
        "network_id": "74448344-69b0-412c-98fb-0aa13963e08e",
        "network_name": "develop-Routed-VN",
        "vnic_type": "baremetal"
      },
      {
        "id": "83ad55ae-8b06-4095-b5da-929bcaa652c3",
        "name": "INFSTK-AZ1LEA-VPG-3245",
        "ip": null,
        "admin_state": "Up",
        "status": "DOWN",
        "project_id": "3ea98598593745f58de5fc60755bcdf2",
        "network_id": "6aacce12-3e4b-44cf-b5c4-27b50ad4503b",
        "network_name": "Dev-Ext-Routed-VN",
        "vnic_type": "baremetal"
      }
    ],
    "meta": {
      "total": 9
    },
    "status": {
      "code": 200,
      "message": "Ports fetched successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /nova/servers/actions/bulk:
 *   post:
 *     summary: Bulk Server Actions
 *     tags: [Compute]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 title: Action
 *                 description: "Action to perform on servers"
 *               server_ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 minItems: 1
 *                 title: Server Ids
 *                 description: "List of server IDs to perform action on"
 *             required: [action, server_ids]
 *           example:
 *             action: "soft_reboot"
 *             server_ids: 
 *               - "d29aed0f-35a9-40f1-af2c-6fc5e910bf74"
 *               - "ac6764ee-94da-4e5f-a590-7731ba82d703"
 *     responses:
 *       200:
 *         description: Successful Response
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
 *                       instance_id:
 *                         type: string
 *                         title: Instance Id
 *                       action:
 *                         type: string
 *                         title: Action
 *                       ok:
 *                         type: boolean
 *                         title: Ok
 *                       message:
 *                         type: string
 *                         nullable: true
 *                         title: Message
 *                       error:
 *                         nullable: true
 *                         title: Error
 *                       http:
 *                         type: integer
 *                         nullable: true
 *                         title: Http
 *                     required: [instance_id, action, ok]
 *                 status:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                       title: Code
 *                     message:
 *                       type: string
 *                       title: Message
 *                     ok_count:
 *                       type: integer
 *                       title: Ok Count
 *                     fail_count:
 *                       type: integer
 *                       title: Fail Count
 *                   required: [code, message, ok_count, fail_count]
 *                   title: Status
 *                 error:
 *                   nullable: true
 *                   title: Error
 *               required: [data, status]
 *             example:
 *               data:
 *                 - instance_id: "d29aed0f-35a9-40f1-af2c-6fc5e910bf74"
 *                   action: "soft_reboot"
 *                   ok: true
 *                   message: "Action accepted."
 *                   http: 200
 *                   error: null
 *                 - instance_id: "ac6764ee-94da-4e5f-a590-7731ba82d703"
 *                   action: "soft_reboot"
 *                   ok: true
 *                   message: "Action accepted."
 *                   http: 200
 *                   error: null
 *               status:
 *                 code: 200
 *                 message: "soft_reboot accepted for 2 instance(s)."
 *                 ok_count: 2
 *                 fail_count: 0
 *               error: null
 *       422:
 *         description: Validation Error
 */
router.post('/nova/servers/actions/bulk', (req, res) => {
  const { action = 'soft_reboot', server_ids = [] } = req.body;
  
  const data = server_ids.map(instance_id => ({
    instance_id,
    action,
    ok: true,
    message: "Action accepted.",
    http: 200,
    error: null
  }));

  res.json({
    data,
    status: {
      code: 200,
      message: `${action} accepted for ${server_ids.length} instance(s).`,
      ok_count: server_ids.length,
      fail_count: 0
    },
    error: null
  });
});

/**
 * @swagger
 * /nova/instances:
 *   post:
 *     summary: Get Instances with Filtering and Pagination
 *     tags: [Compute]
 *     parameters:
 *       - in: query
 *         name: refresh
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Whether to refresh the data
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 title: Page
 *                 default: 1
 *                 description: Page number for pagination
 *               per_page:
 *                 type: integer
 *                 title: Per Page
 *                 default: 25
 *                 description: Number of items per page
 *               sort:
 *                 type: string
 *                 title: Sort
 *                 default: "created:desc"
 *                 description: Sort order
 *               instance_id:
 *                 type: string
 *                 nullable: true
 *                 title: Instance Id
 *                 description: Filter by instance ID
 *               instance_name:
 *                 type: string
 *                 nullable: true
 *                 title: Instance Name
 *                 description: Filter by instance name
 *               ipv4:
 *                 type: string
 *                 nullable: true
 *                 title: IPv4
 *                 description: Filter by IPv4 address
 *               keypair:
 *                 type: string
 *                 nullable: true
 *                 title: Keypair
 *                 description: Filter by keypair name
 *               status:
 *                 type: string
 *                 nullable: true
 *                 title: Status
 *                 description: Filter by instance status
 *               az:
 *                 type: string
 *                 nullable: true
 *                 title: Availability Zone
 *                 description: Filter by availability zone
 *           example:
 *             page: 1
 *             per_page: 25
 *             sort: "created:desc"
 *             instance_id: null
 *             instance_name: null
 *             ipv4: null
 *             keypair: null
 *             status: null
 *             az: null
 *     responses:
 *       200:
 *         description: Successful Response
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
 *                       instance_name:
 *                         type: string
 *                         title: Instance Name
 *                       instance_id:
 *                         type: string
 *                         title: Instance Id
 *                       ip_address:
 *                         type: string
 *                         title: Ip Address
 *                       status:
 *                         type: string
 *                         title: Status
 *                       availability_zone:
 *                         type: string
 *                         title: Availability Zone
 *                       task:
 *                         type: string
 *                         title: Task
 *                       power_state:
 *                         type: string
 *                         title: Power State
 *                       age:
 *                         type: string
 *                         title: Age
 *                       locked:
 *                         type: string
 *                         title: Locked
 *                     required: [instance_name, instance_id, ip_address, status, availability_zone, task, power_state, age, locked]
 *                 meta:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       title: Page
 *                     per_page:
 *                       type: integer
 *                       title: Per Page
 *                     total:
 *                       type: integer
 *                       title: Total
 *                     has_prev:
 *                       type: boolean
 *                       title: Has Prev
 *                     has_next:
 *                       type: boolean
 *                       title: Has Next
 *                     sort:
 *                       type: string
 *                       title: Sort
 *                     filters:
 *                       type: object
 *                       title: Filters
 *                     page_sizes:
 *                       type: array
 *                       items:
 *                         anyOf:
 *                           - type: integer
 *                           - type: string
 *                       title: Page Sizes
 *                     cache:
 *                       type: object
 *                       properties:
 *                         last_updated:
 *                           type: string
 *                           format: date-time
 *                           title: Last Updated
 *                       title: Cache
 *                     summary:
 *                       type: object
 *                       properties:
 *                         total_instances:
 *                           type: integer
 *                           title: Total Instances
 *                         active:
 *                           type: integer
 *                           title: Active
 *                         shutoff:
 *                           type: integer
 *                           title: Shutoff
 *                         error:
 *                           type: integer
 *                           title: Error
 *                         other:
 *                           type: integer
 *                           title: Other
 *                       title: Summary
 *                   required: [page, per_page, total, has_prev, has_next, sort, filters, page_sizes, cache, summary]
 *                   title: Meta
 *                 status:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                       title: Code
 *                     message:
 *                       type: string
 *                       title: Message
 *                   required: [code, message]
 *                   title: Status
 *                 error:
 *                   nullable: true
 *                   title: Error
 *               required: [data, meta, status]
 *             example:
 *               data:
 *                 - instance_name: "Inst-1201"
 *                   instance_id: "8fbb8206-faec-439c-a918-674e60bf184c"
 *                   ip_address: "172.16.32.54"
 *                   status: "SHUTOFF"
 *                   availability_zone: "zone1"
 *                   task: "None"
 *                   power_state: "Shutdown"
 *                   age: "3 days, 23 hours"
 *                   locked: "Unlocked"
 *                 - instance_name: "nonetworkInst"
 *                   instance_id: "ea33dd72-5819-4bc5-80b3-61b8b516328e"
 *                   ip_address: "10.10.11.10"
 *                   status: "SHUTOFF"
 *                   availability_zone: "zone1"
 *                   task: "None"
 *                   power_state: "Shutdown"
 *                   age: "1 week, 2 days"
 *                   locked: "Unlocked"
 *               meta:
 *                 page: 1
 *                 per_page: 25
 *                 total: 15
 *                 has_prev: false
 *                 has_next: false
 *                 sort: "created:desc"
 *                 filters:
 *                   instance_id: null
 *                   instance_name: null
 *                   ipv4: null
 *                   keypair: null
 *                   status: null
 *                   az: null
 *                 page_sizes: [25, 50, 100, "All"]
 *                 cache:
 *                   last_updated: "2026-03-02T05:21:53.364184+00:00"
 *                 summary:
 *                   total_instances: 15
 *                   active: 5
 *                   shutoff: 4
 *                   error: 2
 *                   other: 4
 *               status:
 *                 code: 200
 *                 message: "Instances Fetched Successfully"
 *               error: null
 *       422:
 *         description: Validation Error
 */
router.post('/nova/instances', (req, res) => {
  const { 
    page = 1, 
    per_page = 25, 
    sort = 'created:desc',
    instance_id = null,
    instance_name = null,
    ipv4 = null,
    keypair = null,
    status = null,
    az = null
  } = req.body;
  
  const refresh = req.query.refresh || false;

  const mockInstances = [
    {
      "instance_name": "Inst-1201",
      "instance_id": "8fbb8206-faec-439c-a918-674e60bf184c",
      "ip_address": "172.16.32.54",
      "status": "SHUTOFF",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Shutdown",
      "age": "3 days, 23 hours",
      "locked": "Unlocked"
    },
    {
      "instance_name": "nonetworkInst",
      "instance_id": "ea33dd72-5819-4bc5-80b3-61b8b516328e",
      "ip_address": "10.10.11.10",
      "status": "SHUTOFF",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Shutdown",
      "age": "1 week, 2 days",
      "locked": "Unlocked"
    },
    {
      "instance_name": "aasaas",
      "instance_id": "621a04a5-abe8-437d-b41d-2b387044202b",
      "ip_address": "192.168.0.11",
      "status": "ACTIVE",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Running",
      "age": "1 week, 2 days",
      "locked": "Unlocked"
    },
    {
      "instance_name": "pt-test-2",
      "instance_id": "927ecbc2-2736-433e-9421-4515ff01233f",
      "ip_address": "10.0.0.7",
      "status": "ACTIVE",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Running",
      "age": "1 month, 1 week",
      "locked": "Unlocked"
    },
    {
      "instance_name": "qa-worker-01",
      "instance_id": "b9a87710-b840-4089-aa8b-0d9fae23ae3e",
      "ip_address": "10.10.120.11, 10.10.10.13",
      "status": "ACTIVE",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Running",
      "age": "1 month, 1 week",
      "locked": "Locked"
    },
    {
      "instance_name": "jenkins",
      "instance_id": "1a9f6c4b-6f0f-4ca2-8688-f638b083ac14",
      "ip_address": "10.10.10.10",
      "status": "ACTIVE",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Running",
      "age": "1 month, 1 week",
      "locked": "Unlocked"
    },
    {
      "instance_name": "infra-bastion-01",
      "instance_id": "34b14612-da4a-472e-b9f4-f6efaab92fae",
      "ip_address": "10.10.10.8, 10.10.66.4",
      "status": "ACTIVE",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Running",
      "age": "1 month, 2 weeks",
      "locked": "Unlocked"
    },
    {
      "instance_name": "metrics-collector-01",
      "instance_id": "39fbdb7e-03e1-49ea-8580-0a41cc349e39",
      "ip_address": "10.10.10.5",
      "status": "VERIFY_RESIZE",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Running",
      "age": "2 months, 1 week",
      "locked": "Unlocked"
    },
    {
      "instance_name": "NetappDC",
      "instance_id": "58e76882-680b-4992-8d53-748a7731304e",
      "ip_address": "172.16.40.17",
      "status": "VERIFY_RESIZE",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Running",
      "age": "2 months, 1 week",
      "locked": "Locked"
    },
    {
      "instance_name": "ECP App Dev Server",
      "instance_id": "6ed53296-6593-4d65-aa10-6b76e6b3a7a3",
      "ip_address": "",
      "status": "ERROR",
      "availability_zone": "-",
      "task": "None",
      "power_state": "-",
      "age": "3 months, 3 weeks",
      "locked": "Locked"
    },
    {
      "instance_name": "edge-proxy-01",
      "instance_id": "a7adbda0-18e1-4e33-8206-ebcbc0be521d",
      "ip_address": "",
      "status": "ERROR",
      "availability_zone": "nova",
      "task": "None",
      "power_state": "-",
      "age": "4 months",
      "locked": "Unlocked"
    },
    {
      "instance_name": "DAR-VM4",
      "instance_id": "059ff221-8fc4-4958-beb8-b3415f9fd4b6",
      "ip_address": "172.16.32.26",
      "status": "SHUTOFF",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Shutdown",
      "age": "4 months, 2 weeks",
      "locked": "Unlocked"
    },
    {
      "instance_name": "DAR-VM3",
      "instance_id": "ed2c7329-7a52-4276-853b-9e0cb79d295a",
      "ip_address": "172.16.32.29",
      "status": "SHUTOFF",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Shutdown",
      "age": "4 months, 2 weeks",
      "locked": "Unlocked"
    },
    {
      "instance_name": "DAR-VM2",
      "instance_id": "fef8eb9a-27c8-410e-bc85-1de2a17fee26",
      "ip_address": "10.10.10.4, 192.168.101.104",
      "status": "PAUSED",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Paused",
      "age": "4 months, 3 weeks",
      "locked": "Locked"
    },
    {
      "instance_name": "DAR-VM1",
      "instance_id": "2a4b0291-f0dc-41e4-8d3b-4887b4217ae9",
      "ip_address": "10.10.10.3, 10.10.10.7, 192.168.101.81",
      "status": "PAUSED",
      "availability_zone": "zone1",
      "task": "None",
      "power_state": "Paused",
      "age": "5 months, 4 weeks",
      "locked": "Unlocked"
    }
  ];

  // Apply basic filtering if provided
  let filteredInstances = mockInstances.filter(instance => {
    if (instance_id && instance.instance_id !== instance_id) return false;
    if (instance_name && instance.instance_name !== instance_name) return false;
    if (ipv4 && instance.ip_address !== ipv4) return false;
    if (status && instance.status !== status) return false;
    if (az && instance.availability_zone !== az) return false;
    return true;
  });

  // Simple pagination
  const total = filteredInstances.length;
  const startIndex = (page - 1) * per_page;
  const endIndex = startIndex + per_page;
  const paginatedData = filteredInstances.slice(startIndex, endIndex);

  const statusCounts = filteredInstances.reduce((acc, instance) => {
    const status = instance.status.toLowerCase();
    if (status === 'active') acc.active++;
    else if (status === 'shutoff') acc.shutoff++;
    else if (status === 'error') acc.error++;
    else acc.other++;
    return acc;
  }, { active: 0, shutoff: 0, error: 0, other: 0 });

  res.json({
    "data": paginatedData,
    "meta": {
      "page": page,
      "per_page": per_page,
      "total": total,
      "has_prev": page > 1,
      "has_next": endIndex < total,
      "sort": sort,
      "filters": {
        "instance_id": instance_id,
        "instance_name": instance_name,
        "ipv4": ipv4,
        "keypair": keypair,
        "status": status,
        "az": az
      },
      "page_sizes": [25, 50, 100, "All"],
      "cache": {
        "last_updated": new Date().toISOString()
      },
      "summary": {
        "total_instances": total,
        "active": statusCounts.active,
        "shutoff": statusCounts.shutoff,
        "error": statusCounts.error,
        "other": statusCounts.other
      }
    },
    "status": {
      "code": 200,
      "message": "Instances Fetched Successfully"
    },
    "error": null
  });
});

module.exports = router;
