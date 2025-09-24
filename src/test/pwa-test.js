// Simple test to verify PWA functionality
console.log('Testing PWA functionality...');

// Check if service worker is supported
if ('serviceWorker' in navigator) {
  console.log('Service Worker is supported');
  
  // Register the service worker
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('Service Worker registered with scope:', registration.scope);
      })
      .catch(error => {
        console.log('Service Worker registration failed:', error);
      });
  });
} else {
  console.log('Service Worker is not supported');
}

// Check if the app is installed
window.addEventListener('beforeinstallprompt', (e) => {
  console.log('Install prompt is available');
  e.preventDefault(); // Prevent the mini-infobar from appearing on mobile
});

// Check if the app is running as a PWA
if (window.matchMedia('(display-mode: standalone)').matches) {
  console.log('App is running in standalone mode (PWA)');
} else if (window.navigator.standalone === true) {
  console.log('App is running in standalone mode (iOS PWA)');
} else {
  console.log('App is running in browser mode');
}