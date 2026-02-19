# DOXA: The Lost Galaxy - Product Requirements Document

## Original Problem Statement
Create an online sci-fi exploration and strategy game called "DOXA: The Lost Galaxy" - an idle/resource game inspired by RollerCoin with grand space exploration elements from Stellaris.

## Core Concept
- Hybrid of strategy and casual minigames
- Persistent online progression
- Cinematic intro screen with narrative
- 2D pixel art with modern effects

## User Personas
1. **Casual Gamers** - Want quick minigames to earn resources
2. **Strategy Enthusiasts** - Enjoy exploration and territory claiming
3. **Collectors** - Want to customize ships and collect resources

## Core Requirements

### Completed Features ✅

#### Ship Selection System (Dec 2025)
- Players choose between two animated pixel-art spaceships:
  - **PHOENIX CRUISER** - Balanced explorer with good shields/sensors
  - **IRON VANGUARD** - Heavy battleship with superior firepower
- Ships display on dashboard with animated GIFs, HUD overlay, and space background
- Ship stats: Speed, Shields, Firepower, Sensors
- Ship selection persisted to database

#### Character System (Legacy)
- Original commander customization system (replaced by ships)
- Still available in codebase but not used on dashboard

#### Minigames System
- **Space Invaders** - Classic arcade shooter
- **Planet Destruction** - Tapping game
- Earn "Operational Energy" from playing

#### Interactive Star Map
- Stellaris-style galaxy map with pan/zoom
- Orbiting planets with custom sprite sheet
- Fog of war discovery mechanic
- Territory claiming system

#### Resource System
- **Doxacoin (DXC)** - Primary currency
- **Diamandoxi** - Event crystals
- **Energy** - Used for actions

#### Authentication
- Google OAuth via Emergent Auth
- Demo mode for testing

### In Progress Features 🟡

#### Mobile Responsiveness
- Basic responsive classes added
- Touch controls for minigames pending
- Full page responsiveness pending

### Upcoming Features 📋

#### P0 - High Priority
- 2 more minigames
- Season Pass UI & backend
- Shipyard/Shop UI

#### P1 - Medium Priority
- Stripe payment integration
- Watch-to-earn ads (AdSense)
- Ship upgrade system

#### P2 - Lower Priority
- Crew system
- Leaderboards
- Events system

## Technical Architecture

### Frontend
- React with Tailwind CSS
- HTML5 Canvas for games/map
- Shadcn/UI components
- Sonner for toasts

### Backend
- FastAPI with Python
- MongoDB (motor async driver)
- Pydantic models

### Key API Endpoints
- `/api/auth/demo` - Demo session creation
- `/api/auth/session` - OAuth session exchange
- `/api/auth/me` - Get current user
- `/api/game/stats` - Get game statistics
- `/api/game/ship/update` - Update selected ship
- `/api/game/claim_reward` - Claim minigame rewards
- `/api/game/claim_territory` - Claim map territory

### Database Schema
```
users {
  user_id: string
  email: string
  name: string
  ship: { id, name, image, stats }
  balance: { coins, gems, energy }
  territories: string[]
  miners: object[]
  season_pass: object
}
```

## Key Files
- `/app/frontend/src/components/ShipSelector.jsx` - Ship selection modal
- `/app/frontend/src/components/ShipView.jsx` - Ship display component
- `/app/frontend/src/pages/Dashboard.jsx` - Main game dashboard
- `/app/frontend/src/pages/TerritoryMap.jsx` - Interactive galaxy map
- `/app/backend/server.py` - FastAPI backend

## Assets
- `/app/frontend/public/ship1.gif` - Phoenix Cruiser (animated)
- `/app/frontend/public/ship2.gif` - Iron Vanguard (animated)
- `/app/frontend/public/planets.png` - Planet sprite sheet
