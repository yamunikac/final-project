# Library Management System

A complete, production-ready Library Management System built with Node.js, Express, MongoDB, Mongoose, and vanilla JavaScript.

## Features

- Dashboard with statistics
- Add, view, update, and delete books
- Search books
- Issue and return books
- Responsive modern UI
- Form validation and notifications
- RESTful API and MVC structure
- Seed data for quick setup

## Project Structure

- backend/: Express.js API, Mongoose models, routes, controllers, and seed files
- frontend/: Responsive HTML, CSS, and JavaScript client

## Getting Started

1. Install dependencies at the project root:
   ```bash
   npm install
   ```

2. Copy the environment file and update values if needed:
   ```bash
   cp backend/.env.example backend/.env
   ```

3. Seed the database with initial data:
   ```bash
   npm run seed
   ```

4. Start the application:
   ```bash
   npm start
   ```

5. Open your browser at:
   ```text
   http://localhost:5000/dashboard.html
   ```

## API Endpoints

- GET /dashboard
- POST /books
- GET /books
- GET /books/:id
- PUT /books/:id
- DELETE /books/:id
- POST /issue
- GET /issue
- PUT /return/:id

## Notes

If MongoDB is not running locally, the app will fall back to an in-memory store so the UI and API can still be exercised.
