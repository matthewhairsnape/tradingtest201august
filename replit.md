# RAW SIGNAL v2 - AI-Powered Trading System

## Overview

RAW SIGNAL v2 is an autonomous AI-powered trading system designed to identify and execute high-conviction investment opportunities across defense, cybersecurity, rare earths, and critical infrastructure sectors. The system ingests real-world data from government filings, global contracts, mining permits, and geopolitical news to generate trading signals using Claude AI and execute trades through Interactive Brokers (IBKR).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a modern full-stack architecture with:

**Frontend**: React with TypeScript using Vite as the build tool
**Backend**: Express.js server with TypeScript  
**Database**: PostgreSQL with Drizzle ORM for type-safe database operations
**AI Integration**: Claude (Anthropic) for signal evaluation and reasoning
**Trading**: Interactive Brokers API integration for trade execution
**Real-time Communication**: WebSocket for live updates
**UI Framework**: Tailwind CSS with Radix UI components (shadcn/ui)

## Key Components

### Database Layer
- **Drizzle ORM** with PostgreSQL for data persistence
- Schema includes users, companies, signals, trades, portfolio states, and event queues
- Vector search capabilities for memory matching using pgvector
- Separate shared schema file for type safety across frontend/backend

### AI Service Layer
- **Claude Service** for signal evaluation and reasoning
- Memory context matching for pattern recognition
- Risk scoring and position sizing recommendations
- Continuous learning from trade outcomes

### Trading Infrastructure
- **IBKR Service** for trade execution with paper/live trading modes
- Portfolio management and position tracking
- Real-time order status monitoring
- Risk management controls and kill switch functionality

### Data Ingestion
- **Scraper Service** for automated data collection from multiple sources:
  - UK MOD contracts
  - SEC filings  
  - Mining permits
  - Corporate hiring pages
- Event queue system for processing raw data into actionable signals

### Real-time Communication
- **WebSocket Service** for live dashboard updates
- Push notifications for new signals, trade executions, and portfolio changes
- System status monitoring and health checks

## Data Flow

1. **Data Collection**: Scrapers continuously monitor external sources for relevant events
2. **Event Processing**: Raw data is queued and processed through Claude for signal generation
3. **Signal Evaluation**: AI evaluates events against historical patterns and memory context
4. **Risk Assessment**: Signals are scored for confidence, risk, and position sizing
5. **Trade Execution**: High-confidence signals trigger automated trades through IBKR
6. **Performance Tracking**: Trade outcomes feed back into the learning system
7. **Real-time Updates**: WebSocket pushes updates to the dashboard interface

## External Dependencies

### AI & Analysis
- **Anthropic Claude API** for signal evaluation and reasoning
- **Neon Database** serverless PostgreSQL hosting
- **pgvector** for embedding-based memory search

### Trading & Data
- **Interactive Brokers API** for trade execution
- **Web scraping infrastructure** using Playwright for data collection
- **Various financial data sources** (MOD, SEC, mining registries)

### Frontend Infrastructure
- **Radix UI** component primitives for accessible UI
- **Tailwind CSS** for styling
- **Tanstack Query** for server state management
- **Wouter** for client-side routing

## Deployment Strategy

The application is configured for deployment on Replit with:

- **Development**: Live reloading with Vite dev server and tsx for TypeScript execution
- **Production**: Compiled frontend served as static files with Express backend
- **Database**: Environment-based PostgreSQL connection via DATABASE_URL
- **Environment Variables**: Separate configuration for API keys and database credentials
- **Build Process**: Frontend compilation to `dist/public` and backend bundling with esbuild

The system includes comprehensive error handling, logging middleware, and health check endpoints for monitoring service availability. The modular architecture allows for independent scaling of different system components as trading volume and data processing requirements grow.