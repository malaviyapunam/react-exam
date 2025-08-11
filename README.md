# Hotel Management System

A comprehensive hotel management system built with React, Redux, and Firebase. This application allows users to browse available rooms, make reservations, and manage their bookings.

## Features

- User authentication (register, login, logout)
- Browse and filter available rooms
- View detailed room information
- Make room reservations
- Manage existing reservations (view, update, cancel)
- Responsive design with Bootstrap

## Technologies Used

- React.js
- Vite (Build tool)
- Redux & Redux Thunk
- React Router
- Firebase (Authentication, Firestore)
- Bootstrap
- JSON Server (for development)

## Prerequisites

- Node.js and npm installed
- Firebase account (for production)

## Setup Instructions

### 1. Clone the repository

```bash
git clone <repository-url>
cd hotel-management-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Firebase

1. Create a Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password) and Firestore Database
3. Update the Firebase configuration in `src/firebase/config.js` with your project credentials

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Start JSON Server (for development)

```bash
npm run server
```

This will start the JSON Server on port 5000, serving the data from `db.json`.

### 5. Start the React application

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
├── public/             # Static assets
├── src/
│   ├── components/     # React components
│   ├── firebase/       # Firebase configuration
│   ├── redux/          # Redux store, actions, and reducers
│   │   ├── actions/    # Action creators
│   │   └── reducers/   # Reducers
│   ├── App.jsx         # Main App component
│   └── index.jsx       # Entry point
├── index.html          # HTML entry point
└── vite.config.js      # Vite configuration
```

## Deployment

To deploy the application to production:

1. Build the project

```bash
npm run build
```

This will create a `dist` directory with the production build.

2. Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init
# When asked about the public directory, specify 'dist'
firebase deploy
```

## License

This project is licensed under the MIT License.