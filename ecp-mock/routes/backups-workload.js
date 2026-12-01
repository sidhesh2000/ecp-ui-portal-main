const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /backup/sample:
 *   get:
 *     summary: Get sample backup data
 *     tags: [Backup Service]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: per_page
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Sample backup data retrieved successfully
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
 *                         example: "backup-123e4567-e89b-12d3-a456-426614174000"
 *                       name:
 *                         type: string
 *                         example: "daily-backup-2026-03-23"
 *                       status:
 *                         type: string
 *                         enum: [active, creating, available, error]
 *                         example: "available"
 *                       size:
 *                         type: integer
 *                         example: 1073741824
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2026-03-23T10:00:00Z"
 *                 status:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                       example: 200
 *                     message:
 *                       type: string
 *                       example: "success"
 *                 error:
 *                   type: string
 *                   nullable: true
 *                   example: null
 */
router.get('/backup/sample', (req, res) => {
    const { page = 1, per_page = 20 } = req.query;
    
    res.json({
        "data": [
            {
                "id": "backup-123e4567-e89b-12d3-a456-426614174000",
                "name": "daily-backup-2026-03-23",
                "description": "Automated daily backup",
                "status": "available",
                "size": 1073741824,
                "backup_type": "incremental",
                "source_volume_id": "vol-123e4567-e89b-12d3-a456-426614174001",
                "created_at": "2026-03-23T10:00:00Z",
                "updated_at": "2026-03-23T10:15:00Z"
            },
            {
                "id": "backup-234f5678-f90c-23e4-b567-537725285111",
                "name": "weekly-backup-2026-03-20",
                "description": "Weekly full backup",
                "status": "creating",
                "size": 2147483648,
                "backup_type": "full",
                "source_volume_id": "vol-234f5678-f90c-23e4-b567-537725285112",
                "created_at": "2026-03-20T08:00:00Z",
                "updated_at": "2026-03-20T08:30:00Z"
            },
            {
                "id": "backup-345g6789-g01d-34f5-c678-648836396222",
                "name": "monthly-backup-2026-03-01",
                "description": "Monthly archive backup",
                "status": "available",
                "size": 5368709120,
                "backup_type": "archive",
                "source_volume_id": "vol-345g6789-g01d-34f5-c678-648836396223",
                "created_at": "2026-03-01T06:00:00Z",
                "updated_at": "2026-03-01T07:30:00Z"
            }
        ],
        "pagination": {
            "page": parseInt(page),
            "per_page": parseInt(per_page),
            "total": 35,
            "pages": Math.ceil(35 / per_page)
        },
        "status": {
            "code": 200,
            "message": "success"
        },
        "error": null
    });
});

/**
 * @swagger
 * /workload/sample:
 *   get:
 *     summary: Get sample workload data
 *     tags: [Workload Service]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: per_page
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Sample workload data retrieved successfully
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
 *                         example: "workload-123e4567-e89b-12d3-a456-426614174000"
 *                       name:
 *                         type: string
 *                         example: "web-application-workload"
 *                       status:
 *                         type: string
 *                         enum: [running, stopped, deploying, failed, scaling]
 *                         example: "running"
 *                       type:
 *                         type: string
 *                         example: "web-service"
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2026-03-23T09:00:00Z"
 *                 status:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: integer
 *                       example: 200
 *                     message:
 *                       type: string
 *                       example: "success"
 *                 error:
 *                   type: string
 *                   nullable: true
 *                   example: null
 */
router.get('/workload/sample', (req, res) => {
    const { page = 1, per_page = 20 } = req.query;
    
    res.json({
        "data": [
            {
                "id": "workload-123e4567-e89b-12d3-a456-426614174000",
                "name": "web-application-workload",
                "description": "Frontend web application workload",
                "status": "running",
                "type": "web-service",
                "replicas": 3,
                "cpu_usage": "45%",
                "memory_usage": "2.1GB",
                "network_io": "150MB/s",
                "health_status": "healthy",
                "last_deployment": "2026-03-23T09:00:00Z",
                "created_at": "2026-03-20T14:00:00Z",
                "updated_at": "2026-03-23T09:15:00Z"
            },
            {
                "id": "workload-234f5678-f90c-23e4-b567-537725285111",
                "name": "database-workload",
                "description": "PostgreSQL database workload",
                "status": "running",
                "type": "database",
                "replicas": 1,
                "cpu_usage": "30%",
                "memory_usage": "4.8GB",
                "network_io": "75MB/s",
                "health_status": "healthy",
                "last_deployment": "2026-03-22T16:30:00Z",
                "created_at": "2026-03-18T10:00:00Z",
                "updated_at": "2026-03-23T08:45:00Z"
            },
            {
                "id": "workload-345g6789-g01d-34f5-c678-648836396222",
                "name": "api-gateway-workload", 
                "description": "API Gateway service workload",
                "status": "scaling",
                "type": "api-service",
                "replicas": 5,
                "cpu_usage": "80%",
                "memory_usage": "1.5GB",
                "network_io": "300MB/s",
                "health_status": "warning",
                "last_deployment": "2026-03-23T11:20:00Z",
                "created_at": "2026-03-21T09:30:00Z",
                "updated_at": "2026-03-23T11:25:00Z"
            }
        ],
        "pagination": {
            "page": parseInt(page),
            "per_page": parseInt(per_page),
            "total": 28,
            "pages": Math.ceil(28 / per_page)
        },
        "status": {
            "code": 200,
            "message": "success"
        },
        "error": null
    });
});

