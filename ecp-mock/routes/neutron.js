const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /neutron/networks:
 *   get:
 *     summary: List Networks
 *     tags: [Network]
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
router.get('/neutron/networks', (req, res) => {
	res.json({
		"data": [
			{
				"id": "269e2f84-eb4d-4124-bfcc-a68910a9dc82",
				"name": "testclus",
				"subnets_associated": "testclus-7dhzy3tlpmoh-network-fn25rpyeqfff-private_subnet-g6pqm3qa6h74 10.0.0.0/24",
				"shared": "No",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "0b76d5d4-24c7-430c-82ae-dad66e867269",
				"name": "Netapp-TCSECP-Net",
				"subnets_associated": "aff3d50e-2a2e-480e-b12b-1757c5986170 172.16.32.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "dd4d3a12-c76e-436c-9bd2-9de7b2972f90",
				"name": "TEST-NW1",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "45079ab3-0527-40fb-ac95-0ed26c110c15",
				"name": "Alpha4-L2-NW",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "364c8893-a734-46a0-9a5f-68109a02e976",
				"name": "T-NW2",
				"subnets_associated": "3564d97f-ac44-4ace-a377-6c55c1bdaa5b 10.10.66.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "4d85011f-c812-4a7b-8619-5b36872636f7",
				"name": "Tamtest",
				"subnets_associated": "tamtest_subnet 10.60.20.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "e92a9a98-3b70-461c-88f8-ddeafd724aea",
				"name": "Alpha4-InfraServices",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "147f3776-e8d3-4546-9c7c-9d7533b93e56",
				"name": "Netapp-Portal-Dev-Net01",
				"subnets_associated": "603ecef7-d12c-4e6e-a8ad-e9154edf1a9b 172.16.40.0/25",
				"shared": "No",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "29982ddb-82de-482f-a422-77686af998a2",
				"name": "FTD-STATE-TEST",
				"subnets_associated": "FTD-STATE-TEST 10.10.53.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "836ad91f-0db9-4ebb-aec6-85a4c57370dd",
				"name": "octavia",
				"subnets_associated": "8cb70ae4-b01e-4d1d-92ae-7d2acf4a5c9d",
				"shared": "No",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "7e26fe2d-4e1b-4f48-b72b-27c1d86b58a2",
				"name": "Alpha4-NW-MGMT",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "f014a61d-05e2-46c8-8393-e14eced619ea",
				"name": "k8s-umasub",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "a0002dfd-0da7-4785-93b4-27b8acbaffb3",
				"name": "manila",
				"subnets_associated": "manila-subnet 192.168.10.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "68e3fe31-99cd-495a-af39-69fe3de53e7f",
				"name": "SB-Nw-1",
				"subnets_associated": "SB-Internal-NW-1 192.168.0.0/27",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "baba227f-8ede-4b55-8e4b-617899a3a99c",
				"name": "SB-Nw-2",
				"subnets_associated": "SB-Internal-NW-2 192.168.1.0/27",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "6477ee3b-4e1e-4761-8e35-334221c092d6",
				"name": "test-trove-db-net",
				"subnets_associated": "test-trove-db-subnet 11.11.11.0/24",
				"shared": "Yes",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "33ec01a5-2501-4dc0-b284-3fda9c3cc1b9",
				"name": "FTD-HA-TEST",
				"subnets_associated": "FTD-HA-TEST 10.10.52.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "0c2fc235-4224-481f-83ec-6a248e7d490a",
				"name": "Magnum-Test",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "280022e5-fc2c-4beb-9e88-84d69b944a1a",
				"name": "External-API",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "864269cb-7aaa-4b3d-9f2c-ce1dc3567609",
				"name": "Test TF1",
				"subnets_associated": "02852734-ba37-47d3-b68a-0a660747b526 172.17.13.0/24",
				"shared": "Yes",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "0755b084-da89-4beb-a3d7-17410b44d2d0",
				"name": "Floating-IP",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "fd89306b-3c77-4512-b74d-8f03715e4bc1",
				"name": "k8s-paas",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "93bfc3d9-b0bb-4887-9bfe-64344492831d",
				"name": "DAR-TestNetwork",
				"subnets_associated": "DAR-TestSubnet 10.10.10.0/24",
				"shared": "No",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "3f7faf39-dd59-4150-8104-ecc48af604be",
				"name": "TT-FLOAT",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "224c4fdc-72ce-4c0b-ba4e-bee34d2d2668",
				"name": "k8s-paas2",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "8a98de3f-e962-41ee-ba29-9eda11c4c5ec",
				"name": "FTD-MGMT-TEST",
				"subnets_associated": "fa28d356-f544-4033-9b41-530f06bfddc1 10.10.50.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "e94e863e-c0c4-4564-8068-9c4233348137",
				"name": "VL_Test1",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "2986dabb-284a-414a-9215-5b1b65d69bca",
				"name": "ovn-octavia-preprod",
				"subnets_associated": "-",
				"shared": "No",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "eca5b931-99fb-4ac0-b62b-901dbd739abe",
				"name": "FTD-DIAGNO-TEST",
				"subnets_associated": "d81291f3-d002-4d5a-a147-2d127e5e69de 10.10.51.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "c1e2e20b-643a-4cf4-a724-8f743c9db6bf",
				"name": "Citrix-Net01",
				"subnets_associated": "Citrix-subnet01 10.50.50.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "5a633a91-16d9-4b72-9b66-17099a1dfbd6",
				"name": "FTD-DMZ1-TEST",
				"subnets_associated": "b65397c0-7598-4aa5-8dad-24dbc4c1810d 10.10.54.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "5388b2a8-fe9a-4e65-8247-a9634775af16",
				"name": "ovn-external-api-preprod",
				"subnets_associated": "-",
				"shared": "No",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "6b447af7-0b46-4805-872c-44256d321a67",
				"name": "k8s-user",
				"subnets_associated": "k8s-user 192.168.122.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "d9e3b0f2-5531-4802-9340-04b355a1e1ea",
				"name": "ovn-juju-external",
				"subnets_associated": "-",
				"shared": "No",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "fffed412-5f5b-4b57-ade8-a6d456beaca9",
				"name": "User1_VM",
				"subnets_associated": "34a39f66-9362-4bf1-9f4e-00649a94ef04 10.10.71.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "bd3494ad-496d-4ede-a3b2-4b9ac98a58ae",
				"name": "T-NW1",
				"subnets_associated": "1303b9bf-35df-414d-9283-eccfe1b62c9a 10.10.65.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "cfce7380-c171-4fe8-bd9f-b8c0f36945ef",
				"name": "ovn-juju-flat",
				"subnets_associated": "-",
				"shared": "No",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "b24ed4d6-33fc-4cea-abc2-fcd9103f2c76",
				"name": "Ironic-Provision-Network",
				"subnets_associated": "-",
				"shared": "No",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "8038b9f4-275c-4e3a-8c34-e0fd1ae9c7e4",
				"name": "Trunk-management",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "24125d08-6c93-467c-8cdf-175f6136047e",
				"name": "veronica",
				"subnets_associated": "veronica subnet 172.168.0.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "532ebede-e9d0-4ec4-8bf1-abab1e8d786f",
				"name": "k8sinternal",
				"subnets_associated": "k8sinternal_subnet 192.168.45.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "86227fb5-3578-4d81-b274-8980cec7c3d0",
				"name": "Trove-Mgmt1",
				"subnets_associated": "2616a0e1-3a30-4154-a151-4aaeebccebd8 172.31.210.0/24",
				"shared": "Yes",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "33dc6045-8e83-4d12-aa62-a67b5fbeeb5c",
				"name": "Leostream-Network",
				"subnets_associated": "Leostream-Network-subnet 192.168.51.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "5248c5b8-75aa-41ec-b869-9bd9f37a70da",
				"name": "FTD-DMZ2-TEST",
				"subnets_associated": "19c7c13b-e722-4fab-ab74-8d96bb6052b3 10.10.55.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "01e70c14-a056-47c6-a886-9ca8800b5ec6",
				"name": "k8s-paas1",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "59c838df-c341-4977-9bfa-dbe75156c759",
				"name": "User 1 VM",
				"subnets_associated": "5e791c98-9dad-438d-aa74-7c8f4e32567d 10.10.70.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "9122318f-8484-44ec-be18-40530b8fa259",
				"name": "Netapp-admin-Net02",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "ecdcb993-47cb-42ab-bbbc-efa2dcb76897",
				"name": "Alpha4-DMZ",
				"subnets_associated": "-",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "e39e99c1-2817-4e48-8481-de3764d84f7a",
				"name": "Netapp-Portal-Dev-Net02",
				"subnets_associated": "55771e26-9796-4b8e-b169-788327983318 172.16.40.128/25",
				"shared": "No",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "4afa8d9e-f0dc-4687-951a-ecc579199f94",
				"name": "admin-shared-nw01",
				"subnets_associated": "admin-share-subnet01 10.10.120.0/24",
				"shared": "Yes",
				"external": "No",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"id": "5b06cc96-67ce-4082-a182-ecdc57ea472f",
				"name": "ovn-magnum-admin-preprod",
				"subnets_associated": "-",
				"shared": "No",
				"external": "Yes",
				"status": "ACTIVE",
				"admin_state": "UP"
			}
		],
		"status": {
			"code": 200,
			"message": "Networks fetched successfully"
		},
		"error": null,
		"meta": {
			"total": 51,
			"cache": {
				"last_updated": "2025-12-08T08:07:23.624757+00:00"
			}
		}
	});
});	

