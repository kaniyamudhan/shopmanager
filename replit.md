# Overview

This is an e-commerce admin dashboard application built as a full-stack web application. The system provides comprehensive tools for managing an online store including products, orders, customers, payments, and business analytics. It features a React-based frontend with TypeScript and a Node.js/Express backend, using PostgreSQL as the primary database with Drizzle ORM for data management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with React and TypeScript using a modern component-based architecture:

- **UI Framework**: React with TypeScript for type safety
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas
- **Charts**: Chart.js with react-chartjs-2 for data visualization
- **Build Tool**: Vite for fast development and optimized production builds

The application follows a page-based structure with protected routes, featuring a sidebar navigation layout. Components are modular and reusable, with a clear separation between UI components and business logic.

## Backend Architecture

The backend is built with Node.js and Express following a RESTful API pattern:

- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Session-based authentication with bcrypt for password hashing
- **File Upload**: Multer for handling image uploads
- **API Structure**: RESTful endpoints organized by feature domains

The server implements middleware for logging, error handling, and authentication. Routes are organized by functionality (auth, products, orders, etc.) with proper validation and error handling.

## Database Design

The system uses PostgreSQL with a well-structured schema:

- **Users**: Core user authentication and profile data
- **Companies**: Business profile information linked to users
- **Products**: Product catalog with categories, pricing, and inventory
- **Orders**: Order management with line items and status tracking
- **Customers**: Customer information and relationship management
- **Payments**: Payment processing and transaction records
- **FAQs**: Content management for frequently asked questions

The schema includes proper relationships, constraints, and indexes for optimal performance.

## Authentication & Authorization

- **Strategy**: Session-based authentication using bcrypt for password security
- **Protection**: Route-level protection with authentication middleware
- **User Roles**: Role-based access control with admin privileges
- **Session Management**: Secure session handling with proper logout functionality

## File Management

- **Upload Handling**: Multer configuration for secure file uploads
- **Image Processing**: File type validation and size restrictions
- **Storage**: Local file storage with configurable paths
- **Security**: File type filtering to prevent malicious uploads

# External Dependencies

## Payment Processing
- **Stripe**: Primary payment processor with React Stripe.js integration
- **Features**: Payment method management, subscription handling, and transaction processing
- **Configuration**: Supports both test and production modes

## Database Service
- **Neon Database**: Serverless PostgreSQL database hosting
- **Connection**: WebSocket-based connection pooling for optimal performance
- **Migrations**: Drizzle Kit for database schema management

## Development Tools
- **Replit Integration**: Development environment integration with error overlays
- **Vite Plugins**: Hot module replacement and development tooling
- **TypeScript**: Full type safety across frontend and backend

## UI Components
- **Radix UI**: Unstyled, accessible component primitives
- **Lucide Icons**: Comprehensive icon library
- **Tailwind CSS**: Utility-first CSS framework

## Monitoring & Analytics
The application is structured to support analytics and monitoring through Chart.js integration and dashboard statistics, though specific analytics services can be added as needed.