const cors = require('cors');
const express = require('express');
const app = express();
const PORT = 8080;

// Whitelist localhost ports 7001 to 7005
const allowedOrigins = [
	'http://localhost:3000',
	'http://localhost:7000',
	'http://localhost:7001',
	'http://localhost:7002',
	'http://localhost:7003',
	'http://localhost:7004',
	'http://localhost:7005',
	'http://localhost:7006',
	'http://localhost:7301',
	'http://localhost:7401',
	'http://localhost:7501',
	'http://localhost:7601',
	'http://localhost:7701',
	'http://localhost:8000',
	'http://localhost:17001',
	'http://localhost:27001',
	'http://localhost:37001',
	'http://localhost:47001',
	'http://localhost:57001',
	'http://localhost:67001',
	'https://ecpgateway.tcsecp.com',
	'https://ecpportal.tcsecp.com'
];

const corsOptions = {
	origin: function (origin, callback) {
		if (!origin || allowedOrigins.includes(origin)) {
			callback(null, true);
		} else {
			callback(new Error('Not allowed by CORS'));
		}
	},
	methods: ['GET', 'POST', 'PUT', 'DELETE'],
	credentials: true
};

// Enable JSON body parsing for POST/PUT requests
app.use(express.json());
app.use(cors(corsOptions));

// Health endpoints
app.get('/healthz', (req, res) => {
	res.json({
		"ok": true
	});
});

app.get('/health/redis', (req, res) => {
	res.json({
		"redis": "ok"
	});
});

