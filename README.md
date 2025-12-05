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
├── backend/                     # Spring Boot backend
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
└── chess-engine-lab/           # React frontend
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

### Prerequisites
- Java 17+
- Node.js 18+
- Maven 3.8+

### Backend Setup

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### Frontend Setup

```bash
cd chess-engine-lab
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

### Environment Variables

Backend (`application.yml`):
```yaml
google:
  client:
    id: ${GOOGLE_CLIENT_ID}
    secret: ${GOOGLE_CLIENT_SECRET}

jwt:
  secret: ${JWT_SECRET}
```

Frontend (`.env`):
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
