# Restaurant gRPC Service with Kong API Gateway

A Restaurant menu management system using gRPC, Express.js frontend, MongoDB, and Kong API Gateway.

## Architecture

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────┐
│   Client    │────────▶│  Kong Gateway    │────────▶│ gRPC Server │
│  (Web UI)   │         │   (Port 8000)    │         │ (Port 30043)│
└─────────────┘         └──────────────────┘         └─────────────┘
                               │                             │
                               │                             ▼
                               │                      ┌─────────────┐
                               ▼                      │  MongoDB    │
                        ┌─────────────┐              └─────────────┘
                        │ Express App │
                        │ (Port 3000) │
                        └─────────────┘
```

## Prerequisites

- Node.js (v16+)
- Docker & Docker Compose
- MongoDB (local or cloud instance)
- grpcurl (optional, for testing)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_USER=your_mongodb_user
DATABASE_PASSWORD=your_mongodb_password
MONGO_URI=mongodb://localhost:27017/restaurant
PORT=3000
```

### 3. Start Kong API Gateway

```bash
# Start Kong and PostgreSQL with Docker Compose
docker-compose up -d

# Wait for Kong to be ready (about 30 seconds)
# Check Kong health
curl http://localhost:8001/

# Configure Kong routes and services
chmod +x setup-kong.sh
./setup-kong.sh
```

### 4. Start the gRPC Server

```bash
npm start
```

The gRPC server will start on `localhost:30043`.

### 5. Start the Express Client (Web UI)

```bash
npm run client
```

The web interface will be available at `http://localhost:3000`.

## Kong API Gateway Configuration

### Ports

- **8000** - Kong Proxy (HTTP) - Main entry point for HTTP traffic
- **8443** - Kong Proxy (HTTPS) - Secure entry point
- **8001** - Kong Admin API - Configure Kong programmatically
- **8002** - Kong Manager - Web GUI for Kong management
- **9000** - Kong Stream - gRPC proxy entry point
- **9443** - Kong Stream (SSL) - Secure gRPC proxy

### Services & Routes

Kong is configured with two services:

#### 1. Restaurant gRPC Service
- **Upstream**: `grpc://host.docker.internal:30043`
- **Route**: `/RestaurantService`
- **Access via Kong**: `localhost:9000`

#### 2. Restaurant Client Service (Express)
- **Upstream**: `http://host.docker.internal:3000`
- **Route**: `/`
- **Access via Kong**: `http://localhost:8000`

### Testing Kong Gateway

#### Test gRPC via Kong (requires grpcurl)

```bash
# Get all menu items
grpcurl -plaintext -d '{}' localhost:9000 RestaurantService/getAllMenu

# Get specific menu item by ID
grpcurl -plaintext -d '{"id": "your-menu-id"}' localhost:9000 RestaurantService/get

# Insert new menu item
grpcurl -plaintext -d '{"name": "Pad Thai", "price": 120}' localhost:9000 RestaurantService/insert
```

#### Test HTTP Client via Kong

```bash
# Access web UI through Kong
curl http://localhost:8000/

# Or open in browser
open http://localhost:8000/
```

### Kong Manager GUI

Access the Kong Manager web interface at `http://localhost:8002` to:
- View and manage services
- Configure routes
- Add plugins (rate limiting, authentication, logging, etc.)
- Monitor traffic

## API Endpoints

### gRPC Service Methods

1. **getAllMenu** - Get all menu items
2. **get** - Get a specific menu item by ID
3. **insert** - Add a new menu item
4. **update** - Update an existing menu item
5. **remove** - Delete a menu item

### Express Client Routes

- `GET /` - Display all menu items
- `POST /save` - Create new menu item
- `POST /update` - Update menu item
- `POST /remove` - Delete menu item

## Kong Plugins (Optional Enhancements)

Add plugins to Kong for additional functionality:

### Rate Limiting

```bash
curl -X POST http://localhost:8001/services/restaurant-grpc-service/plugins \
  --data name=rate-limiting \
  --data config.minute=100 \
  --data config.policy=local
```

### Request Logging

```bash
curl -X POST http://localhost:8001/services/restaurant-grpc-service/plugins \
  --data name=file-log \
  --data config.path=/tmp/kong-logs.txt
```

### Authentication (Key Auth)

```bash
curl -X POST http://localhost:8001/services/restaurant-grpc-service/plugins \
  --data name=key-auth
```

### IP Restriction

```bash
curl -X POST http://localhost:8001/services/restaurant-grpc-service/plugins \
  --data name=ip-restriction \
  --data config.allow=127.0.0.1
```

## Stopping Services

```bash
# Stop Kong and database
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## Troubleshooting

### Kong can't connect to services

Make sure your services use `host.docker.internal` instead of `localhost` when running in Docker. On Linux, you may need to add:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

to the Kong service in `docker-compose.yml`.

### gRPC connection refused

Ensure the gRPC server is running and listening on `0.0.0.0:30043` (not just `127.0.0.1`).

### MongoDB connection issues

Check your `.env` file has correct MongoDB credentials and the connection string is valid.

## Project Structure

```
restaurant/
├── client/
│   ├── client.js          # gRPC client
│   ├── index.js           # Express server
│   └── views/
│       └── menu.hbs       # Handlebars template
├── models/
│   └── Menu.js            # Mongoose schema
├── server/
│   ├── server.js          # gRPC server (Mongoose)
│   └── server_legacy.js   # gRPC server (in-memory)
├── docker-compose.yml     # Kong & PostgreSQL
├── kong-config.yml        # Kong declarative config
├── setup-kong.sh          # Kong setup script
├── restaurant.proto       # gRPC protocol definition
├── package.json
└── README.md
```

## License

ISC
