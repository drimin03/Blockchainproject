import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create a simple script to copy favicon to the required sizes
const publicDir = path.join(__dirname, '../../public');

// For now, we'll just copy the favicon to the required names
// In a real app, you would want to generate proper sized images
try {
  fs.copyFileSync(path.join(publicDir, 'favicon.ico'), path.join(publicDir, 'logo192.png'));
  fs.copyFileSync(path.join(publicDir, 'favicon.ico'), path.join(publicDir, 'logo512.png'));
  console.log('Logo files created successfully!');
} catch (error) {
  console.error('Error creating logo files:', error);
}