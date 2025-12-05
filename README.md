# Enma Chess Engine

A full-stack chess application with a style-controllable Monte Carlo Tree Search (MCTS) engine.

## Features

### Backend (Spring Boot / Java)
- **Style-Based MCTS Engine**: Supports multiple playing styles (aggressive, solid, positional, training)
- **REST API**: Engine move requests, game analysis, game persistence
- **WebSocket Support**: Real-time streaming of engine analysis
- **Google OAuth**: Secure authentication
- **User Statistics**: Track games, win rates, and training progress
- **Game Persistence**: Save and review past games

### Frontend (React / TypeScript)
- **Modern UI**: Built with React, Tailwind CSS, and Framer Motion
- **Interactive Chessboard**: react-chessboard with smooth animations
- **Real-time Analysis**: Live evaluation bar and move analysis
- **Responsive Design**: Works on desktop and mobile

## Project Structure

```
Enma - Chess Engine/
├── docker-compose.yml          # Docker Compose orchestration
├── .env.example                # Environment variables template
├── init-db/                    # PostgreSQL initialization scripts
│   └── 01-init.sql
├── backend/                    # Spring Boot backend
│   ├── Dockerfile              # Backend container definition
│   ├── src/main/java/com/chess/
│   │   ├── config/             # Security, WebSocket, CORS config
│   │   ├── controller/         # REST and WebSocket controllers
│   │   ├── dto/                # Data transfer objects
│   │   ├── engine/             # MCTS engine implementation
│   │   ├── entity/             # JPA entities
│   │   ├── repository/         # Data repositories
│   │   ├── security/           # JWT authentication
│   │   └── service/            # Business logic
│   └── pom.xml
│
└── frontend/                   # React frontend
    ├── Dockerfile              # Frontend container definition
    ├── nginx.conf              # Nginx configuration
    ├── src/
    │   ├── components/         # React components
    │   ├── lib/                # API service, utilities
    │   ├── pages/              # Page components
    │   └── stores/             # Zustand state management
    └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/google` - Authenticate with Google OAuth
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Engine
- `POST /api/engine/move` - Get best move for a position
- `POST /api/engine/analyze` - Analyze a game (PGN)
- WebSocket `/ws/engine` - Real-time engine streaming

### Games
- `POST /api/game/save` - Save a completed game
- `GET /api/game/{id}` - Get a saved game
- `GET /api/game/my-games` - Get user's games

### User Stats
- `GET /api/user/stats` - Get user statistics
- `POST /api/user/stats` - Update training progress

## Engine Configuration

```json
{
  "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "config": {
    "style": "aggressive",     // aggressive | solid | positional | training
    "rating": 1500,            // 400-3000
    "simulations": 5000,       // 100-50000
    "randomness": 0.1,         // 0.0-1.0
    "explorationConstant": 1.414,
    "maxTimeMs": 2000          // Max search time
  }
}
```

## Getting Started

### 🐳 Docker Deployment (Recommended)

The easiest way to run the application is using Docker Compose.

#### Prerequisites
- Docker Engine 20.10+
- Docker Compose 2.0+

#### Quick Start

1. **Clone the repository and navigate to the project directory**

2. **Configure environment variables**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env with your values (especially Google OAuth credentials)
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost
   - Backend API: http://localhost:8080
   - PostgreSQL: localhost:5432

#### Docker Services

| Service | Description | Port |
|---------|-------------|------|
| `frontend` | React app served via Nginx | 80 |
| `backend` | Spring Boot API | 8080 |
| `postgres` | PostgreSQL database | 5432 |
| `redis` | Redis cache | 6379 |

#### Useful Docker Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend

# Stop services
docker-compose down

# Stop and remove volumes (clean reset)
docker-compose down -v

# Rebuild images
docker-compose build --no-cache

# Restart a specific service
docker-compose restart backend
```

---

### Manual Development Setup

#### Prerequisites
- Java 17+
- Node.js 18+
- Maven 3.8+
- PostgreSQL 14+ (or use Docker for just the database)

#### Database Setup (PostgreSQL)

Option 1: Using Docker for database only
```bash
docker run -d \
  --name enma-postgres \
  -e POSTGRES_DB=enmadb \
  -e POSTGRES_USER=enma \
  -e POSTGRES_PASSWORD=enma_secret_password \
  -p 5432:5432 \
  postgres:16-alpine
```

Option 2: Local PostgreSQL installation
- Create database: `enmadb`
- Create user: `enma` with password

#### Backend Setup

```bash
cd backend

# Set environment variables
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/enmadb
export SPRING_DATASOURCE_USERNAME=enma
export SPRING_DATASOURCE_PASSWORD=enma_secret_password

mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

#### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

### Environment Variables

#### Docker (.env file)
```env
# Database
POSTGRES_DB=enmadb
POSTGRES_USER=enma
POSTGRES_PASSWORD=your_secure_password

# Redis
REDIS_PASSWORD=your_redis_password

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# JWT
JWT_SECRET=your-super-secret-jwt-key-minimum-256-bits

# CORS
CORS_ALLOWED_ORIGINS=http://localhost,http://localhost:80
```

#### Backend (application.yml)
```yaml
google:
  client:
    id: ${GOOGLE_CLIENT_ID}
    secret: ${GOOGLE_CLIENT_SECRET}

jwt:
  secret: ${JWT_SECRET}

spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/enmadb
    username: enma
    password: your_password
```

#### Frontend (.env)
```
VITE_API_URL=http://localhost:8080
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

## Engine Styles

| Style | Description | Best For |
|-------|-------------|----------|
| **Aggressive** | Prioritizes attacks, sacrifices for initiative | Testing tactical awareness |
| **Solid** | Safe, defensive play | Learning endgame technique |
| **Positional** | Strategic long-term planning | Improving positional understanding |
| **Training** | Adjustable strength with intentional mistakes | Beginners learning fundamentals |

## Tech Stack

### Backend
- Spring Boot 3.2
- Spring Security with JWT
- Spring WebSocket
- JPA / Hibernate
- PostgreSQL (production) / H2 (development)

### Frontend
- React 18 with TypeScript
- Vite
- Tailwind CSS
- Shadcn UI
- Framer Motion
- Chess.js & react-chessboard
- Zustand

## License

MIT License
