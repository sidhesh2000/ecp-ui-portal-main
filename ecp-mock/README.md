# ECP Mock - API Mock Server

> A Node.js-based mock server providing API endpoints for local development and testing of the ECP Portal microfrontend ecosystem. Serves as a fallback when real APIs are unavailable and provides consistent mock data for development workflows.

## Purpose in ECP Architecture

ECP Mock serves as the **Development API Provider** when real backend services are unavailable:

- **Local Development**: Provides mock APIs when working without VM access
- **Backend Development**: Allows frontend development to continue when backend APIs are down
- **Testing**: Consistent mock responses for automated testing scenarios
- **Offline Development**: Complete frontend development capability without network dependencies

### Integration Points

- **ecp-store**: Uses mock server for API calls when `BASE_URL` is set to `http://localhost:8080`
- **All Microfrontends**: Can configure their API base URL to point to mock server
- **Gateway Fallback**: Alternative when `https://ecpportal.tcsecp.com/ecp-gateway` is unavailable

## Quick Start

### Start Mock Server
```bash
# Navigate to mock server directory
cd ecp-mock

# Install dependencies
npm install

# Start the server
npm start
# or
node index.js
```

The server will start on `http://localhost:8080`

### Configure Microfrontends to Use Mock Server

Update the `BASE_URL` in any microfrontend's `vite.config.ts`:

```typescript
// In ecp-store/vite.config.ts (or any other MFE)
define: {
  'process.env': {
    BASE_URL: 'http://localhost:8080',  // Points to mock server
  }
}
```

## API Configuration Hierarchy

The ECP ecosystem uses this API priority order:

1. **Gateway (Primary)**: `https://ecpportal.tcsecp.com/ecp-gateway`
2. **Gateway Mock**: `https://ecpportal.tcsecp.com/ecp-gateway/mock`
3. **Direct Python APIs**: `https://172.10.10.224`
4. **Local Mock Server**: `http://localhost:8080` ⬅️ **This Service**

## Features

### Mock API Endpoints
- **Compute APIs**: Virtual machine and instance management endpoints
- **Network APIs**: Network infrastructure and security group endpoints  
- **Storage APIs**: Volume and snapshot management endpoints
- **Authentication APIs**: Login and user management endpoints

### Development Features
- **CORS Enabled**: Allows cross-origin requests from microfrontends
- **Swagger Documentation**: API documentation available at `/api-docs`
- **File Upload Support**: Mock endpoints for file upload scenarios
- **Consistent Responses**: Predictable mock data for testing

### Scripts
| Script | Purpose |
|--------|---------|
| `npm start` | Start the mock server on port 8080 |
| `npm run compare:mock-swagger` | Compare mock endpoints with Swagger specs |
| `npm run compare:bff-mock` | Compare Backend-for-Frontend APIs with mock |
| `npm run fix-bff-csv` | Fix BFF CSV format for API comparison |

## Usage Scenarios

### Scenario 1: Local Development
```bash
# When working locally without VM access
cd ecp-mock
npm start

# Configure microfrontends to use mock server
# Start development with ecp-dev-tools
cd ../ecp-dev-tools
.\launch-ecp-dev.bat
```

### Scenario 2: Backend Development Phase
```bash
# When backend APIs are being developed/updated
cd ecp-mock
npm start

# All microfrontends can continue development with mock data
```

### Scenario 3: Testing Environment
```bash
# For consistent test data in automated testing
cd ecp-mock
npm start

# Run tests against predictable mock responses
```

## API Documentation

### Swagger UI
Visit `http://localhost:8080/api-docs` when the server is running to view:
- Complete API endpoint documentation
- Request/response schemas
- Interactive API testing interface

### Mock Data Files
- `data/`: Contains mock JSON responses 
- `routes/`: API route definitions and handlers
- `mocked-apis-list.csv`: Complete list of available mock endpoints

## Configuration Files

| File | Purpose |
|------|---------|
| `index.js` | Main server entry point |
| `package.json` | Dependencies and scripts |
| `mocked-apis-list.csv` | List of available mock endpoints |
| `python-api-swagger.json` | Swagger specification for Python APIs |

## Troubleshooting

### Common Issues

**Port 8080 Already in Use**:
```bash
# Find process using port 8080
netstat -ano | findstr :8080
taskkill /PID <PID_NUMBER> /F

# Or modify port in index.js
```

**CORS Errors**:
- Mock server has CORS enabled by default
- Ensure microfrontend is configured to use `http://localhost:8080`

**Mock Data Not Loading**:
```bash
# Check server logs for errors
node index.js

# Verify API endpoints at http://localhost:8080/api-docs
```

### Integration with Development Workflow

**With Auto Start** (via ecp-dev-tools):
1. Start mock server first: `cd ecp-mock && npm start`  
2. Configure microfrontends to use mock server
3. Run development environment: `cd ecp-dev-tools && .\launch-ecp-dev.bat`

**With Manual Start**:
1. Start mock server: `cd ecp-mock && npm start`
2. Build and start microfrontends manually
3. All API calls will use mock data

## Best Practices

1. **Keep Mock Server Running**: Start it before other microfrontends
2. **Consistent Mock Data**: Use predictable IDs and responses for testing
3. **Update Mock Endpoints**: Keep mock APIs in sync with real API changes  
4. **Use for Offline Development**: Enables complete development without network access
5. **Document Changes**: Update `mocked-apis-list.csv` when adding new endpoints