// Define a GET route for mock data
app.get('/neutron/networks', (req, res) => {
	res.json({
		"networks": [
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"aff3d50e-2a2e-480e-b12b-1757c5986170"
				],
				"fq_name": [
					"admin_domain",
					"TCSECP",
					"Netapp-TCSECP-Net"
				],
				"name": "Netapp-TCSECP-Net",
				"admin_state_up": true,
				"tenant_id": "74165428af504b0281cc69a25633b8d7",
				"created_at": "2022-05-25T17:55:20.300657",
				"updated_at": "2024-05-06T17:07:19.301532",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "74165428af504b0281cc69a25633b8d7",
				"subnet_ipam": [
					{
						"subnet_cidr": "172.16.32.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "0b76d5d4-24c7-430c-82ae-dad66e867269"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"SE-Grape",
					"TEST-NW1"
				],
				"name": "TEST-NW1",
				"admin_state_up": true,
				"tenant_id": "e2d3463841b3490782fc6c9ecbb4c864",
				"created_at": "2023-12-27T10:51:21.463159",
				"updated_at": "2024-04-30T07:51:54.204356",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "e2d3463841b3490782fc6c9ecbb4c864",
				"id": "dd4d3a12-c76e-436c-9bd2-9de7b2972f90"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"Alpha4-L2-NW"
				],
				"name": "Alpha4-L2-NW",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-11-28T10:13:06.411802",
				"updated_at": "2022-12-05T17:06:49.642394",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"id": "45079ab3-0527-40fb-ac95-0ed26c110c15"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"3564d97f-ac44-4ace-a377-6c55c1bdaa5b"
				],
				"fq_name": [
					"admin_domain",
					"TCSECP",
					"T-NW2"
				],
				"name": "T-NW2",
				"admin_state_up": true,
				"tenant_id": "74165428af504b0281cc69a25633b8d7",
				"created_at": "2024-01-30T08:58:13.180467",
				"updated_at": "2024-06-20T10:44:53.945271",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "74165428af504b0281cc69a25633b8d7",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.66.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "364c8893-a734-46a0-9a5f-68109a02e976",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"1494f284-8c59-4b00-84b4-5d98123c0b2c"
				],
				"fq_name": [
					"admin_domain",
					"admin",
					"Tamtest"
				],
				"name": "Tamtest",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2024-04-05T23:12:11.015932",
				"updated_at": "2024-04-05T23:34:56.413914",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.60.20.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "4d85011f-c812-4a7b-8619-5b36872636f7",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"Alpha4-InfraServices"
				],
				"name": "Alpha4-InfraServices",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-11-01T07:41:52.648916",
				"updated_at": "2024-08-29T14:39:32.069415",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"id": "e92a9a98-3b70-461c-88f8-ddeafd724aea"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"e325ae92-1d46-4e98-adce-d2de304c6e4c"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"FTD-STATE-TEST"
				],
				"name": "FTD-STATE-TEST",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-10-28T04:53:21.603774",
				"updated_at": "2022-10-28T04:53:21.856759",
				"mtu": 0,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.53.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "29982ddb-82de-482f-a422-77686af998a2",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [
					"8cb70ae4-b01e-4d1d-92ae-7d2acf4a5c9d"
				],
				"fq_name": [
					"service_domain",
					"services",
					"octavia"
				],
				"name": "octavia",
				"admin_state_up": true,
				"tenant_id": "2815f61d907a424d86503e5e94f2d27b",
				"created_at": "2022-05-11T07:49:56.009494",
				"tags": [
					"charm-octavia"
				],
				"updated_at": "2022-11-21T17:22:16.977514",
				"mtu": null,
				"port_security_enabled": true,
				"shared": false,
				"project_id": "2815f61d907a424d86503e5e94f2d27b",
				"subnet_ipam": [
					{
						"subnet_cidr": "192.168.96.0/20",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "836ad91f-0db9-4ebb-aec6-85a4c57370dd",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"Alpha4-NW-MGMT"
				],
				"name": "Alpha4-NW-MGMT",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-11-01T06:55:11.410614",
				"updated_at": "2024-03-15T10:55:19.368517",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"id": "7e26fe2d-4e1b-4f48-b72b-27c1d86b58a2"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"k8s-uma",
					"k8s-umasub"
				],
				"name": "k8s-umasub",
				"admin_state_up": true,
				"tenant_id": "520e444511f84a35b860379adfb3321d",
				"created_at": "2023-01-11T18:40:12.589914",
				"updated_at": "2023-01-16T16:26:19.327939",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "520e444511f84a35b860379adfb3321d",
				"id": "f014a61d-05e2-46c8-8393-e14eced619ea"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"9b01937f-1765-484e-818e-d871d1c19e21"
				],
				"fq_name": [
					"admin_domain",
					"TCSECP",
					"manila"
				],
				"name": "manila",
				"admin_state_up": true,
				"tenant_id": "74165428af504b0281cc69a25633b8d7",
				"created_at": "2022-07-06T08:55:49.687363",
				"updated_at": "2022-07-06T08:55:50.033236",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "74165428af504b0281cc69a25633b8d7",
				"subnet_ipam": [
					{
						"subnet_cidr": "192.168.10.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "a0002dfd-0da7-4785-93b4-27b8acbaffb3",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"75da4c53-7ea4-4311-987f-198ad84acd19"
				],
				"fq_name": [
					"admin_domain",
					"SE-Grape",
					"SB-Nw-1"
				],
				"name": "SB-Nw-1",
				"admin_state_up": true,
				"tenant_id": "e2d3463841b3490782fc6c9ecbb4c864",
				"created_at": "2023-12-08T22:06:17.340790",
				"updated_at": "2023-12-08T22:07:35.513467",
				"mtu": 0,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "e2d3463841b3490782fc6c9ecbb4c864",
				"subnet_ipam": [
					{
						"subnet_cidr": "192.168.0.0/27",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "68e3fe31-99cd-495a-af39-69fe3de53e7f",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"8110a4d7-f58b-49bc-9b90-1603a70c3288"
				],
				"fq_name": [
					"admin_domain",
					"SE-Grape",
					"SB-Nw-2"
				],
				"name": "SB-Nw-2",
				"admin_state_up": true,
				"tenant_id": "e2d3463841b3490782fc6c9ecbb4c864",
				"created_at": "2023-12-08T22:09:19.482947",
				"updated_at": "2023-12-08T22:09:19.752911",
				"mtu": 0,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "e2d3463841b3490782fc6c9ecbb4c864",
				"subnet_ipam": [
					{
						"subnet_cidr": "192.168.1.0/27",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "baba227f-8ede-4b55-8e4b-617899a3a99c",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"e0f35ba5-b725-4f90-a409-58d6cc6a8907"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"FTD-HA-TEST"
				],
				"name": "FTD-HA-TEST",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-10-28T04:52:38.104570",
				"updated_at": "2022-10-28T04:52:38.348097",
				"mtu": 0,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.52.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "33ec01a5-2501-4dc0-b284-3fda9c3cc1b9",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"admin",
					"Magnum-Test"
				],
				"name": "Magnum-Test",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2022-05-13T06:37:41.149182",
				"updated_at": "2024-08-16T11:18:59.930453",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"id": "0c2fc235-4224-481f-83ec-6a248e7d490a"
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"admin",
					"External-API"
				],
				"name": "External-API",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2022-04-14T10:20:13.485155",
				"updated_at": "2025-08-22T04:15:15.613760",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"id": "280022e5-fc2c-4beb-9e88-84d69b944a1a"
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [
					"02852734-ba37-47d3-b68a-0a660747b526"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"Test TF1"
				],
				"name": "Test TF1",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2023-07-19T07:06:06.573309",
				"updated_at": "2023-07-20T08:00:00.557567",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "172.17.13.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "864269cb-7aaa-4b3d-9f2c-ce1dc3567609"
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"admin",
					"Floating-IP"
				],
				"name": "Floating-IP",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2022-04-17T08:02:30.889738",
				"updated_at": "2025-08-21T13:32:20.042559",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"id": "0755b084-da89-4beb-a3d7-17410b44d2d0"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"k8s-alpha4-paas",
					"k8s-paas"
				],
				"name": "k8s-paas",
				"admin_state_up": true,
				"tenant_id": "1fb7c748755a4968bb3ac81e91689f17",
				"created_at": "2023-01-12T11:30:36.392865",
				"updated_at": "2023-01-12T11:31:53.905966",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "1fb7c748755a4968bb3ac81e91689f17",
				"id": "fd89306b-3c77-4512-b74d-8f03715e4bc1"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"20b34542-0133-4e5b-a770-d2904c784216"
				],
				"fq_name": [
					"Portal-Dev",
					"Portal-Dev",
					"DAR-TestNetwork"
				],
				"name": "DAR-TestNetwork",
				"admin_state_up": true,
				"tenant_id": "3c748645f70b4746b20857f8eb446a00",
				"created_at": "2025-09-03T11:26:58.492972",
				"updated_at": "2025-09-03T11:26:59.160634",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": false,
				"project_id": "3c748645f70b4746b20857f8eb446a00",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.10.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "93bfc3d9-b0bb-4887-9bfe-64344492831d",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"TCSECP",
					"TT-FLOAT"
				],
				"name": "TT-FLOAT",
				"admin_state_up": true,
				"tenant_id": "74165428af504b0281cc69a25633b8d7",
				"created_at": "2024-01-31T07:48:42.013611",
				"updated_at": "2024-01-31T07:48:42.013611",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "74165428af504b0281cc69a25633b8d7",
				"id": "3f7faf39-dd59-4150-8104-ecc48af604be"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"k8s-uma",
					"k8s-paas2"
				],
				"name": "k8s-paas2",
				"admin_state_up": true,
				"tenant_id": "520e444511f84a35b860379adfb3321d",
				"created_at": "2023-01-16T10:53:16.424855",
				"updated_at": "2023-01-16T17:53:48.796869",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "520e444511f84a35b860379adfb3321d",
				"id": "224c4fdc-72ce-4c0b-ba4e-bee34d2d2668"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"fa28d356-f544-4033-9b41-530f06bfddc1"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"FTD-MGMT-TEST"
				],
				"name": "FTD-MGMT-TEST",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-10-28T04:50:57.873418",
				"updated_at": "2025-02-10T17:23:15.073335",
				"mtu": 0,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.50.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "8a98de3f-e962-41ee-ba29-9eda11c4c5ec",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"VL_Test1"
				],
				"name": "VL_Test1",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2023-04-19T09:15:01.666401",
				"updated_at": "2023-09-11T14:55:04.752372",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"id": "e94e863e-c0c4-4564-8068-9c4233348137"
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"OVN-Preprod",
					"ovn-octavia-preprod"
				],
				"name": "ovn-octavia-preprod",
				"admin_state_up": true,
				"tenant_id": "78ee88c0f40c491ea6373500b57163a6",
				"created_at": "2024-11-12T10:17:14.625572",
				"updated_at": "2024-11-12T10:29:49.509516",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": false,
				"project_id": "78ee88c0f40c491ea6373500b57163a6",
				"id": "2986dabb-284a-414a-9215-5b1b65d69bca"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"d81291f3-d002-4d5a-a147-2d127e5e69de"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"FTD-DIAGNO-TEST"
				],
				"name": "FTD-DIAGNO-TEST",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-10-28T04:51:53.594827",
				"updated_at": "2022-11-29T08:03:34.311032",
				"mtu": 0,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.51.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "eca5b931-99fb-4ac0-b62b-901dbd739abe",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"9b2f06c2-7015-4611-8b02-2c5636757398"
				],
				"fq_name": [
					"admin_domain",
					"Citrix-POC",
					"Citrix-Net01"
				],
				"name": "Citrix-Net01",
				"admin_state_up": true,
				"tenant_id": "1f91e40a227a407aabb591d158f42922",
				"created_at": "2025-06-30T07:37:43.280410",
				"updated_at": "2025-06-30T07:37:43.954259",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "1f91e40a227a407aabb591d158f42922",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.50.50.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "c1e2e20b-643a-4cf4-a724-8f743c9db6bf",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"b65397c0-7598-4aa5-8dad-24dbc4c1810d"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"FTD-DMZ1-TEST"
				],
				"name": "FTD-DMZ1-TEST",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-10-28T04:54:04.180196",
				"updated_at": "2024-09-03T10:52:25.608530",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.54.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "5a633a91-16d9-4b72-9b66-17099a1dfbd6",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"OVN-Preprod",
					"ovn-external-api-preprod"
				],
				"name": "ovn-external-api-preprod",
				"admin_state_up": true,
				"tenant_id": "78ee88c0f40c491ea6373500b57163a6",
				"created_at": "2024-10-15T10:23:59.379041",
				"updated_at": "2025-07-22T20:38:02.196671",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": false,
				"project_id": "78ee88c0f40c491ea6373500b57163a6",
				"id": "5388b2a8-fe9a-4e65-8247-a9634775af16"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"53b30e2b-9a20-4036-a7dc-36230d5adf32"
				],
				"fq_name": [
					"admin_domain",
					"k8stest",
					"k8s-user"
				],
				"name": "k8s-user",
				"admin_state_up": true,
				"tenant_id": "f97c046e99e146fea19127de7f9c63df",
				"created_at": "2023-01-11T19:05:44.407419",
				"updated_at": "2023-01-11T19:05:44.768560",
				"mtu": 0,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "f97c046e99e146fea19127de7f9c63df",
				"subnet_ipam": [
					{
						"subnet_cidr": "192.168.122.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "6b447af7-0b46-4805-872c-44256d321a67",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"admin",
					"ovn-juju-external"
				],
				"name": "ovn-juju-external",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2024-02-08T19:49:37.372284",
				"updated_at": "2025-08-21T12:56:11.276598",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": false,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"id": "d9e3b0f2-5531-4802-9340-04b355a1e1ea"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"34a39f66-9362-4bf1-9f4e-00649a94ef04"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"User1_VM"
				],
				"name": "User1_VM",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-10-31T09:44:19.935573",
				"updated_at": "2024-12-20T15:56:01.222102",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.71.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "fffed412-5f5b-4b57-ade8-a6d456beaca9"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"1303b9bf-35df-414d-9283-eccfe1b62c9a"
				],
				"fq_name": [
					"admin_domain",
					"TCSECP",
					"T-NW1"
				],
				"name": "T-NW1",
				"admin_state_up": true,
				"tenant_id": "74165428af504b0281cc69a25633b8d7",
				"created_at": "2024-01-30T08:52:44.900785",
				"updated_at": "2024-02-06T06:43:18.523293",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "74165428af504b0281cc69a25633b8d7",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.65.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "bd3494ad-496d-4ede-a3b2-4b9ac98a58ae",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"admin",
					"ovn-juju-flat"
				],
				"name": "ovn-juju-flat",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2024-02-13T19:12:42.992949",
				"updated_at": "2025-08-21T12:47:42.936274",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": false,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"id": "cfce7380-c171-4fe8-bd9f-b8c0f36945ef"
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"admin",
					" Ironic-Provision-Network"
				],
				"name": "Ironic-Provision-Network",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2022-09-15T14:21:11.582894",
				"updated_at": "2025-08-19T12:45:12.526698",
				"mtu": null,
				"port_security_enabled": true,
				"shared": false,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"id": "b24ed4d6-33fc-4cea-abc2-fcd9103f2c76"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"Trunk-management"
				],
				"name": "Trunk-management",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-11-01T11:21:59.134681",
				"updated_at": "2022-11-01T13:08:39.772222",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"id": "8038b9f4-275c-4e3a-8c34-e0fd1ae9c7e4"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"08a09c79-6215-48f9-b52e-3a3ceed30162"
				],
				"fq_name": [
					"admin_domain",
					"alpha4ops",
					"veronica"
				],
				"name": "veronica",
				"admin_state_up": true,
				"tenant_id": "6167a755ad374e868ed78e7835d93b0c",
				"created_at": "2022-11-25T05:16:13.687844",
				"updated_at": "2023-01-05T07:47:52.437316",
				"mtu": 0,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "6167a755ad374e868ed78e7835d93b0c",
				"subnet_ipam": [
					{
						"subnet_cidr": "172.168.0.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "24125d08-6c93-467c-8cdf-175f6136047e",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"eebe853c-70bb-48f6-8edc-6bb8f92b181e"
				],
				"fq_name": [
					"admin_domain",
					"k8stest",
					"k8sinternal"
				],
				"name": "k8sinternal",
				"admin_state_up": true,
				"tenant_id": "f97c046e99e146fea19127de7f9c63df",
				"created_at": "2022-07-28T05:11:30.108402",
				"updated_at": "2025-04-01T13:19:09.824346",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "f97c046e99e146fea19127de7f9c63df",
				"subnet_ipam": [
					{
						"subnet_cidr": "192.168.45.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "532ebede-e9d0-4ec4-8bf1-abab1e8d786f",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"b61a6e6e-240b-4b89-8934-d5ceefcc3842"
				],
				"fq_name": [
					"admin_domain",
					"Citrix-POC",
					"Leostream-Network"
				],
				"name": "Leostream-Network",
				"admin_state_up": true,
				"tenant_id": "1f91e40a227a407aabb591d158f42922",
				"created_at": "2025-08-13T11:49:08.563621",
				"updated_at": "2025-09-24T10:34:49.782791",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "1f91e40a227a407aabb591d158f42922",
				"subnet_ipam": [
					{
						"subnet_cidr": "192.168.51.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "33dc6045-8e83-4d12-aa62-a67b5fbeeb5c",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"19c7c13b-e722-4fab-ab74-8d96bb6052b3"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"FTD-DMZ2-TEST"
				],
				"name": "FTD-DMZ2-TEST",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-10-28T04:54:43.631106",
				"updated_at": "2024-09-03T10:52:25.531033",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.55.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "5248c5b8-75aa-41ec-b869-9bd9f37a70da",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"k8s-alpha4-paas1",
					"k8s-paas1"
				],
				"name": "k8s-paas1",
				"admin_state_up": true,
				"tenant_id": "762036dde01043589a8d77d648e979fa",
				"created_at": "2023-01-12T11:44:36.529532",
				"updated_at": "2023-01-12T11:46:34.496275",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "762036dde01043589a8d77d648e979fa",
				"id": "01e70c14-a056-47c6-a886-9ca8800b5ec6"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"5e791c98-9dad-438d-aa74-7c8f4e32567d"
				],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"User 1 VM"
				],
				"name": "User 1 VM",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-10-27T12:30:52.689392",
				"updated_at": "2024-12-20T14:47:02.121007",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.70.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "59c838df-c341-4977-9bfa-dbe75156c759"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"admin",
					"Netapp-admin-Net02"
				],
				"name": "Netapp-admin-Net02",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2024-05-17T16:36:12.716243",
				"updated_at": "2025-08-22T04:31:57.727509",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"id": "9122318f-8484-44ec-be18-40530b8fa259"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"Alpha4-Network",
					"Alpha4-DMZ"
				],
				"name": "Alpha4-DMZ",
				"admin_state_up": true,
				"tenant_id": "53e926ea50be4eb48b0b39f7881cc657",
				"created_at": "2022-11-01T07:39:19.693708",
				"updated_at": "2025-02-11T14:18:30.562789",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "53e926ea50be4eb48b0b39f7881cc657",
				"id": "ecdcb993-47cb-42ab-bbbc-efa2dcb76897"
			},
			{
				"status": "ACTIVE",
				"router:external": false,
				"subnets": [
					"f1ad2240-54e8-467e-8487-e4c65ff8840d"
				],
				"fq_name": [
					"admin_domain",
					"admin",
					"admin-shared-nw01"
				],
				"name": "admin-shared-nw01",
				"admin_state_up": true,
				"tenant_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"created_at": "2022-07-06T09:55:14.977918",
				"updated_at": "2022-07-06T09:55:15.226024",
				"mtu": null,
				"port_security_enabled": true,
				"shared": true,
				"project_id": "8ffaa57bb28e4aabb764f0dba58f440e",
				"subnet_ipam": [
					{
						"subnet_cidr": "10.10.120.0/24",
						"ipam_fq_name": [
							"default-domain",
							"default-project",
							"default-network-ipam"
						]
					}
				],
				"id": "4afa8d9e-f0dc-4687-951a-ecc579199f94",
				"description": ""
			},
			{
				"status": "ACTIVE",
				"router:external": true,
				"subnets": [],
				"fq_name": [
					"admin_domain",
					"OVN-Preprod",
					"ovn-magnum-admin-preprod"
				],
				"name": "ovn-magnum-admin-preprod",
				"admin_state_up": true,
				"tenant_id": "78ee88c0f40c491ea6373500b57163a6",
				"created_at": "2025-01-17T13:58:20.218112",
				"updated_at": "2025-01-28T15:01:17.141865",
				"mtu": 1500,
				"port_security_enabled": true,
				"shared": false,
				"project_id": "78ee88c0f40c491ea6373500b57163a6",
				"id": "5b06cc96-67ce-4082-a182-ecdc57ea472f"
			}
		]
	});
});