/**
 * @openapi
 * /neutron/network/summary:
 *   get:
 *     tags: [Network]
 *     summary: Network Summary
 *     responses:
 *       200:
 *         description: Network summary fetched successfully
 *         content:
 *           application/json:
 *             example:
 *               data:
 *                 networks: 53
 *                 security_groups: 58
 *                 routers: 6
 *                 load_balancers: 4
 *               status:
 *                 code: 200
 *                 message: "Network summary fetched successfully"
 *               error: null
 */
router.get('/neutron/network/summary', (req, res) => {
	res.json({
		data: {
			networks: 53,
			security_groups: 58,
			routers: 6,
			load_balancers: 4
		},
		status: { code: 200, message: 'Network summary fetched successfully' },
		error: null
	});
});

/**
 * @swagger
 * /neutron/networks/{network_id}:
 *   get:
 *     summary: Network Detail
 *     tags: [Network]
 *     parameters:
 *       - name: network_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/networks/:network_id', (req, res) => {
	res.json({
		"data": {
			"name": "Netapp-TCSECP-Net",
			"id": req.params.network_id,
			"project_id": "74165428af504b0281cc69a25633b8d7",
			"status": "ACTIVE",
			"admin_state": "UP",
			"shared": "Yes",
			"external_network": "No",
			"mtu": "Unknown"
		},
		"status": {
			"code": 200,
			"message": "Network detail fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/subnets/{network_id}:
 *   get:
 *     summary: List Subnets For Network
 *     tags: [Network]
 *     parameters:
 *       - name: network_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/subnets/:network_id', (req, res) => {
	res.json({
		"data": [
			{
				"id": "aff3d50e-2a2e-480e-b12b-1757c5986170",
				"name": "aff3d50e-2a2e-480e-b12b-1757c5986170",
				"network_address": "172.16.32.0/24",
				"ip_version": "IPv4",
				"gateway_ip": "172.16.32.1"
			}
		],
		"status": {
			"code": 200,
			"message": "Subnets fetched successfully"
		},
		"error": null,
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-12-08T08:08:40.774294+00:00"
			}
		}
	});
});

/**
 * @swagger
 * /neutron/subnets/{subnet_id}/detail:
 *   get:
 *     summary: Subnet Detail
 *     tags: [Network]
 *     parameters:
 *       - name: subnet_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/subnets/:subnet_id/detail', (req, res) => {
	res.json({
		"data": {
			"name": req.params.subnet_id,
			"id": req.params.subnet_id,
			"project_id": "74165428af504b0281cc69a25633b8d7",
			"network_name": "Netapp-TCSECP-Net",
			"network_id": "0b76d5d4-24c7-430c-82ae-dad66e867269",
			"subnet_pool": "None",
			"ip_version": "IPv4",
			"cidr": "172.16.32.0/24",
			"ip_allocation_pools": "Start 172.16.32.21 - End 172.16.32.240",
			"gateway_ip": "172.16.32.1",
			"dhcp_enabled": "Yes",
			"additional_routes": "None",
			"dns_name_servers": "None"
		},
		"status": {
			"code": 200,
			"message": "Subnet detail fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/ports/{network_id}:
 *   get:
 *     summary: List Ports For Network
 *     tags: [Network]
 *     parameters:
 *       - name: network_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/ports/:network_id', (req, res) => {
	res.json({
		"data": [
			{
				"name": "ae45238d-fb6c-4a64-b73c-411cf4591706",
				"id": "ae45238d-fb6c-4a64-b73c-411cf4591706",
				"fixed_ips": "172.16.32.29",
				"mac_address": "02:ae:45:23:8d:fb",
				"attached_device": "compute:zone1",
				"status": "ACTIVE",
				"admin_state": "UP"
			},
			{
				"name": "4cd2f116-b093-40b8-9af0-73da425735fc",
				"id": "4cd2f116-b093-40b8-9af0-73da425735fc",
				"fixed_ips": "172.16.32.26",
				"mac_address": "02:4c:d2:f1:16:b0",
				"attached_device": "compute:zone1",
				"status": "ACTIVE",
				"admin_state": "UP"
			}
		],
		"status": {
			"code": 200,
			"message": "Ports fetched successfully"
		},
		"error": null,
		"meta": {
			"total": 2,
			"cache": {
				"last_updated": "2025-12-08T08:09:31.046909+00:00"
			}
		}
	});
});

/**
 * @swagger
 * /neutron/ports/{port_id}/detail:
 *   get:
 *     summary: Port Detail
 *     tags: [Network]
 *     parameters:
 *       - name: port_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/ports/:port_id/detail', (req, res) => {
	res.json({
		"data": {
			"name": req.params.port_id,
			"id": req.params.port_id,
			"network_name": "Netapp-TCSECP-Net",
			"network_id": "0b76d5d4-24c7-430c-82ae-dad66e867269",
			"project_id": "3c748645f70b4746b20857f8eb446a00",
			"mac_address": "02:ae:45:23:8d:fb",
			"status": "Active",
			"admin_state": "UP",
			"port_security_enabled": "True",
			"dns_name": "None",
			"dns_assignment": [
				"None"
			],
			"fixed_ips": [
				{
					"ip_address": "172.16.32.29",
					"subnet_id": "aff3d50e-2a2e-480e-b12b-1757c5986170"
				}
			],
			"attached_device": [
				{
					"attached_device_owner": "compute:zone1",
					"attached_device_id": "ed2c7329-7a52-4276-853b-9e0cb79d295a"
				}
			],
			"security_groups": [
				{
					"name": "default",
					"rules": [
						"ALLOW IPv4 any from 93dd0fb8-6436-4507-8b92-d82c60fb944c",
						"ALLOW IPv6 any from 93dd0fb8-6436-4507-8b92-d82c60fb944c",
						"ALLOW IPv4 any to 0.0.0.0/0",
						"ALLOW IPv6 any to ::/0"
					]
				}
			],
			"allowed_address_pairs": [
				{
					"ip_address_or_cidr": "-",
					"mac_address": "-"
				}
			],
			"vnic_type": "Normal"
		},
		"status": {
			"code": 200,
			"message": "Port detail fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/router:
 *   get:
 *     summary: List Routers
 *     tags: [Network]
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/router', (req, res) => {
	res.json({
		"data": [
			{
				"id": "5f3c6461-e70e-46f7-8e37-25dee017d816",
				"name": "Test",
				"status": "Active",
				"external_network": "Magnum-Test",
				"admin_state": "UP"
			},
			{
				"id": "dba1a1a1-819a-4093-8b28-70f53497729e",
				"name": "testclus-7dhzy3tlpmoh-network-fn25rpyeqfff-extrouter-sig5xvizug36",
				"status": "Active",
				"external_network": "Magnum-Test",
				"admin_state": "UP"
			}
		],
		"status": {
			"code": 200,
			"message": "Routers fetched successfully"
		},
		"error": null,
		"meta": {
			"total": 2,
			"cache": {
				"last_updated": "2025-12-08T08:10:22.952405+00:00"
			}
		}
	});
});

/**
 * @swagger
 * /neutron/router/{router_id}/detail:
 *   get:
 *     summary: Router Detail
 *     tags: [Network]
 *     parameters:
 *       - name: router_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/router/:router_id/detail', (req, res) => {
	res.json({
		"data": {
			"name": "testclus-7dhzy3tlpmoh-network-fn25rpyeqfff-extrouter-sig5xvizug36",
			"id": req.params.router_id,
			"description": "-",
			"project_id": "3c748645f70b4746b20857f8eb446a00",
			"status": "Active",
			"admin_state": "UP",
			"external_gateway": {
				"network_name": "Magnum-Test",
				"network_id": "0c2fc235-4224-481f-83ec-6a248e7d490a",
				"external_fixed_ips": [],
				"snat": "Enabled"
			}
		},
		"status": {
			"code": 200,
			"message": "Router detail fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/router/{router_id}/interfaces:
 *   get:
 *     summary: List Router Interfaces
 *     tags: [Network]
 *     parameters:
 *       - name: router_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/router/:router_id/interfaces', (req, res) => {
	res.json({
		"data": [
			{
				"name": "ab9739f5-659d-4afa-979e-a855773993b5",
				"fixed_ips": "10.0.0.1",
				"status": "Active",
				"type": "Internal Interface",
				"admin_state": "UP"
			}
		],
		"status": {
			"code": 200,
			"message": "Router interfaces fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/security-groups:
 *   get:
 *     summary: List Security Groups
 *     tags: [Network]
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
router.get('/neutron/security-groups', (req, res) => {
	res.json({
		"data": [
			{
				"name": "dar-k8s-cluster2-fvfvfvjhrcyx-secgroup_kube_master-aowdrgwui3aa",
				"security_group_id": "b3e7ad3f-49c7-49e6-86b6-9811f3048a9b",
				"description": "-"
			},
			{
				"name": "dar-k8s-cluster2-fvfvfvjhrcyx-secgroup_kube_minion-f4mmtw7fsuwb",
				"security_group_id": "4079b00e-647f-4de4-9a02-935ab9244d7e",
				"description": "-"
			},
			{
				"name": "dar-k8s-cluster2-sdtavdhnb46t-secgroup_kube_master-jejp4lucoksh",
				"security_group_id": "e5d2fae5-7e8e-4109-9de7-e2d224fbc8c3",
				"description": "-"
			},
			{
				"name": "default",
				"security_group_id": "93dd0fb8-6436-4507-8b92-d82c60fb944c",
				"description": "Default security group"
			},
			{
				"name": "test-crnet66sak5h-secgroup_kube_master-rdhcndf4d5ri",
				"security_group_id": "75764799-a34b-42db-b919-04b3b52d57d3",
				"description": "-"
			},
			{
				"name": "test-crnet66sak5h-secgroup_kube_minion-zmotf64omonr",
				"security_group_id": "1fedb9c6-b1e0-41e3-a1fe-b896410e386e",
				"description": "-"
			},
			{
				"name": "testclus-7dhzy3tlpmoh-secgroup_kube_master-li7wvyww6gdw",
				"security_group_id": "9c2b3975-91b1-489f-bdea-201ea376de16",
				"description": "-"
			},
			{
				"name": "testclus-7dhzy3tlpmoh-secgroup_kube_minion-wonvgdyzjn6i",
				"security_group_id": "cbf9db2b-2b63-4b10-8919-f3bae5a66a49",
				"description": "-"
			},
			{
				"name": "TestSecGrp",
				"security_group_id": "2ca794d6-a29d-4ab2-bf73-2bd76e3a56cd",
				"description": "-"
			}
		],
		"status": {
			"code": 200,
			"message": "Security groups fetched successfully"
		},
		"error": null,
		"meta": {
			"total": 9,
			"cache": {
				"last_updated": "2025-12-08T08:11:40.142675+00:00"
			}
		}
	});
});

/**
 * @swagger
 * /neutron/security-groups/{sg_id}/rules:
 *   get:
 *     summary: List Security Group Rules
 *     tags: [Network]
 *     parameters:
 *       - name: sg_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/security-groups/:sg_id/rules', (req, res) => {
	res.json({
		"data": [
			{
				"direction": "Egress",
				"ether_type": "IPv4",
				"ip_protocol": "ANY",
				"port_range": "0 - 65535",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Egress",
				"ether_type": "IPv6",
				"ip_protocol": "ANY",
				"port_range": "0 - 65535",
				"remote_ip_prefix": "::/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "ICMP",
				"port_range": "-",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "22 (SSH)",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "53 (DNS)",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "UDP",
				"port_range": "53",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "179",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "7080",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "8080",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "2379",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "2380",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "6443",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "9100",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "10250",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "TCP",
				"port_range": "30000 - 32767",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			},
			{
				"direction": "Ingress",
				"ether_type": "IPv4",
				"ip_protocol": "UDP",
				"port_range": "8472",
				"remote_ip_prefix": "0.0.0.0/0",
				"remote_security_group": "-",
				"description": "-"
			}
		],
		"status": {
			"code": 200,
			"message": "Security group rules fetched successfully"
		},
		"error": null,
		"meta": {
			"total": 16,
			"cache": {
				"last_updated": "2025-12-08T08:12:04.902420+00:00"
			}
		}
	});
});

/**
 * @swagger
 * /neutron/floating-ips:
 *   get:
 *     summary: List Floating IPs
 *     tags: [Network]
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/floating-ips', (req, res) => {
	res.json({
		"data": [
			{
				"address": "192.168.101.81",
				"description": "magnum-test-ip",
				"mapped_fixed_ip_address": "-",
				"pool": "Magnum-Test",
				"status": "Down",
				"server_id": null
			},
			{
				"address": "192.168.101.134",
				"description": "",
				"mapped_fixed_ip_address": "lb-8f142db3-746d-4dfd-99e6-93af9161056a 192.168.45.17",
				"pool": "Magnum-Test",
				"status": "Active",
				"server_id": "lb-8f142db3-746d-4dfd-99e6-93af9161056a"
			},
			{
				"address": "192.168.101.92",
				"description": "",
				"mapped_fixed_ip_address": "lb-b029b0fe-d3fc-43c2-b5c8-68c04b305db4 192.168.45.12",
				"pool": "Magnum-Test",
				"status": "Active",
				"server_id": "lb-b029b0fe-d3fc-43c2-b5c8-68c04b305db4"
			},
			{
				"address": "192.168.101.118",
				"description": "Test-IPS",
				"mapped_fixed_ip_address": "-",
				"pool": "Magnum-Test",
				"status": "Down",
				"server_id": null
			}
		],
		"meta": {
			"total": 4,
			"cache": {
				"last_updated": "2025-12-08T08:12:31.129183+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Floating IPs fetched successfully"
		},
		"error": null
	});
});

// Load Balancer API endpoints

/**
 * @swagger
 * /neutron/loadbalancers:
 *   get:
 *     summary: List Loadbalancers
 *     tags: [Network]
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/loadbalancers', (req, res) => {
	res.json({
		"data": [
			{
				"name": "aswini_lb",
				"ip_address": "192.168.0.56",
				"availability_zone": "-",
				"operating_status": "Online",
				"provisioning_status": "Error",
				"admin_state_up": "Up",
				"id": "86b84ae5-8df3-4f1d-82d2-1c0c2c1c79b6",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"created_at": "2025-01-08T07:46:04",
				"updated_at": "2025-10-26T15:40:42",
				"description": "",
				"network_id": "e4197de0-826f-48bb-b96d-22f0622cffc7",
				"subnet_id": "09ba5e56-a600-495e-8d34-32b92b85d7fb",
				"port_id": "280ddd77-a964-45a7-a8d6-a1b396d8f053",
				"flavor_id": null,
				"provider": "amphora",
				"floating_ip": null
			},
			{
				"name": "test",
				"ip_address": "192.168.0.49",
				"availability_zone": "-",
				"operating_status": "Online",
				"provisioning_status": "Error",
				"admin_state_up": "Up",
				"id": "bc1172d7-2fae-48cf-8067-5e7a42f81698",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"created_at": "2025-01-15T10:40:56",
				"updated_at": "2025-10-26T15:40:43",
				"description": "",
				"network_id": "e4197de0-826f-48bb-b96d-22f0622cffc7",
				"subnet_id": "09ba5e56-a600-495e-8d34-32b92b85d7fb",
				"port_id": "6067b566-c74d-47c2-948f-f3f9a00f605d",
				"flavor_id": null,
				"provider": "amphora",
				"floating_ip": null
			},
			{
				"name": "aswini",
				"ip_address": "192.168.0.41",
				"availability_zone": "-",
				"operating_status": "Error",
				"provisioning_status": "Active",
				"admin_state_up": "Up",
				"id": "438a8a0d-9969-40b9-ae9b-638c70ca2e50",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"created_at": "2025-10-26T15:40:10",
				"updated_at": "2025-10-26T15:55:35",
				"description": "",
				"network_id": "e4197de0-826f-48bb-b96d-22f0622cffc7",
				"subnet_id": "09ba5e56-a600-495e-8d34-32b92b85d7fb",
				"port_id": "dc313c0c-3d3c-4866-be86-fe863a030fe6",
				"flavor_id": null,
				"provider": "amphora",
				"floating_ip": null
			}
		],
		"meta": {
			"total": 3,
			"cache": {
				"last_updated": "2025-10-27T08:53:43.367037+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Load balancers fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/loadbalancers/{lb_id}/listeners:
 *   get:
 *     summary: List Listeners
 *     tags: [Network]
 *     parameters:
 *       - name: lb_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/loadbalancers/:lb_id/listeners', (req, res) => {
	res.json({
		"data": [
			{
				"name": "aswini-test",
				"protocol": "UDP",
				"protocol_port": "80",
				"default_pool": "-",
				"operating_status": "Online",
				"provisioning_status": "Active",
				"admin_state_up": "Up",
				"id": "0d952c97-76af-4360-9476-c2c0dbd9c59b",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"description": "",
				"created_at": "2025-01-14T16:21:22",
				"updated_at": "2025-01-14T16:21:28",
				"connection_limit": "Unlimited",
				"insert_headers": {},
				"client_data_timeout": "50000",
				"member_connect_timeout": "5000",
				"member_data_timeout": "50000",
				"tcp_inspect_timeout": "0",
				"lb_id": req.params.lb_id
			},
			{
				"name": "aswini-test",
				"protocol": "TCP",
				"protocol_port": "22",
				"default_pool": "-",
				"operating_status": "Online",
				"provisioning_status": "Active",
				"admin_state_up": "Up",
				"id": "9834998e-e99c-4f45-bad9-8c7a4f139e1a",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"description": "",
				"created_at": "2025-01-14T16:28:49",
				"updated_at": "2025-01-14T16:28:58",
				"connection_limit": "Unlimited",
				"insert_headers": {},
				"client_data_timeout": "40000",
				"member_connect_timeout": "50",
				"member_data_timeout": "500",
				"tcp_inspect_timeout": "0",
				"lb_id": req.params.lb_id
			}
		],
		"meta": {
			"total": 2,
			"cache": {
				"last_updated": "2025-10-27T08:54:55.739810+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Listeners fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/loadbalancers/{lb_id}/pools:
 *   get:
 *     summary: List Pools
 *     tags: [Network]
 *     parameters:
 *       - name: lb_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/loadbalancers/:lb_id/pools', (req, res) => {
	res.json({
		"data": [
			{
				"name": "21b726b1-e7f4-436b-8ccf-7424ecfbd013",
				"protocol": "HTTP",
				"algorithm": "ROUND_ROBIN",
				"listeners": "81b7e10d-d672-4711-9077-fa21a3b31862",
				"operating_status": "Error",
				"provisioning_status": "Active",
				"admin_state_up": "Up",
				"id": "21b726b1-e7f4-436b-8ccf-7424ecfbd013",
				"description": "",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"created_at": "2025-10-26T15:41:37",
				"updated_at": "2025-10-26T15:55:35",
				"session_persistence": "None",
				"health_monitor_id": "24ef2d58-3eac-4b21-94ac-2f74fa4c6972",
				"lb_id": req.params.lb_id
			}
		],
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-10-27T08:57:23.888418+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Pools fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/pools/{pool_id}/healthmonitor:
 *   get:
 *     summary: Get Pool Healthmonitor
 *     tags: [Network]
 *     parameters:
 *       - name: pool_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/pools/:pool_id/healthmonitor', (req, res) => {
	res.json({
		"data": [
			{
				"name": "None",
				"id": "24ef2d58-3eac-4b21-94ac-2f74fa4c6972",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"created_at": "2025-10-26T15:41:45",
				"updated_at": "2025-10-26T15:41:46",
				"type": "HTTP",
				"delay": "5",
				"timeout": "5",
				"max_retries": "3",
				"max_retries_down": "3",
				"http_method": "GET",
				"url_path": "/",
				"expected_codes": "200",
				"admin_state_up": "Up",
				"pool_id": req.params.pool_id
			}
		],
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-10-27T11:30:05.043341+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Health monitor fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/pools/{pool_id}/members:
 *   get:
 *     summary: List Pool Members
 *     tags: [Network]
 *     parameters:
 *       - name: pool_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/pools/:pool_id/members', (req, res) => {
	res.json({
		"data": [
			{
				"name": "raghul-new-net",
				"address": "192.168.0.11",
				"protocol_port": "8000",
				"weight": "1",
				"operating_status": "Error",
				"provisioning_status": "Active",
				"admin_state_up": "Up",
				"id": "de927641-1bd8-4228-b3ae-7ffe354bbb73",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"created_at": "2025-10-26T15:41:42",
				"updated_at": "2025-10-26T15:55:35",
				"subnet_id": "09ba5e56-a600-495e-8d34-32b92b85d7fb",
				"monitor_address": "-",
				"monitor_port": "-",
				"pool_id": req.params.pool_id
			}
		],
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-10-27T11:31:15.654333+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Pool members fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/listeners/{listener_id}/pools:
 *   get:
 *     summary: List Pools For Listener
 *     tags: [Network]
 *     parameters:
 *       - name: listener_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/listeners/:listener_id/pools', (req, res) => {
	res.json({
		"data": [
			{
				"name": "21b726b1-e7f4-436b-8ccf-7424ecfbd013",
				"protocol": "HTTP",
				"algorithm": "ROUND_ROBIN",
				"listeners": "81b7e10d-d672-4711-9077-fa21a3b31862",
				"operating_status": "Error",
				"provisioning_status": "Active",
				"admin_state_up": "Up",
				"id": "21b726b1-e7f4-436b-8ccf-7424ecfbd013",
				"description": "",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"created_at": "2025-10-26T15:41:37",
				"updated_at": "2025-10-26T15:55:35",
				"session_persistence": "None",
				"health_monitor_id": "24ef2d58-3eac-4b21-94ac-2f74fa4c6972",
				"listener_id": req.params.listener_id
			}
		],
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-10-27T11:32:30.327878+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Pools fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/listeners/{listener_id}/l7policies:
 *   get:
 *     summary: List L7Policies
 *     tags: [Network]
 *     parameters:
 *       - name: listener_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/listeners/:listener_id/l7policies', (req, res) => {
	res.json({
		"data": [
			{
				"name": "test",
				"action": "REJECT",
				"position": "1",
				"provisioning_status": "Active",
				"operating_status": "Online",
				"admin_state_up": "Up",
				"id": "15e0c19e-1e59-4b04-a411-943fe5d4cc2a",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"listener_id": req.params.listener_id,
				"description": "None",
				"created_at": "2025-10-27T11:34:03",
				"updated_at": "2025-10-27T11:34:05",
				"redirect_pool_id": "-",
				"redirect_url": "-"
			}
		],
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-10-27T11:34:06.760408+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "L7 policies fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/l7policies/{policy_id}/rules:
 *   get:
 *     summary: List L7Rules
 *     tags: [Network]
 *     parameters:
 *       - name: policy_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/l7policies/:policy_id/rules', (req, res) => {
	res.json({
		"data": [
			{
				"type": "Path",
				"compare_type": "Contains",
				"key": "-",
				"value": "aswini",
				"invert": "No",
				"operating_status": "Online",
				"provisioning_status": "Active",
				"admin_state_up": "Up",
				"id": "8ff55f4e-33c8-4408-abb3-df50e49a2934",
				"project_id": "3ea98598593745f58de5fc60755bcdf2",
				"created_at": "2025-10-27T11:35:24",
				"updated_at": "2025-10-27T11:35:26",
				"policy_id": req.params.policy_id
			}
		],
		"meta": {
			"total": 1,
			"cache": {
				"last_updated": "2025-10-27T11:36:00.259638+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "L7 rules fetched successfully"
		},
		"error": null
	});
});

// Floating IP API endpoints

/**
 * @swagger
 * /neutron/floating-ips:
 *   get:
 *     summary: List Floating Ips
 *     tags: [Network]
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/floating-ips', (req, res) => {
	res.json({
		"data": [
			{
				"address": "172.10.10.167",
				"description": "",
				"mapped_fixed_ip_address": "raghul-kubetest 172.16.32.43",
				"pool": "Floating-IP",
				"status": "Active"
			},
			{
				"address": "172.10.15.100",
				"description": "",
				"mapped_fixed_ip_address": "HP-PCAI-Ubuntu-Server",
				"pool": "Automation_FloatingIP",
				"status": "Active"
			}
		],
		"meta": {
			"total": 12,
			"cache": {
				"last_updated": "2025-10-23T10:33:47.098832+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Floating IPs fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/floating-ips/associate/ports:
 *   get:
 *     summary: List Ports For Fip Association
 *     tags: [Network]
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/floating-ips/associate/ports', (req, res) => {
	res.json({
		"data": [
			{
				"port_id": "e28a24e2-3923-483a-ae81-ad3d4c67779c",
				"server_id": "a2135a59-7d05-4ae3-b0ca-fee9f2380ae0",
				"server_name": "aswini-test",
				"ip_address": "172.16.32.40",
				"label": "aswini-test: 172.16.32.40"
			},
			{
				"port_id": "cf2b8d41-d8b8-47da-826c-946b280b78b5",
				"server_id": "ac6764ee-94da-4e5f-a590-7731ba82d703",
				"server_name": "aswini-demo-2",
				"ip_address": "172.16.32.51",
				"label": "aswini-demo-2: 172.16.32.51"
			}
		],
		"status": {
			"code": 200,
			"message": "Ports fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/floating-ips/pools:
 *   get:
 *     summary: List External Network Pools
 *     tags: [Network]
 *     responses:
 *       200:
 *         description: Successful response
 */
