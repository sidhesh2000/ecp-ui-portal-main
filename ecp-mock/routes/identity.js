const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /identity/change-password:
 *   post:
 *     summary: Change Password
 *     tags: [Identity]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               current_password:
 *                 type: string
 *                 example: "currentpassword123"
 *               new_password:
 *                 type: string
 *                 example: "newpassword456"
 *               confirm_password:
 *                 type: string
 *                 example: "newpassword456"
 *           example:
 *             current_password: "currentpassword123"
 *             new_password: "newpassword456"
 *             confirm_password: "newpassword456"
 *     responses:
 *       200:
 *         description: Password changed successfully
 */
router.post('/identity/change-password', (req, res) => {
  res.json({
    "data": {
      "changed": true,
      "user_id": "f5b47b21c3c84b3ab10e7f83164455a9"
    },
    "status": {
      "code": 200,
      "message": "Password updated successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /identity/api-access:
 *   get:
 *     summary: API Access
 *     tags: [Identity]
 *     responses:
 *       200:
 *         description: API access endpoints
 */
router.get('/identity/api-access', (req, res) => {
  res.json({
    "data": {
      "region": "TCSPreprod",
      "total": 25,
      "endpoints": [
        {
          "service": "aodh",
          "type": "alarming",
          "endpoint": "https://aodh.tcsecp.com:8042"
        },
        {
          "service": "barbican",
          "type": "key-manager",
          "endpoint": "https://barbican.tcsecp.com:9311"
        },
        {
          "service": "cinderv2",
          "type": "volumev2",
          "endpoint": "https://cinder.tcsecp.com:8776/v2/3ea98598593745f58de5fc60755bcdf2"
        },
        {
          "service": "cinderv3",
          "type": "volumev3",
          "endpoint": "https://cinder.tcsecp.com:8776/v3/3ea98598593745f58de5fc60755bcdf2"
        },
        {
          "service": "designate",
          "type": "dns",
          "endpoint": "https://designate.tcsecp.com:9001"
        },
        {
          "service": "dmapi",
          "type": "datamover",
          "endpoint": "http://172.31.248.79:8784/v2"
        },
        {
          "service": "glance",
          "type": "image",
          "endpoint": "https://glance.tcsecp.com:9292"
        },
        {
          "service": "gnocchi",
          "type": "metric",
          "endpoint": "https://gnocchi.tcsecp.com:8041"
        },
        {
          "service": "heat",
          "type": "orchestration",
          "endpoint": "https://heat.tcsecp.com:8004/v1/3ea98598593745f58de5fc60755bcdf2"
        },
        {
          "service": "heat-cfn",
          "type": "cloudformation",
          "endpoint": "https://heat.tcsecp.com:8000/v1"
        },
        {
          "service": "image-stream",
          "type": "product-streams",
          "endpoint": "https://radosgw2.tcsecp.com:443/swift/v1/AUTH_2815f61d907a424d86503e5e94f2d27b/simplestreams/data"
        },
        {
          "service": "ironic",
          "type": "baremetal",
          "endpoint": "https://ironic.tcsecp.com:6385"
        },
        {
          "service": "keystone",
          "type": "identity",
          "endpoint": "https://keystone.tcsecp.com:5000/v3"
        },
        {
          "service": "magnum",
          "type": "container-infra",
          "endpoint": "https://magnum.tcsecp.com:9511/v1"
        },
        {
          "service": "manila",
          "type": "share",
          "endpoint": "https://manila.tcsecp.com:8786/v1/3ea98598593745f58de5fc60755bcdf2"
        },
        {
          "service": "manilav2",
          "type": "sharev2",
          "endpoint": "https://manila.tcsecp.com:8786/v2/3ea98598593745f58de5fc60755bcdf2"
        },
        {
          "service": "masakari",
          "type": "instance-ha",
          "endpoint": "https://masakari.tcsecp.com:15868/v1/3ea98598593745f58de5fc60755bcdf2"
        },
        {
          "service": "neutron",
          "type": "network",
          "endpoint": "https://neutron.tcsecp.com:9696"
        },
        {
          "service": "nova",
          "type": "compute",
          "endpoint": "https://nova.tcsecp.com:8774/v2.1"
        },
        {
          "service": "octavia",
          "type": "load-balancer",
          "endpoint": "https://octavia.tcsecp.com:9876"
        },
        {
          "service": "placement",
          "type": "placement",
          "endpoint": "https://placement.tcsecp.com:8778"
        },
        {
          "service": "s3",
          "type": "s3",
          "endpoint": "https://radosgw2.tcsecp.com:443/"
        },
        {
          "service": "swift",
          "type": "object-store",
          "endpoint": "https://radosgw2.tcsecp.com:443/swift/v1/AUTH_3ea98598593745f58de5fc60755bcdf2"
        },
        {
          "service": "trove",
          "type": "database",
          "endpoint": "https://trove.tcsecp.com:8779/v1.0/3ea98598593745f58de5fc60755bcdf2"
        },
        {
          "service": "workloadmgr",
          "type": "workloads",
          "endpoint": "http://172.31.248.89:8780/v1/3ea98598593745f58de5fc60755bcdf2"
        }
      ]
    },
    "status": {
      "code": 200,
      "message": "API access endpoints fetched successfully"
    },
    "error": null
  });
});

/**
 * @swagger
 * /identity/rc-file:
 *   get:
 *     summary: Download RC File
 *     tags: [Identity]
 *     responses:
 *       200:
 *         description: RC file download
 */
router.get('/identity/rc-file', (req, res) => {
  const rcFileContent = `#!/usr/bin/env bash

# To use an OpenStack cloud you need to authenticate against the Identity
# service named keystone, which returns a **Token** and **Service Catalog**.
# The catalog contains the endpoints for all services the user/tenant has
# access to - such as Compute, Image Service, Identity, Object Storage, Block
# Storage, and Networking (code-named nova, glance, keystone, swift, cinder,
# and neutron).

export OS_AUTH_URL=https://keystone.tcsecp.com:5000/v3
export OS_PROJECT_ID=3ea98598593745f58de5fc60755bcdf2
export OS_PROJECT_NAME="development"
export OS_USER_DOMAIN_NAME="Default"
if [ -z "$OS_USER_DOMAIN_NAME" ]; then unset OS_USER_DOMAIN_NAME; fi
export OS_PROJECT_DOMAIN_ID="default"
if [ -z "$OS_PROJECT_DOMAIN_ID" ]; then unset OS_PROJECT_DOMAIN_ID; fi

# unset v2.0 items in case set
unset OS_TENANT_ID
unset OS_TENANT_NAME

export OS_USERNAME="1404562"
echo "Please enter your OpenStack Password for project $OS_PROJECT_NAME as user $OS_USERNAME: "
read -sr OS_PASSWORD_INPUT
export OS_PASSWORD=$OS_PASSWORD_INPUT

export OS_REGION_NAME="TCSPreprod"
if [ -z "$OS_REGION_NAME" ]; then unset OS_REGION_NAME; fi

export OS_INTERFACE=public
export OS_IDENTITY_API_VERSION=3
`;

  res.set({
    'Content-Type': 'application/octet-stream',
    'Content-Disposition': 'attachment; filename="openstack-rc.sh"'
  });
  res.send(rcFileContent);
});

/**
 * @swagger
 * /identity/credentials:
 *   get:
 *     summary: Get Identity Credentials
 *     tags: [Identity]
 *     responses:
 *       200:
 *         description: Identity credentials
 */
router.get('/identity/credentials', (req, res) => {
  res.json({
    "data": {
      "user_name": "1404562",
      "user_id": "f5b47b21c3c84b3ab10e7f83164455a9",
      "project_name": "development",
      "project_id": "3ea98598593745f58de5fc60755bcdf2",
      "auth_url": "https://keystone.tcsecp.com:5000/v3"
    },
    "status": {
      "code": 200,
      "message": "Identity credentials fetched successfully"
    },
    "error": null
  });
});

/**
 * @openapi
 * /identity/clouds-yaml:
 *   get:
 *     tags: [Identity]
 *     summary: Download Cloud Yaml
 *     responses:
 *       200:
 *         description: Cloud YAML download
 *         content:
 *           application/x-yaml:
 *             example: |
 *               clouds:
 *                 TCSPreprod:
 *                   auth:
 *                     auth_url: https://keystone.tcsecp.com:5000/v3
 *                   region_name: TCSPreprod
 */
router.get('/identity/clouds-yaml', (req, res) => {
  const yaml = `clouds:\n  TCSPreprod:\n    auth:\n      auth_url: https://keystone.tcsecp.com:5000/v3\n    region_name: TCSPreprod\n`;
  res.set({ 'Content-Type': 'application/x-yaml', 'Content-Disposition': 'attachment; filename="clouds.yaml"' });
  res.send(yaml);
});

module.exports = router;