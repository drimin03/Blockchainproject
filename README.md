# SecureVote - Blockchain Voting PWA

A modern, secure voting application built with React, TypeScript, and Firebase. This application is a Progressive Web App (PWA) that can be installed on mobile devices and desktops.

## Features

- 🔐 Secure authentication with Firebase
- 🗳️ Blockchain-inspired voting system
- 📱 Progressive Web App (PWA) with offline support
- 🖥️ Responsive design for all devices
- 🌙 Dark/light mode support
- 📊 Real-time vote tracking
- 🛡️ Admin dashboard for election management

## Progressive Web App (PWA)

This application is a fully functional PWA with the following features:

- Installable on mobile and desktop devices
- Offline support through service workers
- Fast loading with cached assets
- Responsive design for all screen sizes
- Push notification support (coming soon)

### PWA Installation

To install the app on your device:

1. Open the app in a modern browser (Chrome, Edge, Firefox, Safari)
2. Look for the install prompt or click the "Install" button in the browser
3. Follow the prompts to install the app to your home screen or desktop

On mobile devices:
- iOS: Tap the share button and select "Add to Home Screen"
- Android: Tap the install button in the address bar or three-dot menu

## Deployment

### Deploy to Vercel

This application is ready for deployment to Vercel. The required configuration files are included:

1. `vercel.json` - Handles routing for client-side navigation
2. PWA manifest and service worker files generated during build

To deploy to Vercel:

1. Push your code to a Git repository
2. Connect your repository to Vercel
3. Set the build command to `npm run build`
4. Set the output directory to `dist`
5. Deploy!

### Environment Variables

Make sure to set the following environment variables in your Vercel project:

```
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_firebase_measurement_id
```

## Development

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Create a `.env` file with your Firebase configuration
4. Run the development server: `npm run dev`

### Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the application for production
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── admin/          # Admin dashboard components and pages
├── components/     # Shared UI components
├── hooks/          # Custom React hooks
├── lib/            # Utility functions and services
├── pages/          # Application pages
├── scripts/        # Utility scripts
└── test/           # Test files
```

## Technologies Used

- React 18 with TypeScript
- Vite for build tooling
- Firebase for authentication and database
- Tailwind CSS for styling
- shadcn/ui components
- React Router for navigation
- TanStack Query for data fetching
- Workbox for PWA functionality

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.