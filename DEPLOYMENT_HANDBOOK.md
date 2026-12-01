# ECP UI Portal - Deployment Handbook

## Overview

This handbook provides comprehensive step-by-step instructions for deploying the **ECP UI Portal** application across all environments. It serves as the definitive guide for developers, DevOps engineers, and deployment teams to ensure consistent and reliable deployments.

### Repository Information
- **Source Repository**: [ECP UI Portal](http://172.10.10.98/ECP-UI/ecp-ui-portal)
- **Architecture**: Monorepo with Micro-Frontend (MFE) architecture
- **Deployment Environments**: Development (DEV), User Acceptance Testing (UAT/SIT) and Pre-Production Testing (PT)

### About ECP UI Portal Architecture

The ECP UI Portal follows a **monorepo micro-frontend architecture** where:

- **Monorepo Structure**: All micro-frontends are maintained in a single repository for easier dependency management and coordinated releases
- **Micro-Frontend Applications**: Independent, deployable frontend modules including:
  - Portal (main shell), Compute, Network, Storage, Store, Analytics
  - Shared libraries: Utils-lib and Design-system
- **Technology Stack**: Built with modern web technologies (Vite, TypeScript, etc.)
- **Container Deployment**: Docker-based containerization for consistent deployments across environments

### What This Document Covers

✅ **Jenkins Pipeline Configuration** - Two-Jenkinsfile strategy for different environments  
✅ **Environment-Specific Deployments** - DEV, UAT, PT, and PROD deployment processes  
✅ **Registry Management** - Nexus (DEV/UAT) and Harbor (PT/PROD) configurations  
✅ **Production Deployment** - Tarball-based manual deployment process  
✅ **Verification & Troubleshooting** - Post-deployment checks and common issue resolution  
✅ **Real Examples** - Actual command outputs for tarball creation

---

## Jenkins Configuration Strategy

### Two Jenkinsfiles Approach

The ECP UI Portal uses **separate Jenkinsfiles** for different environment groups to handle distinct library branches and deployment configurations:

#### **Jenkinsfile-dev-uat**
- **Environments**: DEV, UAT/SIT
- **Jenkins Library Branch**: `main` 
- **Repository**: [http://172.10.10.98/ECP-UI/ecp-jenkins-lib/src/branch/main](http://172.10.10.98/ECP-UI/ecp-jenkins-lib/src/branch/main)
- **Configuration**: Uses Nexus registry and standard build process

#### **Jenkinsfile-pt** 
- **Environments**: PT (and future PROD pipeline)
- **Jenkins Library Branch**: `release-pt`
- **Repository**: [http://172.10.10.98/ECP-UI/ecp-jenkins-lib/src/branch/release-pt](http://172.10.10.98/ECP-UI/ecp-jenkins-lib/src/branch/release-pt)
- **Configuration**: Uses Harbor registry with proxy settings and cloud-specific configurations

### Jenkins Job Configuration

#### **Script Path Configuration in Jenkins**
When creating Jenkins pipeline jobs, set the **Script Path** field in the Pipeline section:

- **DEV/UAT Jobs**: Script Path = `Jenkinsfile-dev-uat`
- **PT Jobs**: Script Path = `Jenkinsfile-pt`

This tells Jenkins which Jenkinsfile to use from the repository.

---

## Part 1: DEV and UAT/SIT Deployments

### Environment Details
- **Jenkins URL**: http://jenkins.tcsecp.com/job/ECP_UI_Mono_Repo_App/build?delay=0sec
- **Pipeline**: `ECP_UI_Mono_Repo_App`
- **Supported Environments**: DEV, UAT
- **Jenkinsfile**: `Jenkinsfile-dev-uat`
- **Jenkins Library Branch**: `main` ([view source](http://172.10.10.98/ECP-UI/ecp-jenkins-lib/src/branch/main))

### Branch Strategy
- **DEV Environment**: Uses `develop` branch directly
- **UAT/SIT Environment**: 
  1. Merge code from `develop` to `release` branch
  2. Use `release` branch for deployment with ENV=UAT

### Jenkins Pipeline Parameters

| Parameter | Description | Default Values | Required |
|-----------|-------------|----------------|----------|
| `MFE_TO_DEPLOY` | Comma or newline separated list of MFE folders to deploy<br/>**Note**: `ecp-analytics` is optional for DEV/SIT environments | `ecp-utils-lib,ecp-design-system,ecp-portal,ecp-compute,ecp-network,ecp-storage,ecp-store,ecp-analytics` | Yes |
| `BRANCH_TO_BUILD` | Git repository branch name to build | `develop` | Yes |
| `DEPLOY` | Enable/disable deployment step | `true` | Yes |
| `ENVIRONMENT` | Target environment | `DEV`, `UAT` | Yes |

### MFE Components

The ECP UI Portal consists of these micro-frontend applications:
- **ecp-utils-lib**: Shared utility library (required)
- **ecp-design-system**: Common design components (required)  
- **ecp-portal**: Main portal application (required)
- **ecp-compute**: Compute management module (required)
- **ecp-network**: Network management module (required)
- **ecp-storage**: Storage management module (required)
- **ecp-store**: Store/marketplace module (required)
- **ecp-analytics**: Analytics dashboard (optional for DEV/SIT)

### Environment Configuration

#### DEV Environment
- **Namespace**: `ecp-apps`
- **Version Format**: `1.0.0-dev-{BUILD_NUMBER}`
- **Profile**: `dev`
- **Kubeconfig**: `kube-config`

#### UAT Environment  
- **Namespace**: `ecp-apps-uat`
- **Version Format**: `1.0.0-uat-{BUILD_NUMBER}`
- **Profile**: `uat`
- **Kubeconfig**: `kube-config`

### Step-by-Step Deployment Process

#### DEV Deployment

1. **Access Jenkins**: Navigate to http://jenkins.tcsecp.com/job/ECP_UI_Mono_Repo_App/build?delay=0sec

2. **Configure Parameters**:
   - `MFE_TO_DEPLOY`: Keep default or specify required MFEs
   - `BRANCH_TO_BUILD`: `develop`
   - `DEPLOY`: ✅ `true`
   - `ENVIRONMENT`: `DEV`

3. **Execute Pipeline**: Click "Build" to start the deployment

4. **Monitor Progress**: Track pipeline stages:
   - Checkout Repository
   - Setup Envs
   - Install Dependencies
   - Build
   - Docker Build
   - Deploy

#### UAT/SIT Deployment

1. **Prepare Release Branch**:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout release
   git merge develop
   git push origin release
   ```

2. **Access Jenkins**: Navigate to http://jenkins.tcsecp.com/job/ECP_UI_Mono_Repo_App/build?delay=0sec

3. **Configure Parameters**:
   - `MFE_TO_DEPLOY`: Keep default or specify required MFEs
   - `BRANCH_TO_BUILD`: `release`
   - `DEPLOY`: ✅ `true`
   - `ENVIRONMENT`: `UAT`

4. **Execute Pipeline**: Click "Build" to start the deployment

5. **Verify Deployment**:
   - **Check helm values**: Verify `helm/values-uat.yaml` has correct configuration
   - **Check pod status**: `kubectl -n ecp-apps-uat get pods`
   - **Access application**: [https://uat-ecpportal.us-central-1.tcsecp.com](https://uat-ecpportal.us-central-1.tcsecp.com)
   - **Smoke testing**: Verify login, navigation, and basic functionality

5. **Verify Deployment**:
   - **Check helm values**: Verify `helm/values-dev.yaml` has correct configuration
   - **Check pod status**: `kubectl -n ecp-apps get pods`
   - **Access application**: [https://ecpportal.tcsecp.com](https://ecpportal.tcsecp.com)
   - **Smoke testing**: Verify login, navigation, and basic functionality

### Pipeline Stages Explained

1. **Checkout Repository**: 
   - Parses MFE list from parameters
   - Sets environment variables

2. **Setup Envs**: 
   - Configures environment-specific settings (namespace, version, profile)

3. **Install Dependencies**: 
   - Installs npm dependencies for each MFE
   - Updates package versions
   - Configures Nexus npm registry

4. **Build**: 
   - Builds each MFE using environment-specific Vite configuration
   - Creates consolidated dist folder

5. **Docker Build**: 
   - Builds Docker image using Kaniko
   - Tags with environment-specific version

6. **Deploy**: 
   - Deploys to Kubernetes using Helm
   - Uses environment-specific values file

---

## Part 2: PT and PROD Deployments

### PT Environment Deployment

#### Environment Details
- **Jenkins URL**: http://jenkins.tcscloud.com/job/Frontend-Dev/job/ecp-ui-mono-repo-app/build?delay=0sec
- **Pipeline**: Same pipeline name but on cloud Jenkins instance
- **Branch**: `release`
- **Environment Parameter**: `PT`
- **Jenkinsfile**: `Jenkinsfile-pt`
- **Jenkins Library Branch**: `release-pt` ([view source](http://172.10.10.98/ECP-UI/ecp-jenkins-lib/src/branch/release-pt))

#### Prerequisites
- Ensure code is tested and approved in UAT environment
- Release branch should be ready and tested

#### Deployment Steps

1. **Access PT Jenkins**: Navigate to http://jenkins.tcscloud.com/job/Frontend-Dev/job/ecp-ui-mono-repo-app/build?delay=0sec

2. **Configure Parameters**:
   - `MFE_TO_DEPLOY`: Keep default or specify required MFEs
   - `BRANCH_TO_BUILD`: `release`

3. **Execute Pipeline**: Click "Build" to start PT deployment

4. **Verify Deployment**:
   - **Check helm values**: Verify `helm/values-pt.yaml` has correct configuration
   - **Check pod status**: `kubectl -n ecp get pods`
   - **Frontend access**: [https://ecp.tcscloud.com](https://ecp.tcscloud.com)
   - **BFF access**: [https://bff.tcscloud.com](https://bff.tcscloud.com)
   - **Smoke testing**: Verify login, navigation, and basic functionality
   - **Get stakeholder approval**: All features work as expected

### PROD Environment Deployment

#### Prerequisites
- ✅ Successful PT deployment
- ✅ PT environment testing completed
- ✅ Stakeholder approval received

#### Access Requirements
- **Source Server**: 172.10.10.37 or 172.10.10.73
- **Target Server**: 172.10.10.95
- **Credentials**: root/****
- **Tool**: PuTTY for SSH connection

#### Deployment Process

1. **Connect to Server**:
   ```bash
   # From 172.10.10.37 or 172.10.10.73
   ssh root@172.10.10.95
   # Enter password when prompted
   ```

2. **Get Harbor Image Details**:
   - Login to Harbor: harbor.tcscloud.com
   - Navigate to ECP project
   - Find the PT deployment image
   - Copy the full image hash/name

3. **Pull Image from Harbor**:
   ```bash
   docker pull harbor.tcscloud.com/ecp/{image-hash-name-from-harbor}
   ```
   
   **Example**:
   ```bash
   docker pull harbor.tcscloud.com/ecp/ecp-combined-apps@sha256:845d87e9c87ab930fe4e9404611a77efa95f89bd8d1e113dcac23b0dd764dca8
   ```

4. **List Docker Images and Identify Target Image ID**:
   ```bash
   docker image ls
   ```
   
   **Note**: From the output, identify the appropriate Image ID based on deployment requirements.

5. **Create Tarball using Image ID**:
   ```bash
   docker save -o ecp-combined-apps-{version}.tar {Image ID}
   ```
   
   **Example**:
   ```bash
   docker save -o ecp-combined-apps-1.1.0.tar 9bc002c1d3b2
   ```

6. **Prepare Production Values**:
   - Copy `helm/values-prod.yaml` 
   - Rename to `values.yaml`
   - Update image tag to match the tarball version

7. **Handover to Production Team**:
   - Provide tarball file to Satish's team
   - Share the `values.yaml` file (renamed from `helm/values-prod.yaml`)
   - Include deployment instructions and version details
   - **Production URL**: [https://ecp.us-central-1.tcsecp.com](https://ecp.us-central-1.tcsecp.com)
   - **Post-deployment verification**: Ensure all components are accessible

### Real Production Deployment Example

#### Complete Tarball Creation Process - PT Environment

Below is the actual command execution log from PT environment showing the complete tarball creation process:

#### **Step 1: Pull Image from Harbor**
```bash
root@ecp-deployment-server:~/11.3.26# docker pull harbor.tcscloud.com/ecp/ecp-combined-apps@sha256:845d87e9c87ab930fe4e9404611a77efa95f89bd8d1e113dcac23b0dd764dca8
harbor.tcscloud.com/ecp/ecp-combined-apps@sha256:845d87e9c87ab930fe4e9404611a77efa95f89bd8d1e113dcac23b0dd764dca8: Pulling from ecp/ecp-combined-apps
589002ba0eae: Already exists
d2a46166eee6: Pull complete
593488f95c35: Pull complete
e19aff8f2cce: Pull complete
1549d7aec962: Pull complete
1f25242adbdb: Pull complete
c32126d2b96c: Pull complete
c24026275c33: Pull complete
bf285813143d: Pull complete
315beb18887f: Pull complete
Digest: sha256:845d87e9c87ab930fe4e9404611a77efa95f89bd8d1e113dcac23b0dd764dca8
Status: Downloaded newer image for harbor.tcscloud.com/ecp/ecp-combined-apps@sha256:845d87e9c87ab930fe4e9404611a77efa95f89bd8d1e113dcac23b0dd764dca8
harbor.tcscloud.com/ecp/ecp-combined-apps@sha256:845d87e9c87ab930fe4e9404611a77efa95f89bd8d1e113dcac23b0dd764dca8
```

#### **Step 2: List Images and Identify Target Image ID**
```bash
root@ecp-deployment-server:~/11.3.26# docker image ls
REPOSITORY                                  TAG       IMAGE ID       CREATED          SIZE
harbor.tcscloud.com/ecp/ecp-combined-apps   <none>    9bc002c1d3b2   12 minutes ago   98.5MB
harbor.tcscloud.com/ecp/ecp-combined-apps   <none>    0344d81ca5f6   5 days ago       97.3MB
harbor.tcscloud.com/ecp/ecp-combined-apps   <none>    7585583d155c   2 weeks ago      97.2MB
ecp-combined-apps                           1.0.0     0a55e16e34f8   2 weeks ago      97.2MB
<none>                                      <none>    f8a5b3472321   2 weeks ago      97.2MB
harbor.tcscloud.com/ecp/ecp-combined-apps   <none>    872ea39b8a5b   3 weeks ago      107MB
nginx                                       alpine    b76de378d572   4 weeks ago      62.1MB
```

**Analysis**: The latest image `9bc002c1d3b2` (created 12 minutes ago, 98.5MB) corresponds to the recently pulled PT deployment.

#### **Step 3: Create Tarball using Image ID**
```bash
root@ecp-deployment-server:~/11.3.26# docker save -o ecp-combined-apps-1.1.0.tar 9bc002c1d3b2
```

**Result**: Tarball `ecp-combined-apps-1.1.0.tar` created successfully using Image ID `9bc002c1d3b2`.

#### Key Observations:
- **Image Selection**: Always use the **Image ID** (e.g., `9bc002c1d3b2`) not the image name
- **Version Tracking**: Tarball filename should reflect the actual version being deployed
- **Time-based Identification**: Use the `CREATED` timestamp to identify the correct image
- **Size Verification**: Newer images may have different sizes due to optimizations

This process ensures accurate production deployments with the exact same image that was tested in PT environment.

---

## Deployment Verification Checklist

### Post-Deployment Verification Steps

After any deployment, perform these verification steps:

#### 1. Infrastructure Verification
- [ ] **Pod Status**: All pods should be in `Running` state
- [ ] **Resource Usage**: Check CPU and memory consumption
- [ ] **Logs**: No error messages in application logs
- [ ] **Network**: All services are accessible

#### 2. Application Verification  
- [ ] **Login**: User authentication works correctly
- [ ] **Navigation**: All menu items and routing function
- [ ] **MFE Loading**: All micro-frontends load without errors
- [ ] **API Connectivity**: Backend services respond correctly
- [ ] **Browser Console**: No JavaScript errors

#### 3. Environment-Specific Checks
- [ ] **Configuration**: Verify helm values match environment requirements
- [ ] **Secrets**: Image pull secrets are configured (PT/PROD only)
- [ ] **Ingress**: URLs resolve correctly
- [ ] **TLS**: SSL certificates are valid

### Verification Commands

```bash
# Check pod status
kubectl -n {namespace} get pods

# Check pod logs
kubectl -n {namespace} logs -f {pod-name}

# Check service status
kubectl -n {namespace} get svc

# Check ingress configuration  
kubectl -n {namespace} get ingress

# Verify helm release
helm list -n {namespace}
```

---

## Environment Summary

| Environment | Jenkins | Branch | Jenkinsfile | Library Branch | Namespace | Verification URL |
|-------------|---------|--------|-------------|----------------|-----------|------------------|
| DEV | jenkins.tcsecp.com | develop | Jenkinsfile-dev-uat | main | ecp-apps | [ecpportal.tcsecp.com](https://ecpportal.tcsecp.com) |
| UAT/SIT | jenkins.tcsecp.com | release | Jenkinsfile-dev-uat | main | ecp-apps-uat | [uat-ecpportal.us-central-1.tcsecp.com](https://uat-ecpportal.us-central-1.tcsecp.com) |
| PT | jenkins.tcscloud.com | release | Jenkinsfile-pt | release-pt | ecp | [ecp.tcscloud.com](https://ecp.tcscloud.com) / [bff.tcscloud.com](https://bff.tcscloud.com) |
| PROD | Manual | release | N/A | N/A | TBD | [ecp.us-central-1.tcsecp.com](https://ecp.us-central-1.tcsecp.com) |

## Troubleshooting

### Pre-Deployment Checks

1. **Branch Readiness**:
   - Verify all code changes are committed and pushed
   - Ensure target branch has latest changes
   - Check for merge conflicts

2. **Dependencies**:
   - Verify all npm packages are available in Nexus
   - Check version compatibility between MFEs
   - Ensure utils-lib and design-system are up to date

3. **Configuration**:
   - Validate environment-specific values in helm files
   - Verify Jenkins parameters are correct
   - Check namespace and resource configurations

### Common Issues

1. **Build Dependencies Failed**:
   - Check Nexus npm repository connectivity
   - Verify .npmrc configuration
   - Ensure all MFE folders exist

2. **Docker Build Failed**:
   - Verify Docker registry credentials
   - Check Dockerfile syntax
   - Ensure base image availability

3. **Helm Deployment Failed**:
   - Verify Kubernetes connectivity
   - Check namespace exists
   - Validate Helm values file syntax

### Support Contacts

- **Development Issues**: Development Team
- **Jenkins Issues**: DevOps Team  
- **Production Deployment**: Satish's Team
- **Infrastructure**: Cloud Operations Team

---

## Security Notes

1. **Credentials**: Never commit credentials to repository
2. **Harbor Access**: Ensure proper authentication before pulling images
3. **Server Access**: Use secure connections and change default passwords
4. **Secrets**: Production secrets are managed separately from DEV/UAT

---

*Document Version: 1.0*  
*Last Updated: March 11, 2026*  
*Maintained By: Development Team*