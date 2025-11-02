# zizazoom Web Application

## Overview

zizazoom is a comprehensive B2B platform that facilitates international trade and logistics. The application connects suppliers with various stakeholders in the supply chain, including overseas customs agents, shipping companies, local agents, partners, and buyers. The system manages the entire product lifecycle from listing to delivery, including order processing, shipment tracking, payment handling, and multi-role authentication.

The platform uses a modern full-stack architecture with React.js frontend, Node.js/Express backend, PostgreSQL database with Drizzle ORM, and real-time WebSocket communications for shipment tracking and notifications.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React.js with TypeScript**: Component-based UI using functional components and hooks
- **Wouter**: Lightweight client-side routing for navigation
- **TanStack Query**: Server state management and data fetching
- **Radix UI + Tailwind CSS**: Design system using shadcn/ui components with consistent styling
- **Context API**: Authentication state management through AuthProvider
- **Real-time Updates**: WebSocket integration for live notifications and shipment tracking

### Backend Architecture
- **Express.js Server**: RESTful API with middleware for authentication, error handling, and request logging
- **Passport.js Authentication**: Session-based authentication with local strategy and role-based access control
- **Multer File Upload**: Handles product images and videos with memory storage
- **WebSocket Server**: Real-time communication for notifications and status updates
- **Role-based Middleware**: Endpoint protection based on user roles (supplier, buyer, agents, etc.)

### Data Storage & Schema Design
- **PostgreSQL Database**: Relational database with Drizzle ORM for type-safe queries
- **Neon Serverless**: Cloud PostgreSQL provider with WebSocket support
- **Session Storage**: PostgreSQL-backed session store for authentication persistence
- **Complex Role System**: 9 distinct user roles with specific permissions and workflows
- **Comprehensive Schemas**: Users, products, orders, shipments, reviews, refunds, and notifications tables with proper relationships

### Authentication & Authorization
- **Multi-role Authentication**: Support for admin, supplier, various agent types, partners, and buyers
- **Session-based Security**: Encrypted sessions with secure cookies and CSRF protection
- **Password Security**: Scrypt-based password hashing with salt
- **Route Protection**: Role-specific middleware preventing unauthorized access
- **JWT Integration**: Ready for token-based authentication scaling

### Business Logic & Workflow
- **Multi-stage Shipment Tracking**: 8-stage supply chain workflow from supplier to buyer
- **Order Management**: Complete order lifecycle with payment integration
- **Product Catalog**: Rich product listings with images, videos, dimensions, and features
- **Notification System**: Real-time alerts for order status, shipment updates, and system events
- **Refund Processing**: Structured refund workflow with approval chains

## External Dependencies

### Payment Processing
- **Stripe Integration**: Complete payment processing with React Stripe.js components
- **Payment Intent API**: Secure payment handling with webhook support
- **Multiple Payment Methods**: Card payments with saved payment methods

### Database & Infrastructure
- **Neon Database**: Serverless PostgreSQL with connection pooling
- **Drizzle ORM**: Type-safe database queries and migrations
- **WebSocket Support**: Real-time features through ws library

### File Storage & Media
- **Multer**: File upload handling for product images and videos
- **Cloudinary Ready**: Architecture prepared for cloud media storage

### Development & Deployment
- **Vite**: Fast development server with hot module replacement
- **TypeScript**: Full type safety across frontend and backend
- **Replit Integration**: Development environment optimizations
- **ESBuild**: Production bundling for server-side code

### UI & Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Lucide Icons**: Consistent iconography throughout the application
- **Responsive Design**: Mobile-first approach with adaptive layouts