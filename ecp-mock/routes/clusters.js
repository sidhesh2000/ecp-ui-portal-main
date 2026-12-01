const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /clusters/clusters:
 *   get:
 *     summary: Get all clusters
 *     tags: [Clusters]
 *     responses:
 *       200:
 *         description: List of clusters
 */
router.get("/clusters/clusters", (req, res) => {
  res.json({
    data: [
      {
        name: "aswini-test",
        id: "a243316d-c883-42e8-96f5-7d0fb6c83e11",
        status: "CREATE_COMPLETE",
        master_count: 1,
        node_count: 1,
        keypair: "aswini_prepod",
        cluster_template_id: "35b038d0-9b08-46fd-ab2d-b81b86cefe27",
        api_address: "https://192.168.101.160:6443",
        master_addresses: [
          "192.168.101.160"
        ],
        node_addresses: [
          "192.168.101.161"
        ]
      }
    ],
    meta: {
      total: 1,
      cache: {
        last_updated: "2025-11-23T15:08:14.316315+00:00"
      }
    },
    status: {
      code: 200,
      message: "Clusters fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/cluster/{id}:
 *   get:
 *     summary: Get cluster details
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cluster details
 */
router.get("/clusters/cluster/:cluster_id", (req, res) => {
  const { cluster_id } = req.params;

  res.json({
    data: {
      cluster_template: {
        cluster_name: "aswini-test",
        name: "aswini-ussiri-template1.21",
        id: "35b038d0-9b08-46fd-ab2d-b81b86cefe27",
        coe: "kubernetes",
        image_id: "fedora-coreos-32"
      },
      nodes: {
        master_count: 1,
        node_count: 1,
        api_address: "https://192.168.101.128:6443",
        master_addresses: "192.168.101.128",
        node_addresses: "192.168.101.129"
      },
      misc: {
        discovery_url: "https://discovery.etcd.io/34730054e5cbb4a73d61f232ada56961",
        cluster_create_timeout_display: "60 minutes",
        keypair: "aswini_prepod",
        docker_volume_size: "30 GB",
        master_flavor_id: "g1t1.large",
        node_flavor_id: "g1t1.large",
        coe_version: "v1.21.0",
        container_version: "1.12.6"
      },
      labels: {
        auto_healing_controller: "magnum-auto-healer",
        autoscaler_tag: "v1.19.1",
        boot_volume_size: "40",
        boot_volume_type: "az1-stable2",
        calico_ipv4pool: "10.100.0.0/24",
        cinder_csi_enabled: "true",
        cinder_csi_plugin_tag: "v1.18.0",
        container_infra_prefix: "tcsmagnum.tcsecp.com/tcsmagnum/",
        coredns_tag: "1.6.6",
        docker_volume_type: "az1-stable2",
        grafana_admin_passwd: "linux",
        k8s_keystone_auth_tag: "v1.21.0",
        kube_tag: "v1.21.0",
        magnum_auto_healer_tag: "v1.21.0",
        metrics_server_enabled: "true",
        monitoring_enabled: "true",
        prometheus_adapter_enabled: "true",
        octavia_ingress_controller_enabled: "true",
        octavia_ingress_controller_version: "v2.3.0",
        octavia_service_enabled: "true",
        availability_zone: "zone1",
        auto_scaling_enabled: "False",
        auto_healing_enabled: "False"
      },
      stack: {
        stack_id: "4697f513-b1ae-434c-af52-fb7d98461b2d",
        stack_faults: "None"
      },
      record: {
        created: "11/22/25 6:08 AM",
        updated: "11/22/25 6:15 AM",
        id: id,
        status: "CREATE_COMPLETE",
        status_reason: "-"
      }
    },
    status: {
      code: 200,
      message: "Cluster detail fetched Successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/templates/cluster_templates:
 *   get:
 *     summary: Get all cluster templates
 *     tags: [Clusters]
 *     responses:
 *       200:
 *         description: List of cluster templates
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
 *                       name:
 *                         type: string
 *                       id:
 *                         type: string
 *                       coe:
 *                         type: string
 *                       keypair:
 *                         type: string
 *                       network_driver:
 *                         type: string
 *                       image_id:
 *                         type: string
 *                       registry_enabled:
 *                         type: boolean
 *                       labels:
 *                         type: object
 */
// Get all cluster templates
router.get('/clusters/templates/cluster_templates', (req, res) => {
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

/**
 * @swagger
 * /clusters/templates/cluster_templates/{id}:
 *   get:
 *     summary: Get cluster template details by ID
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Cluster template ID
 *     responses:
 *       200:
 *         description: Cluster template details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     cluster_type:
 *                       type: object
 *                     node_spec:
 *                       type: object
 *                     network:
 *                       type: object
 *                     labels:
 *                       type: object
 *                     record:
 *                       type: object
 */
// Get cluster template by ID
router.get('/clusters/templates/cluster_templates/:template_id', (req, res) => {
  const { template_id } = req.params;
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

/**
 * @swagger
 * /clusters/cluster/{cluster_id}:
 *   delete:
 *     summary: Delete Cluster
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: cluster_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cluster deleted successfully
 */
router.delete('/clusters/cluster/:cluster_id', (req, res) => {
  res.json({
    data: {},
    status: {
      code: 204,
      message: "Cluster delete request accepted"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/create_cluster:
 *   post:
 *     summary: Create Cluster
 *     tags: [Clusters]
 *     responses:
 *       201:
 *         description: Cluster creation initiated
 */
router.post('/clusters/create_cluster', (req, res) => {
  res.json({
    data: {
      uuid: "41967f46-27d1-4006-8272-ba62c6a11954"
    },
    status: {
      code: 202,
      message: "Cluster created successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/{cluster_id}/upgrade:
 *   post:
 *     summary: Cluster Upgrade
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: cluster_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cluster upgrade initiated
 */
router.post('/clusters/:cluster_id/upgrade', (req, res) => {
  res.json({
    data: [],
    status: {
      code: 406,
      message: "Request failed"
    },
    error: {
      type: "HTTPException",
      details: "Version 1.1 was requested but the requested API resize is not supported for this version."
    }
  });
});

/**
 * @swagger
 * /clusters/{cluster_id}/resize:
 *   post:
 *     summary: Resize Cluster
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: cluster_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cluster resize initiated
 */
router.post('/clusters/:cluster_id/resize', (req, res) => {
  res.json({
    data: [],
    status: {
      code: 406,
      message: "Request failed"
    },
    error: {
      type: "HTTPException",
      details: "Version 1.1 was requested but the requested API resize is not supported for this version."
    }
  });
});

/**
 * @swagger
 * /clusters/{cluster_id}/show_certificate:
 *   get:
 *     summary: Show Certificate
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: cluster_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Certificate retrieved successfully
 */
router.get('/clusters/:cluster_id/show_certificate', (req, res) => {
  const { cluster_id } = req.params;
  
  // Set headers for file download
  res.setHeader('Content-Disposition', `attachment; filename="cluster-demo_ca.pem"`);
  res.setHeader('Content-Type', 'application/x-pem-file');
  
  const certificate = `-----BEGIN CERTIFICATE-----
MIIDBTCCAe2gAwIBAgIJAL3Xz4d7ssMFMA0GCSqGSIb3DQEBCwUAMBkxFzAVBgNV
BAMMDmt1YmVybmV0ZXMtY2EwHhcNMjUxMjIyMTAwMDAwWhcNMjYxMjIyMTAwMDAw
WjAZMRcwFQYDVQQDDA5rdWJlcm5ldGVzLWNhMIIBIjANBgkqhkiG9w0BAQEFAAOC
AQ8AMIIBCgKCAQEA0kxyz...
-----END CERTIFICATE-----`;
  
  res.send(certificate);
});

/**
 * @swagger
 * /clusters/{cluster_id}/sign_certificate:
 *   post:
 *     summary: Sign Certificate
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: cluster_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Certificate signed successfully
 */
router.post('/clusters/:cluster_id/sign_certificate', (req, res) => {
  res.json({
    data: [],
    status: {
      code: 400,
      message: "Request failed"
    },
    error: {
      type: "HTTPException",
      details: "Invalid CSR format (expected PEM)"
    }
  });
});

/**
 * @swagger
 * /clusters/cluster/delete:
 *   post:
 *     summary: Delete Multiple Clusters
 *     tags: [Clusters]
 *     responses:
 *       200:
 *         description: Multiple clusters deletion initiated
 */
router.post('/clusters/cluster/delete', (req, res) => {
  res.json({
    data: {
      deleted_clusters: req.body.cluster_ids || [],
      count: req.body.cluster_ids ? req.body.cluster_ids.length : 0,
      status: "DELETE_IN_PROGRESS"
    },
    status: {
      code: 200,
      message: "Multiple clusters deletion initiated successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/templates/cluster_templates:
 *   post:
 *     summary: Create Cluster Template
 *     tags: [Clusters]
 *     responses:
 *       201:
 *         description: Cluster template created successfully
 */
router.post('/clusters/templates/cluster_templates', (req, res) => {
  res.json({
    status: {
      code: 201,
      message: "Cluster template created successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/templates/cluster_templates/{template_id}:
 *   delete:
 *     summary: Delete Cluster Template
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: template_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cluster template deleted successfully
 */
router.delete('/clusters/templates/cluster_templates/:template_id', (req, res) => {
  res.json({
    data: {
      id: "2446bc02-7d67-4c4d-92e1-31c281ac4eaf",
      deleted: true
    },
    status: {
      code: 204,
      message: "Cluster template deleted successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/templates/cluster_templates/{template_id}:
 *   post:
 *     summary: Update Cluster Template
 *     tags: [Clusters]
 *     parameters:
 *       - in: path
 *         name: template_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cluster template updated successfully
 */
router.post('/clusters/templates/cluster_templates/:template_id', (req, res) => {
  res.json({
    status: {
      code: 200,
      message: "Cluster template updated successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/templates/choices:
 *   get:
 *     summary: List Magnum Choices
 *     tags: [Clusters]
 *     responses:
 *       200:
 *         description: Magnum choices retrieved successfully
 */
router.get('/clusters/templates/choices', (req, res) => {
  res.json({
    data: {
      coe: [
        {
          value: "swarm",
          label: "Docker Swarm"
        },
        {
          value: "swarm-mode",
          label: "Docker Swarm Mode"
        },
        {
          value: "kubernetes",
          label: "Kubernetes"
        },
        {
          value: "mesos",
          label: "Mesos"
        },
        {
          value: "dcos",
          label: "DC/OS"
        }
      ],
      volume_driver: [
        {
          value: "cinder",
          label: "Cinder"
        },
        {
          value: "rexray",
          label: "Rexray"
        }
      ],
      docker_storage_driver: [
        {
          value: "devicemapper",
          label: "Device Mapper"
        },
        {
          value: "overlay",
          label: "Overlay"
        }
      ],
      network_driver: [
        {
          value: "docker",
          label: "Docker"
        },
        {
          value: "flannel",
          label: "Flannel"
        },
        {
          value: "calico",
          label: "Calico"
        }
      ]
    },
    status: {
      code: 200,
      message: "COE, Volume Driver, Docker Storage Driver, Network Driver fetched successfully "
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/cluster_templates/delete:
 *   post:
 *     summary: Delete Multiple Cluster Templates
 *     tags: [Clusters]
 *     responses:
 *       200:
 *         description: Multiple cluster templates deletion initiated
 */
router.post('/clusters/cluster_templates/delete', (req, res) => {
  res.json({
    data: [
      {
        id: "1e453d21-51dd-4b6e-a92a-d6a3636c773c",
        status: "deleted",
        error: null
      },
      {
        id: "a228d5f5-2ec8-4f84-bdff-93f19d13045a",
        status: "deleted",
        error: null
      }
    ],
    status: {
      code: 200,
      message: "Deleted 2 cluster template(s) successfully."
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/clusters/summary:
 *   get:
 *     summary: Cluster Summary
 *     tags: [Clusters]
 *     responses:
 *       200:
 *         description: Cluster summary retrieved successfully
 */
router.get('/clusters/clusters/summary', (req, res) => {
  res.json({
    data: {
      total_clusters: 2,
      total_nodes: 2,
      total_masters: 2,
      nodes: 4,
      active_clusters: 2,
      error_clusters: 0,
      quota_clusters_limit: 20
    },
    status: {
      code: 200,
      message: "Magnum cluster summary fetched successfully"
    },
    error: null
  });
});

/**
 * @swagger
 * /clusters/clusters/images:
 *   get:
 *     summary: List Fedora Images for Cluster Templates
 *     tags: [Clusters]
 *     responses:
 *       200:
 *         description: Cluster images retrieved successfully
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
 *                       name:
 *                         type: string
 */
router.get('/clusters/clusters/images', (req, res) => {
  res.json({
    data: [
      {
        id: "59b3ee47-0e9e-4570-ba5d-9d5e63e659ad",
        name: "fedora-coreos-32"
      },
      {
        id: "17117dd8-1e96-46ab-8e0b-4feadca850e4",
        name: "fedora-coreos-35.20220116.3.0-openstack.x86_64"
      },
      {
        id: "a355c744-e487-4f5e-85a9-8c9488d4c262",
        name: "fedora-coreos-37.20230322.3.0-openstack.x86_64"
      },
      {
        id: "e45fbb23-7aff-4271-9cbe-a66690594e77",
        name: "fedora-coreos-38.20230806.3.0-openstack.x86_64"
      },
      {
        id: "9f9cb1cc-d69e-470a-a27d-08f206c47ebe",
        name: "fedora37-new"
      },
      {
        id: "51b72d6c-0081-4f6f-886c-20723ec679c7",
        name: "fedora38_new"
      },
      {
        id: "1b341ccc-b363-4e05-b654-82a0dfcf63ce",
        name: "magnumimagef32"
      }
    ],
    status: {
      code: 200,
      message: "Cluster images fetched successfully"
    },
    error: null
  });
});

module.exports = router;