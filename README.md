# NyayFlow - Legal Case Management System

## About

NyayFlow is a comprehensive legal case management system designed to streamline the tracking and management of legal cases. Built with modern web technologies, it provides an intuitive interface for managing cases, hearings, evidence, and notifications.

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Shadcn/ui
- TanStack Query (React Query)
- React Router
- React Hook Form
- Zod

### Backend
- Node.js
- Express.js
- SQLite
- sql.js
- JWT (jsonwebtoken)
- bcrypt
- cors

### Development Tools
- ESLint
- Vitest
- date-fns
- Lucide React (icons)

## Getting Started

### Prerequisites
- Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

### Installation

```sh
# Step 1: Navigate to the project directory
cd nyayflow

# Step 2: Install frontend dependencies
npm install

# Step 3: Navigate to server folder and install backend dependencies
cd server
npm install

# Step 4: Create database and add sample data
npm run migrate
npm run seed

# Step 5: Go back to main folder
cd ..
```

### Running the Application

You need to run both frontend and backend servers:

**Terminal 1 - Backend Server:**
```sh
cd server
npm start
```

**Terminal 2 - Frontend:**
```sh
npm run dev
```

### Access the Application
- Open browser: http://localhost:8082
- Default login: `user@example.com` / `password123`

## Features

- **Dashboard**: Overview of case statistics and analytics
- **Case Management**: Add, view, and manage legal cases
- **Priority Tracking**: Track case priorities and delays
- **Analytics**: Visual charts for case distribution and trends
- **Authentication**: Secure JWT-based user authentication
- **Local Database**: SQLite database with no cloud dependencies