app.post('/auth/login', (req, res) => {
	res.json({
		"data": [
			{
				"username": "1739052",
				"user_id": "5c5d0da8264b4f2ab4cdfeb1a2277ec5",
				"domain_id": "3a0fa4fc91064e6c8b3d30da6932e9ba",
				"projects": [
					{
						"id": "3c748645f70b4746b20857f8eb446a00",
						"name": "Portal-Dev",
						"domain_id": "3a0fa4fc91064e6c8b3d30da6932e9ba",
						"description": "",
						"enabled": true
					}
				],
				"auto_scoped": true,
				"selected_project": {
					"id": "3c748645f70b4746b20857f8eb446a00",
					"name": "Portal-Dev",
					"domain_id": "3a0fa4fc91064e6c8b3d30da6932e9ba",
					"description": "",
					"enabled": true
				},
				"auto_scope_reason": "ok",
				"default_project_id": "3c748645f70b4746b20857f8eb446a00",
				"preferred_project_name": null
			}
		],
		"status": {
			"code": 200,
			"message": "Logged In Successfully"
		},
		"error": null
	});
});

app.post('/auth/logout', (req, res) => {
	res.json({
		"data": [
			{
				"message": "Logged out"
			}
		],
		"status": {
			"code": 200,
			"message": "success"
		},
		"error": null
	});
});

app.get('/auth/projects', (req, res) => {
	res.json({
		"data": [
			{
				"projects": [
					{
						"id": "3c748645f70b4746b20857f8eb446a00",
						"name": "Portal-Dev",
						"domain_id": "3a0fa4fc91064e6c8b3d30da6932e9ba",
						"description": "",
						"enabled": true,
						"parent_id": "3a0fa4fc91064e6c8b3d30da6932e9ba",
						"is_domain": false,
						"tags": [],
						"options": {},
						"links": {
							"self": "https://keystone.tcsecp.com:5000/v3/projects/3c748645f70b4746b20857f8eb446a00"
						}
					}
				],
				"current_project_id": "3c748645f70b4746b20857f8eb446a00"
			}
		],
		"status": {
			"code": 200,
			"message": "success"
		},
		"error": null
	});
});

app.post('/auth/scope', (req, res) => {
	res.json({
		"data": [
			{
				"project_id": "3c748645f70b4746b20857f8eb446a00",
				"project_name": "Portal-Dev"
			}
		],
		"status": {
			"code": 200,
			"message": "success"
		},
		"error": null
	});
});

app.get('/auth/me', (req, res) => {
	res.json({
		"data": [
			{
				"username": "1739052",
				"domain_name": "portal-dev",
				"scoped": true,
				"project_id": "3c748645f70b4746b20857f8eb446a00",
				"project_name": "Portal-Dev",
				"roles": [
					"_member_",
					"load-balancer_member"
				],
				"last_seen": "2025-10-30T07:20:20.848390+00:00",
				"idle_seconds": 1200,
				"scoped_expires": "2025-10-31T07:18:43.000000Z",
				"unscoped_expires": "2025-10-31T07:18:43.000000Z",
				"server_now": "2025-10-30T07:20:20.848637+00:00"
			}
		],
		"status": {
			"code": 200,
			"message": "success"
		},
		"error": null
	});
});

app.post('/auth/touch', (req, res) => {
	res.json({
		"data": [
			{
				"ok": true,
				"idle_expires_at": "2025-10-30T07:40:48.774033+00:00",
				"scoped_expires": "2025-10-31T07:18:43.000000Z",
				"unscoped_expires": "2025-10-31T07:18:43.000000Z",
				"server_now": "2025-10-30T07:20:48.774033+00:00"
			}
		],
		"status": {
			"code": 200,
			"message": "success"
		},
		"error": null
	});
});

app.get('/auth/policy-check', (req, res) => {
	res.json({
		"data": [
			{
				"roles": [
					"_member_",
					"load-balancer_member"
				],
				"target": {
					"project_id": "3c748645f70b4746b20857f8eb446a00"
				},
				"allowed_rules_grouped": {
					"backup": [
						"get",
						"get_all"
					],
					"group": [
						"get",
						"get_all",
						"get_all_group_snapshots",
						"get_group_snapshot",
						"list_replication_targets"
					],
					"limits_extension": [
						"used_limits"
					],
					"message": [
						"get",
						"get_all"
					],
					"volume": [
						"attachment_create",
						"extend",
						"get",
						"get_all",
						"get_all_snapshots",
						"get_all_transfers",
						"get_snapshot",
						"get_snapshot_metadata",
						"get_transfer",
						"get_volume_metadata"
					],
					"volume_extension": [
						"quotas:show",
						"type_get",
						"type_get_all",
						"volume_type_access"
					]
				},
				"count": 24,
				"error": null
			}
		],
		"status": {
			"code": 200,
			"message": "Policy retrieved successfully"
		},
		"error": null
	});
});

