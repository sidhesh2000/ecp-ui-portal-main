export type MapResource = {
  link: string;
  isParam: boolean;
  tab?: number;
};

const resourceMapping = new Map<string, MapResource>([
  [
    "AWS::EC2::Instance",
    {
      link: "/compute/instance/overview/",
      isParam: true,
    },
  ],
  [
    "AWS::CloudFormation::Stack",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "AWS::EC2::InternetGateway",
    {
      link: "/network/networks/ports/details/",
      isParam: true,
    },
  ],
  [
    "AWS::EC2::NetworkInterface",
    {
      link: "/network/networks/ports/details/",
      isParam: true,
    },
  ],
  [
    "AWS::EC2::RouteTable",
    {
      link: "/network/router/details/",
      isParam: true,
    },
  ],
  [
    "AWS::EC2::SecurityGroup",
    {
      link: "/network/security-groups/",
      isParam: true,
    },
  ],
  [
    "AWS::EC2::Subnet",
    {
      link: "/network/networks/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "AWS::EC2::Volume",
    {
      link: "/storage/alpha-block-storage/volumes/details/",
      isParam: true,
    },
  ],
  [
    "AWS::EC2::VPC",
    {
      link: "/network/networks/",
      isParam: true,
    },
  ],
  [
    "AWS::S3::Bucket",
    {
      link: "/storage/Alpha-object-store/Buckets/",
      isParam: true,
    },
  ],
  [
    "OS::Cinder::Volume",
    {
      link: "/storage/alpha-block-storage/volumes/details/",
      isParam: true,
    },
  ],
  [
    "OS::Heat::AccessPolicy",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::AutoScalingGroup",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::CloudConfig",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::HARestarter",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::InstanceGroup",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::MultipartMime",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::ResourceGroup",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::SoftwareConfig",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::StructuredConfig",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::StructuredDeployment",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::Stack",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::WaitCondition",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Heat::WaitConditionHandle",
    {
      link: "/orchestration/stack/details/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Neutron::Net",
    {
      link: "/network/networks/",
      isParam: true,
    },
  ],
  [
    "OS::Neutron::Port",
    {
      link: "/network/networks/ports/details/",
      isParam: true,
    },
  ],
  [
    "OS::Neutron::Router",
    {
      link: "/network/router/details/",
      isParam: true,
    },
  ],
  [
    "OS::Neutron::Subnet",
    {
      link: "/network/networks/",
      isParam: true,
      tab: 1,
    },
  ],
  [
    "OS::Nova::KeyPair",
    {
      link: "/compute/key-pair",
      isParam: false,
    },
  ],
  [
    "OS::Nova::Server",
    {
      link: "/compute/instance/overview/",
      isParam: true,
    },
  ],
  [
    "OS::Swift::Container",
    {
      link: "/storage/Alpha-object-store/Buckets/",
      isParam: true,
    },
  ],
  [
    "OS::Neutron::SecurityGroup",
    {
      link: "/compute/server-group/server-group-details/",
      isParam: true,
    },
  ],
  [
    "OS::Neutron::FloatingIP",
    {
      link: "/network/floating-ips",
      isParam: false,
    },
  ],
]);

export const resourceRedirect = (type: string) => {
  const isResource = resourceMapping.has(type);
  const resouceLink = isResource ? resourceMapping.get(type) : null;

  return { isResource, resouceLink };
};