router.get('/neutron/floating-ips/pools', (req, res) => {
	res.json({
		"data": [
			{
				"id": "836ad91f-0db9-4ebb-aec6-85a4c57370dd",
				"name": "octavia"
			},
			{
				"id": "6477ee3b-4e1e-4761-8e35-334221c092d6",
				"name": "test-trove-db-net"
			},
			{
				"id": "0c2fc235-4224-481f-83ec-6a248e7d490a",
				"name": "Magnum-Test"
			},
			{
				"id": "280022e5-fc2c-4beb-9e88-84d69b944a1a",
				"name": "External-API"
			},
			{
				"id": "864269cb-7aaa-4b3d-9f2c-ce1dc3567609",
				"name": "Test TF1"
			},
			{
				"id": "0755b084-da89-4beb-a3d7-17410b44d2d0",
				"name": "Floating-IP"
			}
		],
		"status": {
			"code": 200,
			"message": "External networks fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/floating-ips/allocate:
 *   post:
 *     summary: Allocate Floating Ip
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/floating-ips/allocate', (req, res) => {
	res.json({
		"data": {
			"address": "172.10.10.213"
		},
		"status": {
			"code": 200,
			"message": "Floating IP allocated successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/floating-ips/associate:
 *   post:
 *     summary: Associate Floating Ip By Address
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/floating-ips/associate', (req, res) => {
	const { floating_ip_address } = req.body;
	res.json({
		"data": {
			"address": floating_ip_address || "172.10.10.213"
		},
		"status": {
			"code": 200,
			"message": "Floating IP associated successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/floating-ips/disassociate:
 *   post:
 *     summary: Disassociate Floating Ip By Address
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/floating-ips/disassociate', (req, res) => {
	const { floating_ip_address } = req.body;
	res.json({
		"data": {
			"address": floating_ip_address || "172.10.10.213"
		},
		"status": {
			"code": 200,
			"message": "Floating IP disassociated successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/floating-ips/release:
 *   post:
 *     summary: Release Floating Ip
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/floating-ips/release', (req, res) => {
	const { floating_ip_address } = req.body;
	res.json({
		"data": {
			"address": floating_ip_address || "172.10.10.213"
		},
		"status": {
			"code": 200,
			"message": "Floating IP released successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/floating-ips/release/bulk:
 *   post:
 *     summary: Bulk Release Floating Ips
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/floating-ips/release/bulk', (req, res) => {
	const { floating_ip_addresses } = req.body;
	const count = floating_ip_addresses ? floating_ip_addresses.length : 2;
	res.json({
		"status": {
			"code": 200,
			"message": `Released ${count} floating IP(s)`
		},
		"error": null
	});
});

// Port API endpoints

/**
 * @swagger
 * /neutron/create_port:
 *   post:
 *     summary: Create Port
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/create_port', (req, res) => {
	const { name } = req.body;
	res.json({
		"data": {
			"id": "392cc966-a4b6-4f3a-ae5d-19a672a0c556",
			"name": name || "app-port"
		},
		"status": {
			"code": 200,
			"message": "Port created successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/edit_port/{port_id}:
 *   post:
 *     summary: Edit Port
 *     tags: [Network]
 *     parameters:
 *       - name: port_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/edit_port/:port_id', (req, res) => {
	const { name } = req.body;
	res.json({
		"data": {
			"id": req.params.port_id,
			"name": name || "app-test"
		},
		"status": {
			"code": 200,
			"message": "Port updated successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/port/{port_id}:
 *   delete:
 *     summary: Delete Port
 *     tags: [Network]
 *     parameters:
 *       - name: port_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successful response
 */
router.delete('/neutron/port/:port_id', (req, res) => {
	res.json({
		"status": {
			"code": 200,
			"message": "Port deleted successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/ports/delete:
 *   post:
 *     summary: Bulk Delete Ports
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/ports/delete', (req, res) => {
	const { port_ids } = req.body;
	const count = port_ids ? port_ids.length : 2;
	res.json({
		"status": {
			"code": 200,
			"message": `Deleted ${count} port(s)`
		},
		"error": null
	});
});

// Allowed Address Pairs API endpoints

/**
 * @swagger
 * /neutron/port/allowed_address_pair:
 *   post:
 *     summary: Add Allowed Address Pair
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/port/allowed_address_pair', (req, res) => {
	const { port_id, ip_address, mac_address } = req.body;
	res.json({
		"data": {
			"id": port_id || "b7e17898-39cd-4eca-8ec4-0cb1992af6b2",
			"name": "app-port",
			"allowed_address_pair": {
				"ip_address": ip_address || "172.12.10.93",
				"mac_address": mac_address || null
			}
		},
		"status": {
			"code": 200,
			"message": "Allowed address pair added successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/port/allowed_address_pair/delete:
 *   post:
 *     summary: Delete Allowed Address Pair
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/port/allowed_address_pair/delete', (req, res) => {
	const { port_id, ip_address, mac_address } = req.body;
	res.json({
		"data": {
			"id": port_id || "b7e17898-39cd-4eca-8ec4-0cb1992af6b2",
			"name": "app-port",
			"allowed_address_pair": {
				"ip_address": ip_address || "172.12.10.93",
				"mac_address": mac_address || null
			}
		},
		"status": {
			"code": 200,
			"message": "Allowed address pair deleted successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/port/allowed_address_pair/bulk_delete:
 *   post:
 *     summary: Bulk Delete Allowed Address Pairs
 *     tags: [Network]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Successful response
 */
router.post('/neutron/port/allowed_address_pair/bulk_delete', (req, res) => {
	const { pairs } = req.body;
	const count = pairs ? pairs.length : 2;
	res.json({
		"status": {
			"code": 200,
			"message": `Deleted ${count} allowed address pair(s)`
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/topology/routers/summary:
 *   get:
 *     summary: Topo Router Summary
 *     tags: [Network]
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
 *                       router_id:
 *                         type: string
 *                         title: Router Id
 *                       router_name:
 *                         type: string
 *                         title: Router Name
 *                       status:
 *                         type: string
 *                         nullable: true
 *                         title: Status
 *                       interfaces_attached:
 *                         type: integer
 *                         title: Interfaces Attached
 *                         default: 0
 *                     required: [router_id, router_name]
 *                 status:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                     message:
 *                       type: string
 *                 error:
 *                   type: string
 *                   nullable: true
 *               required: [data, status]
 *             example:
 *               data:
 *                 - router_id: "449192f6-7aeb-42c5-b310-61dfb2e8f9b3"
 *                   router_name: "devrouter1"
 *                   status: "Active"
 *                   interfaces_attached: 0
 *                 - router_id: "3b5ec87c-cb27-467c-88d3-b3f60e590fe5"
 *                   router_name: "Dev-Ext-Router"
 *                   status: "Active"
 *                   interfaces_attached: 1
 *               status:
 *                 code: 200
 *                 message: "Topology router summary fetched successfully"
 *               error: null
 */
router.get('/neutron/topology/routers/summary', (req, res) => {
	res.json({
		"data": [
			{
				"router_id": "449192f6-7aeb-42c5-b310-61dfb2e8f9b3",
				"router_name": "devrouter1",
				"status": "Active",
				"interfaces_attached": 0
			},
			{
				"router_id": "9c206c6b-d627-4059-bae7-c7ee25fffe4c",
				"router_name": "develop-router01",
				"status": "Active",
				"interfaces_attached": 0
			},
			{
				"router_id": "3b5ec87c-cb27-467c-88d3-b3f60e590fe5",
				"router_name": "Dev-Ext-Router",
				"status": "Active",
				"interfaces_attached": 1
			},
			{
				"router_id": "a25fde1e-a88e-4237-a3f9-1000ec813d66",
				"router_name": "Dev-SRX-Ext-Router",
				"status": "Active",
				"interfaces_attached": 1
			},
			{
				"router_id": "ff36b15b-c241-4e29-9896-d8d4d564f7bd",
				"router_name": "Dev_FloatIP_Router",
				"status": "Active",
				"interfaces_attached": 0
			},
			{
				"router_id": "2eb9f49c-ebd7-4779-9d54-ece2245c02f8",
				"router_name": "Dev_Router",
				"status": "Active",
				"interfaces_attached": 1
			}
		],
		"status": {
			"code": 200,
			"message": "Topology router summary fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/topology/networks/unlinked:
 *   get:
 *     summary: Topo Unlinked Networks
 *     tags: [Network]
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
 *                       id:
 *                         type: string
 *                         title: Id
 *                       name:
 *                         type: string
 *                         title: Name
 *                       status:
 *                         type: string
 *                         nullable: true
 *                         title: Status
 *                       shared:
 *                         type: boolean
 *                         nullable: true
 *                         title: Shared
 *                       external:
 *                         type: boolean
 *                         nullable: true
 *                         title: External
 *                     required: [id, name]
 *                 status:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                     message:
 *                       type: string
 *                 error:
 *                   type: string
 *                   nullable: true
 *               required: [data, status]
 *             example:
 *               data:
 *                 - id: "0b76d5d4-24c7-430c-82ae-dad66e867269"
 *                   name: "Netapp-TCSECP-Net"
 *                   status: "Active"
 *                   shared: true
 *                   external: false
 *                 - id: "dd4d3a12-c76e-436c-9bd2-9de7b2972f90"
 *                   name: "TEST-NW1"
 *                   status: "Active"
 *                   shared: true
 *                   external: false
 *               status:
 *                 code: 200
 *                 message: "Unlinked networks fetched successfully"
 *               error: null
 */
router.get('/neutron/topology/networks/unlinked', (req, res) => {
	res.json({
		"data": [
			{
				"id": "0b76d5d4-24c7-430c-82ae-dad66e867269",
				"name": "Netapp-TCSECP-Net",
				"status": "Active",
				"shared": true,
				"external": false
			},
			{
				"id": "dd4d3a12-c76e-436c-9bd2-9de7b2972f90",
				"name": "TEST-NW1",
				"status": "Active",
				"shared": true,
				"external": false
			},
			{
				"id": "45079ab3-0527-40fb-ac95-0ed26c110c15",
				"name": "Alpha4-L2-NW",
				"status": "Active",
				"shared": true,
				"external": false
			},
			{
				"id": "364c8893-a734-46a0-9a5f-68109a02e976",
				"name": "T-NW2",
				"status": "Active",
				"shared": true,
				"external": false
			},
			{
				"id": "4d85011f-c812-4a7b-8619-5b36872636f7",
				"name": "Tamtest",
				"status": "Active",
				"shared": true,
				"external": false
			},
			{
				"id": "e92a9a98-3b70-461c-88f8-ddeafd724aea",
				"name": "Alpha4-InfraServices",
				"status": "Active",
				"shared": true,
				"external": false
			},
			{
				"id": "29982ddb-82de-482f-a422-77686af998a2",
				"name": "FTD-STATE-TEST",
				"status": "Active",
				"shared": true,
				"external": false
			},
			{
				"id": "766682af-f666-4234-825a-b68e420a0767",
				"name": "test",
				"status": "Down",
				"shared": false,
				"external": false
			}
		],
		"status": {
			"code": 200,
			"message": "Unlinked networks fetched successfully"
		},
		"error": null
	});
});

/**
 * @swagger
 * /neutron/topology/routers/{router_id}/interfaces:
 *   get:
 *     summary: Topo Router Interfaces
 *     tags: [Network]
 *     parameters:
 *       - name: router_id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           title: Router Id
 *         description: Router ID
 *     responses:
 *       200:
 *         description: Successful Response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     router:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           title: Id
 *                         name:
 *                           type: string
 *                           title: Name
 *                         status:
 *                           type: string
 *                           nullable: true
 *                           title: Status
 *                         external_gateway_network:
 *                           type: string
 *                           nullable: true
 *                           title: External Gateway Network
 *                       required: [id, name]
 *                     interfaces:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           port_id:
 *                             type: string
 *                             title: Port Id
 *                           network_id:
 *                             type: string
 *                             title: Network Id
 *                           network_name:
 *                             type: string
 *                             title: Network Name
 *                           fixed_ips:
 *                             type: array
 *                             items:
 *                               type: string
 *                             title: Fixed Ips
 *                         required: [port_id, network_id, network_name]
 *                   required: [router]
 *                 status:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                     message:
 *                       type: string
 *                 error:
 *                   type: string
 *                   nullable: true
 *               required: [data, status]
 *             example:
 *               data:
 *                 router:
 *                   id: "3b5ec87c-cb27-467c-88d3-b3f60e590fe5"
 *                   name: "Dev-Ext-Router"
 *                   status: "Active"
 *                   external_gateway_network: null
 *                 interfaces:
 *                   - port_id: "78fe6c76-8e79-40bf-80c2-730fcbefeba5"
 *                     network_id: "e4197de0-826f-48bb-b96d-22f0622cffc7"
 *                     network_name: "dev-network"
 *                     fixed_ips: ["192.168.0.1"]
 *               status:
 *                 code: 200
 *                 message: "Router interfaces fetched successfully"
 *               error: null
 *       422:
 *         description: Validation Error
 */
router.get('/neutron/topology/routers/:router_id/interfaces', (req, res) => {
	const { router_id } = req.params;
	res.json({
		"data": {
			"router": {
				"id": router_id,
				"name": "Dev-Ext-Router",
				"status": "Active",
				"external_gateway_network": null
			},
			"interfaces": [
				{
					"port_id": "78fe6c76-8e79-40bf-80c2-730fcbefeba5",
					"network_id": "e4197de0-826f-48bb-b96d-22f0622cffc7",
					"network_name": "dev-network",
					"fixed_ips": ["192.168.0.1"]
				}
			]
		},
		"status": {
			"code": 200,
			"message": "Router interfaces fetched successfully"
		},
		"error": null
	});
});

module.exports = router;