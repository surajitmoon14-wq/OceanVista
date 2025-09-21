# Overview

WAVIX is a full-stack ocean hazard monitoring and reporting platform designed for India's coastline. The application enables crowdsourced reporting of ocean hazards like tsunamis, oil spills, high waves, and storm surges through an interactive web interface. It features AI-powered hazard analysis, real-time mapping, emergency SOS alerts, and multi-language support. The platform serves citizens, coastal residents, volunteers, and disaster management agencies with comprehensive situational awareness capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built as a modern React single-page application using:
- **React with TypeScript** for type-safe component development
- **Vite** as the build tool for fast development and optimized production builds
- **Tailwind CSS** with shadcn/ui components for consistent, responsive design
- **TanStack Query** for efficient server state management and API data fetching
- **Wouter** as a lightweight routing solution
- **Leaflet.js** for interactive mapping with support for multiple tile layers (dark/light themes)

The frontend follows a component-based architecture with clear separation between UI components, pages, and business logic. The design supports both dark and light themes with a comprehensive design system.

## Backend Architecture
The server uses a Node.js/Express foundation with:
- **Express.js** as the web framework handling API routes and middleware
- **TypeScript** throughout for type safety and better developer experience
- **In-memory storage** for development with interfaces designed for easy database migration
- **Modular service architecture** separating concerns like AI analysis, data storage, and route handling

The API follows RESTful conventions with dedicated endpoints for hazard reports, SOS alerts, chat messages, and feedback collection.

## Data Models
The application defines several core entities:
- **Hazard Reports**: User-submitted observations with location, description, hazard type, and AI analysis results
- **SOS Alerts**: Emergency location-based alerts with status tracking
- **Chat Messages**: Conversational AI interactions with language support
- **Users**: Basic authentication and identification system
- **Feedback**: User input collection for platform improvement

All models include proper validation schemas using Zod for runtime type checking.

## AI Integration
The platform incorporates AI-powered hazard analysis through:
- **OpenAI GPT integration** for natural language processing of hazard reports
- **Structured output parsing** to classify reports into predefined hazard categories
- **Confidence scoring** to assess the reliability of AI predictions
- **Fallback analysis** using keyword-based classification when AI services are unavailable

## Real-time Features
The application supports near real-time updates through:
- **Polling-based data refresh** for hazard reports and SOS alerts
- **Optimistic updates** for immediate user feedback
- **Auto-refresh intervals** configured for different data types based on urgency

# External Dependencies

## Database
- **Drizzle ORM** configured for PostgreSQL with schema definitions and migrations
- **Neon Database** integration for serverless PostgreSQL hosting
- Database schema supports all core entities with proper relationships and constraints

## AI Services
- **OpenAI API** for natural language processing and hazard classification
- Configured to use GPT-5 model for advanced text analysis capabilities

## Mapping Services
- **Leaflet.js** for interactive map rendering
- **OpenStreetMap** tiles for light theme mapping
- **CartoDB Dark** tiles for dark theme mapping
- Support for custom map overlays and markers

## UI Framework
- **Radix UI** components for accessible, unstyled primitives
- **shadcn/ui** component library built on Radix UI
- **Tailwind CSS** for utility-first styling
- **Lucide React** for consistent iconography

## Development Tools
- **Vite** for development server and build optimization
- **TypeScript** compiler for type checking
- **PostCSS** with Autoprefixer for CSS processing
- **ESBuild** for server-side bundling in production

## Session Management
- **connect-pg-simple** for PostgreSQL-based session storage
- Session configuration ready for user authentication implementation

The architecture is designed to be scalable and maintainable, with clear interfaces between components that allow for easy testing and future enhancements.