# Circuit-Zone: Electronics Components Marketplace

A full-featured MERN stack marketplace for electronic components.

## Features
- **User Roles**: Customer, Seller, and Admin.
- **Role-based Dashboards**: Specific interfaces for each user type.
- **Cart & Inventory**: Real-time stock reservation and auto-release.
- **Orders & Tracking**: Mock shipment tracking and delivery flow.
- **Payout System**: Commission management and seller wallet handling.
- **Returns & Refunds**: End-to-end return request processing.
- **Admin Analytics**: Comprehensive platform performance metrics.

## Tech Stack
- **Frontend**: React, Vite, TailwindCSS, React Router, React Hot Toast.
- **Backend**: Node.js, Express, Mongoose, JWT, Cookie-parser.
- **Database**: MongoDB (Local or Atlas compatible).

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or an Atlas URI)

### Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   Create a `.env` file based on `.env.example`.
4. Seed the database (Optional but recommended):
   ```bash
   node seed.js
   ```
5. Start the server:
   ```bash
   npm start
   ```

### Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## API Documentation
See [API.md](./API.md) for detailed endpoint information.

## Deployment
This application is designed to be compatible with MongoDB Atlas. Ensure your `MONGO_URI` in `.env` points to your Atlas cluster.
