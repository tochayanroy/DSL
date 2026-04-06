# Library Management System - Frontend

A modern, responsive React frontend for the Library Management System built with Vite, React Router, and Tailwind CSS.

## Features

- 🔐 User Authentication (Login/Register)
- 📚 Book Browsing with Advanced Search & Filters
- 👤 User Profile Management
- 📖 Book Details with PDFs
- 🔔 Real-time Notifications
- 🖼️ Image Gallery
- 👨‍💼 Admin/Librarian Dashboard
- 📱 Fully Responsive Design
- 🎨 Beautiful UI with Tailwind CSS

## Tech Stack

- **React 18** - UI Library
- **Vite** - Build Tool
- **React Router v6** - Routing
- **Tailwind CSS** - Styling
- **Axios** - API Calls
- **Lucide React** - Icons
- **React Hot Toast** - Notifications
- **date-fns** - Date Formatting

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
Create a `.env` file with:
```env
VITE_API_URL=http://localhost:5000
```

3. Start development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/      # Reusable components
├── context/         # React Context (Auth)
├── pages/           # Page components
├── services/        # API service layer
├── App.jsx          # Main app component
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Features by Role

### User
- Browse and search books
- View book details
- Manage profile
- View notifications
- Access gallery

### Admin/Librarian
- All user features
- Manage books
- Manage users
- Issue/return books
- Manage categories
- Upload gallery images

## API Integration

The frontend connects to the backend API at `http://localhost:5000` by default. All API calls are handled through the service layer in `src/services/api.js`.

## Responsive Design

The application is fully responsive and works seamlessly on:
- 📱 Mobile devices
- 📱 Tablets
- 💻 Desktops

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
