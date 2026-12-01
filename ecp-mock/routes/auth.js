const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               domain:
 *                 type: string
 *                 title: Domain
 *               username:
 *                 type: string
 *                 title: Username
 *               password:
 *                 type: string
 *                 title: Password
 *             required:
 *               - domain
 *               - username
 *               - password
 *           example:
 *             domain: "default"
 *             username: "admin"
 *             password: "secure_password"
 *     responses:
 *       200:
 *         description: Successful login
 */
router.post('/auth/login', (req, res) => {
	// Extract username from request body for dynamic response
	const { username, domain } = req.body;
	const dynamicUsername = username || '1739052'; // fallback to default if not provided
	const dynamicDomainName = domain || 'portal-dev'; // fallback to default if not provided
	
	res.json({
		"data": [
			{
				"username": "1739052",
				"username": dynamicUsername,
				"domain_name": dynamicDomainName,
				"user_id": "5c5d0da8264b4f2ab4cdfeb1a2277ec5",
				"domain_id": "3a0fa4fc91064e6c8b3d30da6932e9ba",
				"projects": [
					{
						"id": "3c748645f70b4746b20857f8eb446a00",
						"name": "Portal-Dev",
						"name": `project1-${dynamicUsername}`,
						"domain_id": "3a0fa4fc91064e6c8b3d30da6932e9ba",
						"description": "",
						"enabled": true
					},
					{
						"id": "1c748645f70b4746b20857f8eb446a00",
						"name": "Portal-UAT",
						"name": `project2-${dynamicUsername}`,
						"domain_id": "3a0fa4fc91064e6c8b3d30da6932e9ba",
						"description": "",
						"enabled": true
					}
				],
				"auto_scoped": true,
				"selected_project": {
					"id": "3c748645f70b4746b20857f8eb446a00",
					"name": "Portal-Dev",
					"name": `project1-${dynamicUsername}`,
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

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: User logout
 *     tags: [Auth]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               token:
 *                 type: string
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *           example:
 *             token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: Successful logout
 */
router.post('/auth/logout', (req, res) => {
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

/**
 * @swagger
 * /auth/projects:
 *   get:
 *     summary: Get user projects
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: List of projects
 */
router.get('/auth/projects', (req, res) => {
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

/**
 * @swagger
 * /auth/scope:
 *   post:
 *     summary: Set auth scope
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Scope set successfully
 */
router.post('/auth/scope', (req, res) => {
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

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get current user info
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: User information
 */
router.get('/auth/me', (req, res) => {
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

/**
 * @swagger
 * /auth/touch:
 *   post:
 *     summary: Touch session
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Session touched
 */
router.post('/auth/touch', (req, res) => {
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

/**
 * @swagger
 * /auth/policy-check:
 *   get:
 *     summary: Check user policies
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: User policy information
 */
router.get('/auth/policy-check', (req, res) => {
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

module.exports = router;