app.post('/nova/servers', (req, res) => {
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

app.get('/nova/servers/:id', (req, res) => {
	const { id } = req.params;
	res.json({
		"data": [
			{
				"name": "DAR-VM1",
				"id": id,
				"description": "",
				"project_id": "3c748645f70b4746b20857f8eb446a00",
				"status": "Active",
				"locked": false,
				"availability_zone": "zone1",
				"created": "Sep. 3, 2025, 11:43 a.m.",
				"age": "1 month, 2 weeks",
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
						"ipv4": "10.10.10.3",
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
					"image_name": "TCSECP Ubuntu 18.04 LTS",
					"image_id": "550f4e04-0990-4a64-99fe-2c3a786d28d1"
				},
				"volumes": {
					"volumes": [
						"DAR-Volume1 on /dev/vdb",
						"4862dd81-3651-4e1c-b57b-6744999290e9 on /dev/vda"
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

app.get('/nova/servers/:id/interfaces', (req, res) => {
	const { id } = req.params;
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

app.get('/nova/servers/:id/console-log', (req, res) => {
	const { id } = req.params;
	const length = req.query.length ? parseInt(req.query.length, 10) : 35;
	res.json({
		"data": [
			{
				"instance_id": id,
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

app.get('/nova/servers/:id/console', (req, res) => {
	const { id } = req.params;
	res.json({
		"data": [
			{
				"instance_id": id,
				"type": "novnc",
				"protocol": "vnc",
				"url": "https://nova.tcsecp.com:6080/vnc_auto.html?path=%3Ftoken%3D03dfccb8-7d01-4870-b901-e602b703474e"
			}
		],
		"status": {
			"code": 200,
			"message": "Instance Console Fetched Successfully"
		},
		"error": null
	});
});

app.get('/nova/servers/:id/action-log', (req, res) => {
	const { id } = req.params;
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

app.get('/keypairs/keypairs', (req, res) => {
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
				"name": "test-x509",
				"type": "x509",
				"fingerprint": "83:83:ad:3c:4e:ca:2f:77:9d:7e:b8:78:5c:e0:8c:e6:98:ac:ae:f9",
				"public_key": "-----BEGIN CERTIFICATE-----\nMIIDQjCCAiqgAwIBAgIUTukeyeeKkNcu2cErgxqSw9pfkT8wDQYJKoZIhvcNAQEL\nBQAwKzEpMCcGA1UEAwwgNWM1ZDBkYTgyNjRiNGYyYWI0Y2RmZWIxYTIyNzdlYzUw\nHhcNMjUxMDIyMDgyNjA3WhcNMzUxMDIwMDgyNjA3WjArMSkwJwYDVQQDDCA1YzVk\nMGRhODI2NGI0ZjJhYjRjZGZlYjFhMjI3N2VjNTCCASIwDQYJKoZIhvcNAQEBBQAD\nggEPADCCAQoCggEBAOTYfhXsauKoaO2spd9Hn0NFVEV6aAp9Kv8Fb2/DKoZB2AlR\ncWH8C75ifxbPMnqku7wZKp9jDrEugqjz/HSJlVCQzEzAZDnSbvrUGWzwjnQSfrGs\nLg0E5EGDaefQAQPxrYC1zWaNVKp5xE6DrixdyIjuWbPXmICXZpUmLcKk0bEk88Ql\n8krQN+5gnnFK+0thJ1KGQyS8AHVO5JkD/B6Umncep/3yLvFn+AfBjy7KXp8AatgO\nsGq77JV5t7JLX72aS5BxXk33jZ9isSBIsNmGyluk12yd3mf+vE3ZAdtAgQVNlKG7\nRl/xq2vhzVWUzFxHdagOWhCqvjE6Tzla0JHbbekCAwEAAaNeMFwwEwYDVR0lBAww\nCgYIKwYBBQUHAwIwRQYDVR0RBD4wPKA6BgorBgEEAYI3FAIDoCwMKjVjNWQwZGE4\nMjY0YjRmMmFiNGNkZmViMWEyMjc3ZWM1QGxvY2FsaG9zdDANBgkqhkiG9w0BAQsF\nAAOCAQEAXjqHP7xdfjCfRUMNDKPYL+zpxhZhqS3P+HYXImOX3RTgiH/fr0k89qY1\nanLJEQGgkvk9DhHtZ/oV4qIURSmyoBdjZsM7LIVDBq96fxfETEtP452DgHQFexnl\nbkmAurWxOlLt5MgFQjxo4A7Au3AwmRZ/gNjR76zeeX1X/VRqG6SxVRogTN+3hKa8\np0oQ1+Zigc720Or81jU+9M8f2yax5dtcF5LzBUnrcI+pVAr4uVZLGscqm5ckSooW\n3P8VPqZqBCwdp3xjwggXdEbsdMNboCCEHMI7FFqArW8JR/Vz7uxdROH+nFD+l2M+\nTCzlW8qWNcCuF7QMTbHGNy0SsECeog==\n-----END CERTIFICATE-----\n"
			},
			{
				"name": "ubuntu-key",
				"type": "ssh",
				"fingerprint": "29:55:ce:7a:36:31:73:0b:b2:c0:4d:69:23:90:a9:1c",
				"public_key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQDECg0pn5a+eC/Y9AJggOm8VmAzaI/FwZBtatrGW7lJFoOjnSSVXCRxUOC9U3cGHKu720lTteVPsEhzT+0aUn5u95YUdwATeIQzPA5SvaXw6BFou1NY6h8ovWS1UhIfFQYSMr2qJXskJspuyPfjD5b8QjVAyGSwN3B/+WER92K/cXaDE9kOTjVEajARuRJYNdsjEWJont+PCVhBnGT0Pcwey2XkJyOp+RYSviRKJPkYVEm/nrfzvgQtP8PAUr2FbfwBHbccjoUIaqdAfNCFw1+V5ha2s+Uv4TH2zFAJTAJ+nCLUSHyj/rO77HYYmFUd9Op9mCPJWBTJkOK9Dp0wuGdV Generated-by-Nova"
			},
			{
				"name": "windows-key",
				"type": "ssh",
				"fingerprint": "8d:dd:37:5b:40:b5:35:02:37:f5:2b:c3:b8:75:17:43",
				"public_key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQCcuoKTtTB4Ftqm/NznO7/NicDxeNZfCQXeZKza4NqiAOZDc14/dyps1wZhVRyW+3Xl5jIMeGYTNFnUY3PuZQfl/2le282r0UtI777+GpiHvnJ1+ryQgkBPbckaDQG9Abw/3xF834mlNhakbKILnBaaddpR4Cbc9+wGuMPUlctNHISGmXvfM+B9iFQGzM0p/Hz1GItCFzBYPysIOevhzPxiADToeC82b+TshluoHM5b9xBdRLJ41jFqHJub2CqS67/A3/MWJ3MUd7IJ8WIyIc7G3cGhSpIb9VHaL64qViO6zjQ+XJ6oJ6uWXsCCgzaaSY3IqUqreREU/ZpKFpzeE3CH Generated-by-Nova"
			}
		],
		"meta": {
			"total": 6,
			"cache": {
				"last_updated": "2025-10-22T08:27:03.477592+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Keypairs Fetched Successfully"
		},
		"error": null
	});
});

app.get('/keypairs/:keyname', (req, res) => {
	const { keyname } = req.params;
	res.json({
		"data": [
			{
				"id": "124",
				"name": keyname,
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

/*
Create key pair sample request below
curl -X 'POST' \
  'https://ecpgateway.tcsecp.com/keypairs/create_keypair' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
  "name": "api-key",
  "type": "ssh",
  "public_key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQDXxsTuOliuhUwtF+4AxRChQQ6zDR/U3uMZAKdtZQwdmvSivwSSG7lMuRZ8KzxsL3R7D13urm8su2OyU/1eTLZuLCdbhCLDA5J7bVBBW5TyqdEu6RKzsZw6fRazukGJ6Bi7Alv/Lew6zF6K018xRLONt0fug97z98DBr7tVx6kdT4gIW7F9U66f5BjRZS1uuaVZOIgiOkAF1IJcZn1cj4Nkg4Tb7CCwG64Dfd150TI0j2f56WqHRxedEPfU7kuxriYc8v+DMiTfbkNhEYZFqfbX1Lm78JDXaqv/w9qPr7//UmCG6gawN0FPdraGkSvrwNxhb7ldj0TQOdEHjL2QvAdd Generated-by-Neeraj"
}
*/
app.post('/keypairs/create_keypair', (req, res) => {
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

app.delete('/keypairs/:name', (req, res) => {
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

app.get('/server_group/server_groups', (req, res) => {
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

app.get('/server_group/policy', (req, res) => {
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

app.get('/server_group/:group_id', (req, res) => {
	const { group_id } = req.params;
	res.json({
		"data": [
			{
				"instance_id": "fef8eb9a-27c8-410e-bc85-1de2a17fee26",
				"instance_name": "DAR-VM2"
			}
		],
		"status": {
			"code": 200,
			"message": "Server Group Members Fetched Successfully"
		},
		"error": null
	});
});

/*
Sample request for create server group
curl -X 'POST' \
  'https://ecpgateway.tcsecp.com/server_group/create_servergroup' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
  "name": "test-group",
  "policy": "affinity"
}'
*/
app.post('/server_group/create_servergroup', (req, res) => {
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

app.delete('/server-groups/:server_group_id', (req, res) => {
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

app.get('/glance/images', (req, res) => {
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
				"id": "b848175d-4653-4c1c-933e-86df04218ab0",
				"name": "CPO-VA-2022A",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "RAW",
				"size": "18.59 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 29, 2022 11:13:31 AM"
			},
			{
				"id": "535b5e8e-22f3-4056-b967-f21009a4f664",
				"name": "manila-service-image",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "798 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jul 26, 2022 09:22:53 PM"
			},
			{
				"id": "a2c26593-7207-476a-9329-c5fd2fd1fe41",
				"name": "vqfx-20.2R1.10-re-qemu-qcow2",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "644 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Feb 28, 2023 08:55:43 PM"
			},
			{
				"id": "8027e84f-ac4d-4f90-b612-1b29d83bf09c",
				"name": "win2019",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "15.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "May 31, 2023 07:30:02 PM"
			},
			{
				"id": "fe42c60e-e28f-4670-8b83-fd046cac2b62",
				"name": "ASA9.12",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "Yes",
				"disk_format": "QCOW2",
				"size": "189 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Nov 29, 2022 12:00:00 PM"
			},
			{
				"id": "c0bba0bf-7b5d-467a-9f6d-f57b85efd174",
				"name": "deploy-vmlinuz",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "AKI",
				"size": "13 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 31, 2022 07:20:25 PM"
			},
			{
				"id": "ed203057-e0e3-4a61-b8f8-065949dc1c3c",
				"name": "deploy-initrd",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ARI",
				"size": "700 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 31, 2022 07:20:42 PM"
			},
			{
				"id": "6500ef88-1638-40d5-851e-96f3953de8b5",
				"name": "deploy-centos8-vmlinuz",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "Yes",
				"disk_format": "AKI",
				"size": "10 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 23, 2022 02:32:48 PM"
			},
			{
				"id": "90ba6138-9f97-4b4b-87ca-d740b7ac82c7",
				"name": "deploy-centos8-initrd",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ARI",
				"size": "409 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 31, 2022 07:53:09 PM"
			},
			{
				"id": "01698909-0c5c-4239-a835-446ed0e690f8",
				"name": "deploy-custom-vmlinuz",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "AKI",
				"size": "7 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 31, 2022 08:38:07 PM"
			},
			{
				"id": "89fcbef0-5a3e-4499-9e33-4c1b231d3b5b",
				"name": "deploy-custom-initrd",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ARI",
				"size": "259 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 31, 2022 08:38:56 PM"
			},
			{
				"id": "a5907b8a-6bae-404e-822b-e7119b4578ae",
				"name": "deploy-tls-custom-initrd",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ARI",
				"size": "259 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Nov 02, 2022 02:51:50 PM"
			},
			{
				"id": "63c2aa47-086d-4b5f-85bc-aad3b175620b",
				"name": "deploy-tls-custom-vmlinuz",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "AKI",
				"size": "7 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Nov 02, 2022 02:52:01 PM"
			},
			{
				"id": "00fbc6b6-397c-430f-a6f9-e2cd18fef0d5",
				"name": "ubunturoot",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.01 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 30, 2025 12:40:17 PM"
			},
			{
				"id": "f0fdecd4-5b9f-48b1-bad3-bda222517287",
				"name": "bm-win2k19",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "9.14 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Nov 18, 2022 12:38:43 PM"
			},
			{
				"id": "b7283bbf-f304-4416-a64a-4970f685fb2a",
				"name": "VPX 13.0",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.40 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Nov 22, 2022 11:42:49 AM"
			},
			{
				"id": "5fd7dfad-df65-4c32-af92-e84bbb2752c2",
				"name": "TCSECP-UBUNTU-22.04-BM",
				"type": "Image",
				"os_type": "ubuntu",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "636 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Mar 06, 2025 04:15:41 PM"
			},
			{
				"id": "b68c7dac-1b1d-4b29-b393-7646ddd5d623",
				"name": "hp-deploy-vmlinuz",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "AKI",
				"size": "7 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 05, 2022 05:39:12 PM"
			},
			{
				"id": "7d94b021-a275-472b-80d0-c0c0c1567060",
				"name": "hp-deploy-initrd",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ARI",
				"size": "307 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 05, 2022 05:40:25 PM"
			},
			{
				"id": "fb02d898-5774-4802-8203-2cf5924fe152",
				"name": "fedoranew37",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.48 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 12, 2022 11:50:49 AM"
			},
			{
				"id": "1b341ccc-b363-4e05-b654-82a0dfcf63ce",
				"name": "magnumimagef32",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "3.72 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 21, 2022 03:04:23 PM"
			},
			{
				"id": "33db0dda-7e68-4759-9bed-7377903dedf5",
				"name": "Zabbix-6.0",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.16 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 23, 2022 03:21:18 PM"
			},
			{
				"id": "9f9cb1cc-d69e-470a-a27d-08f206c47ebe",
				"name": "fedora37-new",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.45 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 29, 2022 09:59:14 AM"
			},
			{
				"id": "e8d89e9d-5e9a-4615-9cf2-ce89c6ccf952",
				"name": "custom-centos-initrd",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ARI",
				"size": "9 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jan 02, 2023 10:40:30 AM"
			},
			{
				"id": "5c8693ad-5b5b-42d4-9b0f-c4f9adf58231",
				"name": "TCSECP-ORACLE-LINUX-7-BM",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "692 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jan 06, 2023 06:11:41 PM"
			},
			{
				"id": "7f77a605-26cd-4c29-a2d9-22aa548f375f",
				"name": "TCSECP-ORACLE-LINUX-8-BM",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "872 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jan 06, 2023 06:17:12 PM"
			},
			{
				"id": "414ae6ef-8159-4f6a-b52a-142c78e72403",
				"name": "TCSECP-ORACLE-LINUX-9-BM",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "514 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jan 06, 2023 06:17:26 PM"
			},
			{
				"id": "9e75e997-e873-49cf-9f4c-8475f27ac87a",
				"name": "TCSECP-Microsoft-Windows-Server-2019-Datacenter-Edition-BM-UEFI",
				"type": "Image",
				"os_type": "windows",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "9.12 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 09, 2023 07:01:03 PM"
			},
			{
				"id": "ebcd4df5-243c-491c-b6c2-5ca7dd7bbd25",
				"name": "vqfx-20.2R1-2019010209-pfe-qemu",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "728 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Feb 28, 2023 08:49:55 PM"
			},
			{
				"id": "1916c4e1-b72f-4f44-9703-24f2308518a0",
				"name": "auto-sync/ubuntu-trusty-14.04-amd64-server-20191107-disk1.img",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "253 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Mar 30, 2023 02:33:15 PM"
			},
			{
				"id": "fa2afac9-bdf1-40c1-87a7-a688d1672d26",
				"name": "auto-sync/ubuntu-xenial-16.04-amd64-server-20211001-disk1.img",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "301 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Mar 30, 2023 02:33:32 PM"
			},
			{
				"id": "51b72d6c-0081-4f6f-886c-20723ec679c7",
				"name": "fedora38_new",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.53 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "May 15, 2023 11:58:52 AM"
			},
			{
				"id": "db6af4c2-8c79-4858-841f-3f92d7c0cd65",
				"name": "auto-sync/ubuntu-bionic-18.04-amd64-server-20230607-disk1.img",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "387 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 08, 2023 06:25:43 AM"
			},
			{
				"id": "68a69846-19b2-46c9-9452-1d2e42e2762f",
				"name": "docke_repo_paas",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "14.80 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 12, 2023 11:23:24 AM"
			},
			{
				"id": "06c39038-59ec-469a-95f7-6c64f7439633",
				"name": "TCSECP-Microsoft-Windows-Server-2008-R2-Enterprise-Edition",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "15.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 28, 2023 02:20:51 PM"
			},
			{
				"id": "e05a9571-15d4-497c-9ca9-7d994e104603",
				"name": "TCSECP-Microsoft-Windows-Server-2012-R2-Standard-Edition",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "15.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Feb 21, 2024 10:16:25 AM"
			},
			{
				"id": "b18c2394-bbb9-4efe-bf42-8184a8bb7a02",
				"name": "TCSECP-Microsoft-Windows-Server-2019-Standard-Edition",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "15.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "May 29, 2025 07:50:23 AM"
			},
			{
				"id": "c3a739ee-df37-4221-983d-6e487b53eba1",
				"name": "TCSECP-Microsoft-Windows-Server-2016-Standard-Edition",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "15.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "May 27, 2025 07:03:47 PM"
			},
			{
				"id": "0be66f1b-9e2b-4e5d-b584-6aae9aace82b",
				"name": "TCSECP-Microsoft-Windows-Server-2008-R2-Standard-Edition",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "15.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 12, 2024 03:38:53 PM"
			},
			{
				"id": "1db18812-92b5-4315-8ad8-22418293d271",
				"name": "TCSECP-Microsoft-Windows-Server-2016-Datacenter-Edition",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "15.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 28, 2023 08:50:29 PM"
			},
			{
				"id": "9af39b79-b7bd-4896-ba4c-9d1ac4b3ff9f",
				"name": "TCSECP Microsoft Windows Server 2022 Standard Edition",
				"type": "Image",
				"os_type": "windows",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "18.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Mar 26, 2024 11:17:17 AM"
			},
			{
				"id": "5e25910e-5f87-4f7f-a340-6d9306f94ad8",
				"name": "TCSECP Red Hat Enterprise Linux 7.4",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "504 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:52:37 PM"
			},
			{
				"id": "c491d1e2-5373-4716-a256-b22017a4a95b",
				"name": "TCSECP Red Hat Enterprise Linux 7.5",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "660 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:53:26 PM"
			},
			{
				"id": "3d7ce794-dd76-43aa-9493-568f9d0dcdc1",
				"name": "TCSECP Red Hat Enterprise Linux 7.6",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "658 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:53:58 PM"
			},
			{
				"id": "a81c3999-ac60-402b-b466-f6d578a9164f",
				"name": "TCSECP Red Hat Enterprise Linux 7.7",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "721 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:54:45 PM"
			},
			{
				"id": "520cf710-3322-447a-94d5-7e5c7512d056",
				"name": "TCSECP Red Hat Enterprise Linux 7.8",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "792 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:56:28 PM"
			},
			{
				"id": "e76a42a1-c8ca-42fd-96ba-a1944338c982",
				"name": "TCSECP Red Hat Enterprise Linux 7.9",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "785 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:57:06 PM"
			},
			{
				"id": "1092362e-fd1c-4460-a7af-0cbf90899726",
				"name": "TCSECP Red Hat Enterprise Linux 8.0",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "704 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:57:40 PM"
			},
			{
				"id": "0688a4cd-2141-4828-b2dd-613b85edf660",
				"name": "TCSECP Red Hat Enterprise Linux 8.1",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "765 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:58:20 PM"
			},
			{
				"id": "ba94be12-6a3d-4900-938d-381255e9241f",
				"name": "TCSECP Red Hat Enterprise Linux 8.2",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.11 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 07:59:24 PM"
			},
			{
				"id": "3e4e045c-6dee-40e7-b3d9-dcffc463a2b1",
				"name": "TCSECP Red Hat Enterprise Linux 8.3",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.22 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 08:01:07 PM"
			},
			{
				"id": "b9500eb1-806e-477d-b907-2b0ac62b56b5",
				"name": "TCSECP Red Hat Enterprise Linux 8.8",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "884 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 08:01:43 PM"
			},
			{
				"id": "647f59fa-64d7-4a5d-81e9-6f1bfaa1e4ea",
				"name": "TCSECP SUSE Linux Enterprise Server 15",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "255 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 08:03:36 PM"
			},
			{
				"id": "4122e660-6702-4024-b538-4892cc83746a",
				"name": "TCSECP SUSE Linux Enterprise Server 15 SP1",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "227 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 08:04:13 PM"
			},
			{
				"id": "1f2a8332-fe65-4ca2-b0cd-ceb812bb0915",
				"name": "TCSECP SUSE Linux Enterprise Server 15 SP2",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "222 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 08:04:59 PM"
			},
			{
				"id": "0022eee1-4b68-4b59-a5d1-06210e2d9f9c",
				"name": "TCSECP Microsoft Windows Server 2022 Datacenter Edition",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "18.00 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 18, 2023 08:14:15 PM"
			},
			{
				"id": "b0c68c5c-ac3c-4256-9207-6e3ebc80e2ee",
				"name": "TCSECP Ubuntu 20.04 LTS",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "611 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 19, 2023 04:40:11 PM"
			},
			{
				"id": "37c24452-d683-4080-996c-4625bd50f7e9",
				"name": "TCSECP Ubuntu 22.04 LTS",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "640 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 14, 2025 12:13:31 PM"
			},
			{
				"id": "550f4e04-0990-4a64-99fe-2c3a786d28d1",
				"name": "TCSECP Ubuntu 18.04 LTS",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "387 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Sep 19, 2023 04:49:48 PM"
			},
			{
				"id": "b18147c5-b316-4ba6-9779-f2b1c4433327",
				"name": "ubuntu20.04-dev-root",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "2.42 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Nov 09, 2024 03:01:14 PM"
			},
			{
				"id": "e21f22a1-15bc-4415-9925-8b1fbe1241ee",
				"name": "Centos-8",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "Yes",
				"disk_format": "QCOW2",
				"size": "1.09 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Feb 09, 2024 10:01:03 AM"
			},
			{
				"id": "17117dd8-1e96-46ab-8e0b-4feadca850e4",
				"name": "fedora-coreos-35.20220116.3.0-openstack.x86_64",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.49 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Feb 19, 2024 05:35:15 PM"
			},
			{
				"id": "a355c744-e487-4f5e-85a9-8c9488d4c262",
				"name": "fedora-coreos-37.20230322.3.0-openstack.x86_64",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.51 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Feb 19, 2024 05:35:57 PM"
			},
			{
				"id": "e45fbb23-7aff-4271-9cbe-a66690594e77",
				"name": "fedora-coreos-38.20230806.3.0-openstack.x86_64",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.54 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Feb 19, 2024 05:36:28 PM"
			},
			{
				"id": "be1652ed-8023-47e1-adf3-ae2845a8b6f7",
				"name": "harvester-v1.3.0-amd64.iso",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ISO",
				"size": "5.40 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Apr 02, 2024 06:16:18 PM"
			},
			{
				"id": "cfa37f1e-887a-4be1-941b-b95c5a7d891b",
				"name": "ubuntu22.04-dev-root",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "934 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Nov 24, 2024 04:12:21 PM"
			},
			{
				"id": "4c7a6682-b697-4039-a277-3d15f0d980dc",
				"name": "onetouch",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ISO",
				"size": "889 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "May 08, 2024 10:13:23 AM"
			},
			{
				"id": "4ed32382-697a-45da-bb6d-2a306b25d3ec",
				"name": "OneTouch-New",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ISO",
				"size": "894 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "May 09, 2024 12:16:32 PM"
			},
			{
				"id": "fb32a651-6f6b-4f39-97c7-db42c23542f9",
				"name": "TCSECP Red Hat Enterprise Linux 9.4",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "913 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 12, 2024 02:58:06 PM"
			},
			{
				"id": "b8bdd614-4c24-4673-a8ca-16885bfa0407",
				"name": "TCSECP Red Hat Enterprise Linux 9.3",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "818 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 12, 2024 03:11:35 PM"
			},
			{
				"id": "cf3ad3e4-7088-451c-89f0-0db73e4a6b2c",
				"name": "onetouch_linux",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ISO",
				"size": "1.38 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 28, 2024 10:11:30 AM"
			},
			{
				"id": "641c5712-c9fe-4f93-b252-0cb057363b12",
				"name": "Apstra",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "4.62 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 04, 2024 10:56:49 AM"
			},
			{
				"id": "691310d1-64c2-4b31-9251-e96e60a7e044",
				"name": "Juniper_Apstra",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "4.70 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 09, 2024 08:16:23 AM"
			},
			{
				"id": "c27ee8a6-740f-40b0-8c32-71c6bfe4cc07",
				"name": "VPX-14.1",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "854 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 18, 2024 07:53:38 AM"
			},
			{
				"id": "cdf977a1-8861-4990-be1c-c58de14d0d95",
				"name": "Kali-linux-2024.4",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "13.86 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Dec 19, 2024 09:58:21 AM"
			},
			{
				"id": "f1699d85-f5b2-487f-b2ae-638269f74d8f",
				"name": "jammy-root-pwd",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "638 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Mar 04, 2025 01:06:44 PM"
			},
			{
				"id": "8ce24766-8c72-4049-b4d5-ecb486d95967",
				"name": "TCSECP-UBUNTU-2204-BM-WHOLE-DISK-PWD",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.40 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Mar 09, 2025 09:49:23 PM"
			},
			{
				"id": "1616bc24-d9ea-4e2a-af2d-05d43655fedb",
				"name": "windows10",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "ISO",
				"size": "4.48 GB",
				"min_disk": "4",
				"min_ram": "512",
				"updated_at": "Mar 17, 2025 10:37:41 AM"
			},
			{
				"id": "fcc4ff42-0c9c-4e2b-a072-f66d259f088f",
				"name": "TCSECP-UBUNTU-2204-BM-WD-PWD-1903",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "1.40 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Mar 19, 2025 11:36:57 AM"
			},
			{
				"id": "3b3e6477-0765-4a5c-b21c-3685dcdf41a0",
				"name": "Zabbix-Image-golden",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "0 B",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "May 09, 2025 09:55:09 AM"
			},
			{
				"id": "d2faf93d-15e8-40b6-83b5-15529255c690",
				"name": "TCSECP-Windows-2022-DC-UEFI",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "8.07 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 11, 2025 11:03:25 AM"
			},
			{
				"id": "0badd72b-7af2-4ba1-90bb-ca83f1a9872a",
				"name": "TCSECP-Windows-2019-DC-UEFI",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "8.22 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 11, 2025 07:28:31 PM"
			},
			{
				"id": "9313b197-0387-431d-be0b-2fe8a4368829",
				"name": "auto-sync/ubuntu-focal-20.04-amd64-server-20250624-disk1.img",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "618 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Jun 26, 2025 06:25:51 AM"
			},
			{
				"id": "8aad607e-31d7-422b-b8c2-205832af4f30",
				"name": "redhat9root",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "913 MB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 21, 2025 08:09:49 AM"
			},
			{
				"id": "3059b890-a7a3-4b77-939a-948519a500f7",
				"name": "windows-11",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "5.42 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 22, 2025 08:03:11 AM"
			},
			{
				"id": "be3304e1-ea1e-4c82-9290-417a84e878b5",
				"name": "windows11-pro",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "9.70 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 25, 2025 09:31:04 AM"
			},
			{
				"id": "37c96b96-a909-4c63-8c56-cc43b9cc3d7f",
				"name": "windows11-pro-bios",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "9.78 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 25, 2025 04:45:02 PM"
			},
			{
				"id": "b87785ec-1914-40cc-b2ea-823c7e599d85",
				"name": "TCSECP-Microsoft-Windows-Server-2025-Standard-Edition",
				"type": "Image",
				"os_type": "windows",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "10.13 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 26, 2025 02:47:50 PM"
			},
			{
				"id": "5b1a28f6-4c29-403e-9714-fd8259843c90",
				"name": "windows-10-pro",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "19.40 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Aug 28, 2025 11:37:32 AM"
			},
			{
				"id": "e4b5f7e5-3e6b-4131-a5ff-9c18d50e8fd2",
				"name": "LEOSTREAM-2019",
				"type": "Image",
				"os_type": "windows",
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
				"id": "2c1b7cde-271f-45fe-a733-c739e2365618",
				"name": "DAR-VM1-Snapshot",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Private",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "0 B",
				"min_disk": "10",
				"min_ram": "0",
				"updated_at": "Oct 07, 2025 09:01:53 AM"
			},
			{
				"id": "e0599047-4ae3-44b3-972a-79b7b75f69f8",
				"name": "trove-zed-guest-ubuntu-focal-v2",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "2.85 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 14, 2025 10:06:49 AM"
			},
			{
				"id": "fc11137d-f7af-4fda-86e8-ffc0a6d6edc9",
				"name": "trove-focal",
				"type": "Image",
				"os_type": "-",
				"status": "Active",
				"visibility": "Public",
				"protected": "No",
				"disk_format": "QCOW2",
				"size": "2.85 GB",
				"min_disk": "0",
				"min_ram": "0",
				"updated_at": "Oct 27, 2025 08:16:44 AM"
			}
		],
		"meta": {
			"total": 96,
			"cache": {
				"last_updated": "2025-11-20T04:45:26.267784+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Images Fetched Successfully"
		},
		"error": null
	});
});

app.get('/glance/:image_id', (req, res) => {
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

app.get('/glance/images/os_type_summary', (req, res) => {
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

app.post('/cinder/volumes', (req, res) => {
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

app.get('/cinder/volumes/:volume_id', (req, res) => {
	const { volume_id } = req.params;
	res.json({
		"data": {
			"name": volume_id,
			"id": volume_id,
			"description": "-",
			"project_id": "3c748645f70b4746b20857f8eb446a00",
			"status": "In-use",
			"group": null,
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
				}
			],
			"volume_source": {
				"type": "Image",
				"name": "bm-win2k19",
				"id": "f0fdecd4-5b9f-48b1-bad3-bda222517287"
			},
			"metadata": null,
			"snapshots": []
		},
		"status": {
			"code": 200,
			"message": "Volume Detail Fetched Successfully"
		},
		"error": null
	});
});

app.get('/cinder/volume_snapshots', (req, res) => {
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

app.get('/cinder/volume_snapshots/:snapshot_id', (req, res) => {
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

app.get('/cinder/containers', (req, res) => {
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

app.get('/cinder/containers/:container', (req, res) => {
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

app.delete('/cinder/containers/:container', (req, res) => {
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

app.post('/cinder/container/create_container', (req, res) => {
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

app.post('/cinder/containers/:container/folders', (req, res) => {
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

app.post('/cinder/containers/:container/upload', (req, res) => {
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

app.delete('/cinder/containers/:container/objects/:name', (req, res) => {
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

app.post('/cinder/containers/:container/objects/:name/edit', (req, res) => {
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

app.post('/cinder/containers/:container/objects/:name/copy', (req, res) => {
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

app.get('/cinder/containers/:container/objects/:name/download', (req, res) => {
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

app.get('/cinder/object_store/summary', (req, res) => {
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

app.get('/cinder/groups', (req, res) => {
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

app.get('/cinder/groups/:group_id', (req, res) => {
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

app.get('/cinder/group_snapshots', (req, res) => {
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

app.get('/cinder/group_snapshots/:group_snapshot_id', (req, res) => {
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

app.get('/cinder/group_types', (req, res) => {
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
app.post('/cinder/groups/create_group', (req, res) => {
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
app.post('/cinder/groups/:group_id/create_group_snapshot', (req, res) => {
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
app.post('/cinder/groups/:group_id/edit_group', (req, res) => {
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
app.post('/cinder/groups/clone_group', (req, res) => {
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
app.post('/cinder/groups/:group_id/manage_volumes', (req, res) => {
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
 * 
 */
app.post('/cinder/groups/:group_id/remove_all_volumes', (req, res) => {
  const { group_id } = req.params;
  res.json({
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

app.delete('/cinder/groups/:group_id', (req, res) => {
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

app.delete('/cinder/group_snapshots/:group_snapshot_id', (req, res) => {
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
app.post('/cinder/group_snapshots/create_group', (req, res) => {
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

app.get("/clusters/clusters", (req, res) => {
  res.json({
    data: [
      {
        name: "test",
        id: "0f5348b5-74f2-4db0-ad0d-e09fe7a34dab",
        status: "CREATE_FAILED",
        master_count: 1,
        node_count: 1,
        keypair: "test",
      },
    ],
    meta: {
      total: 1,
      cache: {
        last_updated: "2025-11-24T09:28:32.885427+00:00",
      },
    },
    status: {
      code: 200,
      message: "Clusters fetched successfully",
    },
    error: null,
  });
});

app.get("/clusters/cluster/:id", (req, res) => {
  const { id } = req.params;

  res.json({
    data: {
      cluster_template: {
        cluster_name: "test",
        name: "k8s-calico-cinder-auto-health-largef-hyperkube_local_contanderd",
        id: "07927a4d-ee80-43df-ab06-aaea1890edbb",
        coe: "kubernetes",
        image_id: "fedora-coreos-32",
      },
      nodes: {
        master_count: 1,
        node_count: 1,
        api_address: null,
        master_addresses: "-",
        node_addresses: "-",
      },
      misc: {
        discovery_url:
          "https://discovery.etcd.io/c7ea92526c8ff43e2ea21fca827b47dd",
        cluster_create_timeout_display: "60 minutes",
        keypair: "test",
        docker_volume_size: "20 GB",
        master_flavor_id: "g1t1.large",
        node_flavor_id: "g1t1.large",
        coe_version: "v1.21.1,hyperkube_prefix=tcsmagnum.tcsecp.com/tcsmagnum/",
        container_version: "1.12.6",
      },
      labels: {
        container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
        container_runtime: "containerd",
        docker_volume_type: "az1-stable2",
        boot_volume_size: "40",
        boot_volume_type: "az1-stable2",
        kube_tag: "v1.21.1,hyperkube_prefix=tcsmagnum.tcsecp.com/tcsmagnum/",
        calico_ipv4pool: "10.100.0.0/24",
        flannel_network_subnetlen: "28",
        flannel_backend: "host-gw",
        metrics_server_enabled: "true",
        monitoring_enabled: "true",
        prometheus_adapter_enabled: "true",
        cinder_csi_enabled: "true",
        grafana_admin_passwd: "linux",
        auto_healing_enabled: "False",
        auto_healing_controller: "magnum-auto-healer",
        auto_scaling_enabled: "False",
        availability_zone: "nova",
      },
      stack: {
        stack_id: "6f65de72-1e8f-437c-b34b-19b90984cc5b",
        stack_faults: {
          "default-master":
            "Resource CREATE failed: BadRequest: resources.kube_masters.resources[0].resources.kube_node_volume: Availability zone 'nova' is invalid. (HTTP 400) (Request-ID: req-a4086f26-fd81-4e3b-80a8-b8458dd1cfea)",
          "default-worker":
            "Resource CREATE failed: BadRequest: resources.kube_masters.resources[0].resources.kube_node_volume: Availability zone 'nova' is invalid. (HTTP 400) (Request-ID: req-a4086f26-fd81-4e3b-80a8-b8458dd1cfea)",
        },
      },
      record: {
        created: "11/24/25 9:26 AM",
        updated: "11/24/25 9:28 AM",
        id: id,
        status: "CREATE_FAILED",
        status_reason: "default-master failed, default-worker failed",
      },
    },
    status: {
      code: 200,
      message: "Cluster detail fetched Successfully",
    },
    error: null,
  });
});

app.get("/clusters/templates/cluster_templates", (req, res) => {
  res.json({
    data: [
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc",
        id: "7dad5ce8-a464-4d92-a984-24f4dd54bcfe",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.18.9",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc-21-pudns",
        id: "5c336abf-c5e5-4ab7-813c-b52a401aae7e",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.0",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-calico-cinder-auto-health-largef-hyperkube",
        id: "275706cb-871c-42d4-b155-a17029d133a6",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.1,hyperkube_prefix=docker.io/rancher/",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-calico-cinder-auto-health-largef-hyperkube_local",
        id: "eb9a3ee6-8d22-4b5c-a09c-e1bf9598d7a2",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.1,hyperkube_prefix=tcsmagnum.tcsecp.com/tcsmagnum/",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-calico-cinder-auto-health-largef-hyperkube_local_contanderd",
        id: "07927a4d-ee80-43df-ab06-aaea1890edbb",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          container_runtime: "containerd",
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.1,hyperkube_prefix=tcsmagnum.tcsecp.com/tcsmagnum/",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc-new",
        id: "08929206-fbbd-4363-97b3-6d3441d9c78b",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.1",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc-newmember",
        id: "ed9b0890-3bbe-4b64-a197-5f55a7c721bb",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.1",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc-newmember_newsub",
        id: "18904c56-a042-4f03-a41c-d8a30c51c169",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.1",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc-newmember_ne1",
        id: "f2c472eb-fdc3-48c8-8212-dfeaa9a4d2e7",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.1",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc-newmember_ne1_18_9",
        id: "631ed1e4-abe7-4529-8cd4-fcd3b14f932e",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.18.9",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
        },
      },
      {
        name: "k8s--calico-cinder-auto-health-largef_min4_max5_lb_new_member",
        id: "d4f3cb39-2b38-4c11-930d-2fdc8dc84c64",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.18.9",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
          min_node_count: "8",
          max_node_count: "9",
          health_status: "True",
          health_status_reason: "True",
        },
      },
      {
        name: "k8s--calico-cinder-auto-health-largef_lb_new_member",
        id: "95e83e42-15a5-4b00-b288-bed4e94240ab",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.18.9",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
          health_status: "True",
          health_status_reason: "True",
        },
      },
      {
        name: "k8s--calico-cinder-auto-health-largef_min1_max6_lb_18_9",
        id: "a9cf9306-77c0-40f6-8ae7-372bedbadee2",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.18.9",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
          min_node_count: "1",
          max_node_count: "6",
          health_status: "True",
          health_status_reason: "True",
        },
      },
      {
        name: "k8s--calico-cinder-auto-health-largef_min1_max6_lb_21_1",
        id: "e3fadd8d-7bb5-47d0-bf55-7624468b1378",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.21.1",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
          min_node_count: "1",
          max_node_count: "6",
          health_status: "True",
          health_status_reason: "True",
        },
      },
      {
        name: "k8s-Pravindemo",
        id: "4bb967a9-dfb1-4258-9e2b-9c96314c46c3",
        coe: "kubernetes",
        keypair: "jumphost-key",
        network_driver: "flannel",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.18.9",
          flannel_network_cidr: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          health_status: "True",
          health_status_reason: "True",
          octavia_provider: "amphora",
          octavia_lb_algorithm: "ROUND_ROBIN",
          octavia_lb_healthcheck: "true",
        },
      },
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc-newmember_LB_ne1_18_9",
        id: "7ddcc4d3-0f83-4e63-8530-a7b2db2d8134",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.18.9",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
          octavia_provider: "amphora",
          octavia_lb_algorithm: "ROUND_ROBIN",
          octavia_lb_healthcheck: "true",
          ingress_controller: "nginx",
        },
      },
      {
        name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc-newmember_fedora38",
        id: "db1107bf-ea6c-4193-ba57-a3534b22b06d",
        coe: "kubernetes",
        keypair: "k8s",
        network_driver: "calico",
        image_id: "fedora38_new",
        registry_enabled: false,
        labels: {
          docker_volume_type: "az1-stable2",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          kube_tag: "v1.18.9",
          calico_ipv4pool: "10.100.0.0/24",
          flannel_network_subnetlen: "28",
          flannel_backend: "host-gw",
          metrics_server_enabled: "true",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cinder_csi_enabled: "true",
          grafana_admin_passwd: "linux",
          auto_healing_enabled: "True",
          auto_healing_controller: "magnum-auto-healer",
          auto_scaling_enabled: "True",
          octavia_provider: "amphora",
          octavia_lb_algorithm: "ROUND_ROBIN",
          octavia_lb_healthcheck: "true",
          ingress_controller: "nginx",
        },
      },
      {
        name: "demo-pravin",
        id: "d6ec84e5-d527-4b6f-b9a5-0541782bf7a3",
        coe: "kubernetes",
        keypair: null,
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          auto_healing_controller: "magnum-auto-healer",
          auto_healing_enabled: "True",
          auto_scaling_enabled: "True",
          autoscaler_tag: '"v1.19.1"',
          availability_zone: "zone1",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          calico_ipv4pool: "10.100.0.0/24",
          cinder_csi_enabled: "true",
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          flannel_backend: "host-gw",
          flannel_network_subnetlen: "28",
          grafana_admin_passwd: "linux",
          health_status: "True",
          health_status_reason: "True",
          kube_tag: "v1.18.9",
          max_node_count: "7",
          metrics_server_enabled: "true",
          min_node_count: "1",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
          cloud_provider_enabled: "true",
        },
      },
      {
        name: "demopravin1",
        id: "8a8dfe08-df91-4965-94b5-d35a0544089a",
        coe: "kubernetes",
        keypair: null,
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          calico_ipv4pool: "10.100.0.0/24",
          cinder_csi_enabled: "true",
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          flannel_backend: "host-gw",
          flannel_network_subnetlen: "28",
          grafana_admin_passwd: "linux",
          health_status: "True",
          health_status_reason: "True",
          kube_tag: "v1.18.9",
          max_node_count: "7",
          metrics_server_enabled: "true",
          min_node_count: "1",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
        },
      },
      {
        name: "demo-pravin2",
        id: "190e1978-c807-4d2d-85fb-8456a553a116",
        coe: "kubernetes",
        keypair: "arun-ssh",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          auto_healing_controller: "magnum-auto-healer",
          auto_healing_enabled: "True",
          auto_scaling_enabled: "True",
          autoscaler_tag: '"v1.19.1"',
          availability_zone: "zone1",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          calico_ipv4pool: "10.100.0.0/24",
          cinder_csi_enabled: "true",
          container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
          docker_volume_type: "az1-stable2",
          flannel_backend: "host-gw",
          flannel_network_subnetlen: "28",
          grafana_admin_passwd: "linux",
          health_status: "True",
          health_status_reason: "True",
          kube_tag: "v1.18.9",
          max_node_count: "7",
          metrics_server_enabled: "true",
          min_node_count: "1",
          monitoring_enabled: "true",
          prometheus_adapter_enabled: "true",
        },
      },
      {
        name: "arvind-ussiri-template",
        id: "35e4975f-00c7-49ae-97a9-98cdfdfb9f69",
        coe: "kubernetes",
        keypair: "arvind-key",
        network_driver: "calico",
        image_id: "fedora-coreos-32",
        registry_enabled: false,
        labels: {
          kube_tag: "v1.18.2",
          cloud_provider_tag: "v1.18.0",
          etcd_tag: "v3.4.6",
          coredns_tag: "1.6.6",
          heat_container_agent_tag: "ussuri-stable-1",
          cinder_csi_enabled: "true",
          cinder_csi_plugin_tag: "v1.18.0",
          csi_attacher_tag: "v2.0.0",
          csi_provisioner_tag: "v1.4.0",
          csi_snapshotter_tag: "v1.2.2",
          k8s_keystone_auth_tag: "v1.18.0",
          magnum_auto_healer_tag: "v1.18.0",
          autoscaler_tag: "v1.18.1",
          containerd_version: "1.2.8",
          kube_dashboard_version: "v2.0.0",
          metrics_scraper_tag: "v1.0.4",
          calico_tag: "v3.13.1",
          calico_ipv4pool: "10.100.0.0/24",
          boot_volume_size: "40",
          boot_volume_type: "az1-stable2",
          docker_volume_type: "az1-stable2",
          availability_zone: "zone1",
          octavia_ingress_controller_tag: "v1.15.0",
          monitoring_enabled: "true",
          container_infra_prefix: " tcsmagnum.tcsecp.com/tcsmagnum/",
          auto_healing_controller: "magnum-auto-healer",
          auto_healing_enabled: "true",
          auto_scaling_enabled: "true",
        },
      },
    ],
    meta: {
      total: 21,
      cache: {
        last_updated: "2025-11-24T09:38:10.236341+00:00",
      },
    },
    status: {
      code: 200,
      message: "Cluster templates fetched successfully",
    },
    error: null,
  });
});

app.get("/clusters/templates/cluster_templates/:id", (req, res) => {
  const { id } = req.params;
  res.json({
    data: {
      name: "k8s-pub-calico-cinder-auto-health-largef-localpulibc",
      cluster_type: {
        coe: "kubernetes",
        cluster_distro: "fedora-coreos",
        server_type: "vm",
        public: "Yes",
        registry_enabled: "No",
        tls_disabled: "No",
      },
      node_spec: {
        image_id: "fedora-coreos-32",
        keypair: "k8s",
        flavor_id: "g1t1.large",
        master_flavor_id: "g1t1.large",
        volume_driver: "cinder",
        docker_storage_driver: "overlay2",
        docker_volume_size: "20 GB",
        insecure_registry: "-",
      },
      network: {
        network_driver: "calico",
        http_proxy: "-",
        https_proxy: "-",
        no_proxy: "-",
        external_network_id: "Magnum-Test",
        fixed_network: "532ebede-e9d0-4ec4-8bf1-abab1e8d786f",
        fixed_subnet: "eebe853c-70bb-48f6-8edc-6bb8f92b181e",
        dns: "8.8.8.8",
        master_lb_enabled: "Yes",
        floating_ip_enabled: "Yes",
      },
      labels: {
        container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
        docker_volume_type: "az1-stable2",
        boot_volume_size: "40",
        boot_volume_type: "az1-stable2",
        kube_tag: "v1.18.9",
        calico_ipv4pool: "10.100.0.0/24",
        flannel_network_subnetlen: "28",
        flannel_backend: "host-gw",
        metrics_server_enabled: "true",
        monitoring_enabled: "true",
        prometheus_adapter_enabled: "true",
        cinder_csi_enabled: "true",
        grafana_admin_passwd: "linux",
        auto_healing_enabled: "True",
        auto_healing_controller: "magnum-auto-healer",
        auto_scaling_enabled: "True",
      },
      record: {
        id: id,
        created: "3/01/23 7:21 PM",
        updated: "-",
      },
    },
    status: {
      code: 200,
      message: "Cluster template detail fetched successfully",
    },
    error: null,
  });
});

// Start the server
app.listen(PORT, () => {
	console.log(`Mock API server running on http://localhost:${PORT}`);
});