//fetch workload list data
router.get('/workload/sampleList', (req, res) => {
    res.json({
        "data": [
             {
            id: '1a2b3c4d-5e6f-7890-abcd-ef1234567890',
            name: 'test-win-workload11',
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
            name: 'backup-linux-workload12',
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

/**
 * @swagger
 * /orchestration/workloads/{workloads_id}:
 *   get:
 *     tags: [Orchestration]
 *     summary: Get Stack Detail
 *     description: Get detailed information about a specific stack
 *     parameters:
 *       - in: path
 *         name: stack_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Stack ID
 *     responses:
 *       200:
 *         description: Stack detail retrieved successfully
 */
router.get('/backup/workloads/:workloads_id', (req, res) => {
	const { workload_id } = req.params;
	res.json({
		"data": {
			"name": "Test-Schedule-Workload",
			"id": workload_id,
			"description": "f69c1f66-efd5-472d-816a-72b9c57b7ac9",
			"availablity_zone": "nova",
            "scheduler_enabled": "True",
            "start_date": "12/18/2025",
            "start_time": "11:00:00 PM",
            "end_date": "04/30/2026",
            "repeat_every": "24 hrs",
            "next_snapshot_runs_at": "21 hours 59 minutes 51 seconds",
            "number_of_days_to_retain_snapshots": 30,
            "full_backup_interval": "Never",
            "created_at": "12/17/2025, 6:17:06 AM",
            "last_updated_at": "12/22/2025, 11:27:41 PM",
            "workload_id": "f12868b6-5a69-4034-92d5-27b46283b3f9",
            "workload_type": "Parallel",
            "workload_policy": "None",
            "project_id": "3504f98c27a48858e0455lb8173",
            "user_id": "d3948fe94823309la174",            
        "instance_details": [
            {
              "name": "Instance-Name-1",
              "qemu_configured": "Not-Configured",
              "id": "059ff221-8fc4-4958-beb8-b3415f9fd4b6"
            },
            {
              "name": "Instance-Name-2",
              "qemu_configured": "Not-Configured",
              "id": "159ff221-8fc4-4958-beb8-b3415f9fd4b7"
            },
            {
              'name': "Instance-Name-3",
              "qemu_configured": "Configured",
              "id": "259ff221-8fc4-4958-beb8-b3415f9fd4b8"
            },
            {
              'name': "Instance-Name-4",
              "qemu_configured": "Not-Configured",
              "id": "359ff221-8fc4-4958-beb8-b3415f9fd4b9"
            },
            {
              "name": "Instance-Name-5",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-6",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-7",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-8",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-9",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-10",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-11",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-12",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-13",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
            {
              "name": "Instance-Name-14",
              "qemu_configured": "Not-Configured",
              "id": "459ff221-8fc4-4958-beb8-b3415f9fd4c0"
            },
        ]

		},
		"meta": {
			"total": 7,
			"cache": {
				"last_updated": "2025-11-06T03:49:29.907290+00:00"
			}
		},
		"status": {
			"code": 200,
			"message": "Workloads Fetched Successfully"
		},
		"error": null
	});
});

router.get('/backups/workloads/snapshot/:snapshot_id', (req, res) => {
  const { snapshot_id} = req.params;
  
  res.json({
    "data": [{
      restore_details:{
        "name": "Restore",
        "description": "-",
        "restore_type": "Selective",
        "status":"Available",
        "timetaken":"9 Minutes 30 Seconds",
        "size": "200 GB",
        "progress_message": "Restore from snapshot is complete",
        "progress":"100%",
        "host":"jiju-aeda85-b-lxd-10",
        "restore_options":'(name`: restore-, "description": "-", oneclickrestore: False, restore_type: "selective", "type": "openstack', 'openstack': "(restore_topology': False, 'ïinstances': (id"
      },
    instance_details:[
      {
      "name":"ECP App Dev Server",
      "status":"available",
      "id":"6ed53296-6593-4d65-aa10-6b76e6b3a7a3"
    },
    {
      "name":"DAR-VM5",
      "status":"available",
      "id":"a7adbda0-18e1-4e33-8206-ebcbc0be521d"
    },
    {
      "name":"AR-VM5",
      "status":"available",
      "id":"2a4b0291-f0dc-41e4-8d3b-4887b4217ae9"
    },
    {
      "name":"CAR-VM5",
      "status":"available",
      "id":"d3bf9842-006a-40cf-bc54-a29a67a55ce6"
    },
    
    ],
    miscellaneous_details:{
      "created_at":"07/08/2021 07:55:50 PM",
      "restored_id":"abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
      "snapshot_id":"abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
      "workload_id":"870f9be6-6478-4dc5-bda3-e4d781137607"
    }
    }

    ]})
  })
//vmlist options
router.get('/backup/workloads/:workloads_id/vmlist', (req, res) => {
  const { workload_id } = req.params;
   res.json({
      "data": [
        {
          "id": "39fbdb7e-03e1-49ea-8580-0a41cc349e39",
          "vm_name":"SUB-WIN"
        },        
        {
          "id": "a5c92ea4-b7c1-4d1f-bc6d-9e3e0d7b6481",
          "vm_name": "PROD-LIN-01",
        }
      ],
      "status": {
			"code": 200,
			"message": "VM list Fetched Successfully"
		  },
		  "error": null
   });
});

module.exports = router;
