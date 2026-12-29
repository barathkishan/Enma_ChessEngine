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
Enma_ChessEngine/
├── .github/workflows/
│   └── maven.yml               # Backend CI (JDK 17, mvn package)
├── backend/                    # Spring Boot backend
│   ├── Dockerfile              # Backend container definition
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/chess/
│       │   ├── config/         # Security, WebSocket, CORS config
│       │   ├── controller/     # REST and WebSocket controllers
│       │   ├── dto/            # Data transfer objects
│       │   ├── engine/         # MCTS engine implementation
│       │   ├── entity/         # JPA entities
│       │   ├── model/          # Board / move model
│       │   ├── repository/     # Data repositories
│       │   ├── security/       # JWT authentication
│       │   └── service/        # Business logic
│       └── resources/
│           └── application.yml # Port 8080, engine/rate-limit defaults
└── frontend/                   # React frontend
    ├── Dockerfile              # Frontend container definition
    ├── nginx.conf              # Nginx configuration
    ├── .env.example            # VITE_API_URL, VITE_GOOGLE_CLIENT_ID
    ├── package.json            # Scripts: dev, build, preview, lint
    └── src/
        ├── components/         # React components
        ├── contexts/           # React contexts
        ├── hooks/              # Custom hooks
        ├── lib/                # API service, utilities
        ├── pages/              # Page components
        └── stores/             # Zustand state management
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

There is no Docker Compose setup in this repository. Run the backend and
frontend directly as below; `backend/Dockerfile` and `frontend/Dockerfile`
exist if you want to build the two images individually.

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- PostgreSQL 14+ (optional: without datasource settings the backend uses the
  embedded H2 database on the classpath; see `backend/pom.xml`)

### Backend

```bash
cd backend
mvn spring-boot:run
```

The backend starts on `http://localhost:8080` (see
`backend/src/main/resources/application.yml`).

To use PostgreSQL instead of embedded H2, point Spring at it before starting:

```bash
docker run -d \
  --name enma-postgres \
  -e POSTGRES_DB=enmadb \
  -e POSTGRES_USER=enma \
  -e POSTGRES_PASSWORD=your-password \
  -p 5432:5432 \
  postgres:16-alpine

export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/enmadb
export SPRING_DATASOURCE_USERNAME=enma
export SPRING_DATASOURCE_PASSWORD=your-password
mvn spring-boot:run
```

Build / test only:

```bash
cd backend
mvn -B package
```

### Frontend

```bash
cd frontend
cp .env.example .env   # then set VITE_GOOGLE_CLIENT_ID in .env
npm install
npm run dev
```

The frontend starts on `http://localhost:5173` (port set in
`frontend/vite.config.ts`) and talks to the backend at `VITE_API_URL`
(default `http://localhost:8080` in `frontend/.env.example`).

Other scripts from `frontend/package.json`: `npm run build`,
`npm run preview`, `npm run lint`.

### Environment Variables

Frontend (`frontend/.env`, template in `frontend/.env.example`):

```
VITE_API_URL=http://localhost:8080
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

Backend: no `.env` file is read. Configure through
`backend/src/main/resources/application.yml` or standard Spring environment
variables such as `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` and
`SPRING_DATASOURCE_PASSWORD` shown above.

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
