# StarEvents Ticketing System

A professional, web-based event ticketing platform built with the MERN stack principle (SQLite variant).

## Features
- **User Roles**: Customer, Organizer, Administrator.
- **Event Management**: Create, Edit, Delete events and venues.
- **Booking System**: Real-time inventory, secure checkout flow, transactional integrity.
- **E-Tickets**: QR-code generation for confirmed bookings.
- **Analytics**: Sales dashboards and system-wide reporting.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Axios, React Router, React Toastify.
- **Backend**: Node.js, Express.js, SQLite3.
- **Security**: JWT Authentication, BCrypt, Role-Based Access Control.

## Prerequisites
- Node.js (v16+)
- npm

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd EventTicketingSystem
```

### 2. Backend Setup
```bash
cd server
npm install
```
- Create a `.env` file in `server/` (Optional, defaults exist):
```env
PORT=3000
JWT_SECRET=your_secure_secret
```
- Initialize Database:
  The system automatically creates `event_ticketing.db` on first run.

### 3. Frontend Setup
```bash
cd client
npm install
```

## Running the Application

### Start the Server
```bash
cd server
node index.js
```
Server runs at `http://localhost:3000`.

### Start the Client
```bash
cd client
npm run dev
```
Client runs at `http://localhost:5173`.

## default Credentials (for Testing)
*Note: You may need to register these first if the DB is fresh.*

- **Organizer**: `org@example.com` / `password123`
- **Admin**: `admin@starevents.com` / `admin123` (Manually update role in DB or use register flow and update DB)

## Project Structure
- `server/models`: Database interaction layer.
- `server/controllers`: Business logic.
- `client/src/pages`: React views.
- `client/src/context`: Global state (Auth).
"# EventTicketingSystem" 
