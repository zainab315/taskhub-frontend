# TaskHub - Task Management Application

TaskHub is a task management application built with React and Node.js.

## Features
- Create new tasks
- View all tasks
- Edit task titles
- Delete tasks
- Mark tasks as completed or pending
- Filter tasks by status
- Dashboard with task statistics
- Responsive user interface

## Technology Stack
- React
- Vite
- JavaScript
- CSS
- Node.js
- Express.js
- PostgreSQL
- Docker

## Prerequisites
- Node.js and npm
- Docker Desktop
- Git

## Installation

Clone the repository:

    git clone https://github.com/zainab315/taskhub-frontend.git

Open the project:

    cd taskhub-frontend

Install dependencies:

    npm install

Configure the API URL in your .env file:

    VITE_API_URL=http://localhost:3000

Start the development server:

    npm run dev

Open http://localhost:5173 in your browser.

## Backend Repository

https://github.com/zainab315/taskhub-backend

The backend API must be running for task management features to work.

## License
This project is developed for educational purposes.

## Live Deployment

- **Frontend:** https://gray-mushroom-0bedd1700.8.azurestaticapps.net
- **Backend API:** https://taskhub-api.duckdns.org
- **API Health Check:** https://taskhub-api.duckdns.org/api/health

The frontend is deployed using Azure Static Web Apps.
The backend API runs on Azure Virtual Machine Scale Set instances.
PostgreSQL is hosted privately in the Azure virtual network.

The application supports creating, viewing, editing, deleting, and
marking tasks as completed or pending. Task data is stored in PostgreSQL.

Frontend deployment is automated through GitHub Actions.
