# Hotel Builder Backend

A comprehensive hotel management backend system built with Node.js, TypeScript, and Express.js.

## Overview

Hotel Builder Backend is a full-featured backend solution designed for hotel management. It provides APIs for managing hotels, rooms, bookings, users, and more. The system includes authentication, authorization, payment processing, email notifications, and file uploads.

## Features

- **Hotel Management**: Create, update, and manage hotel properties
- **Room Management**: Manage room types, inventory, and pricing
- **Booking System**: Handle reservations and guest information
- **User Authentication**: JWT-based authentication with social login support
- **Role-based Access Control**: Different permission levels for owners, staff, and admins
- **Payment Integration**: Stripe integration for subscriptions and payments
- **Email Services**: Automated email notifications using Resend
- **File Uploads**: Support for hotel and room images
- **Security**: Helmet, rate limiting, CSRF protection, and other security measures
- **Database**: Prisma ORM with support for multiple databases
- **Job Queues**: Background job processing with Bull and Redis

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: Prisma ORM (supports PostgreSQL, MySQL, SQLite)
- **Authentication**: Passport.js with JWT strategy
- **Payment**: ---
- **Email**: Nodemailer and Resend
- **Caching/Queues**: Redis with Bull
- **Validation**: Express-validator and Zod
- **Logging**: Winston logger
- **Testing**: Jest
- **File Upload**: Multer

## Modules Documentation

## Installation

1. Clone the repository
2. Install dependencies:
    ```bash
    pnpm install
    ```
3. Set up environment variables:
    ```bash
    cp .env.example .env
    # Edit .env with your configuration
    ```
4. Run migrations and build:
    ```bash
    pnpm run migrate
    ```
5. Build the project:
    ```bash
    pnpm run build
    ```

# development

6. Start the server in development mode:
    ```bash
    pnpm run start:dev
    ```
7. Run tests:
    ```bash
    pnpm run test
    ```

# Project Structure

    ├── src/
    │   ├── config/          # Configuration files
    │   ├── controllers/     # Request handlers
    │   ├── emails/          # Email templates
    │   ├── jobs/            # Background job queues
    │   ├── middleware/      # Express middleware
    │   ├── models/          # Data models
    │   ├── routes/          # API route definitions
    │   ├── services/        # Business logic
    │   ├── types/           # TypeScript type definitions
    │   ├── utils/           # Utility functions
    │   └── validators/      # Request validation schemas
    ├── scripts/             # Utility scripts
    ├── tests/               # Test files
    ├── package.json
    └── tsconfig.json

### Environment Variables

The application requires several environment variables to function properly. Check the .env file for required variables.
