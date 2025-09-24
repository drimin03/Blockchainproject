# Admin Panel Documentation

## Overview
The admin panel provides a comprehensive interface for managing digital elections, voters, and system settings. It follows a Notion-style design for a clean and intuitive user experience.

## Features

### 1. Dashboard
- Overview of all elections
- Statistics and metrics
- Quick access to common actions

### 2. Create Election
- Set up new digital elections
- Define election details (title, description, dates)
- Add candidates with names and affiliations
- Manage candidate lists

### 3. Manage Voters
- View and search registered voters
- Add individual voters
- Bulk import voter lists
- Export voter data

### 4. Settings
- Organization configuration
- Security settings
- Notification preferences
- Appearance customization

## Access
To access the admin panel, navigate to `/admin/login` and use admin credentials.

## Routes
- `/admin` - Admin dashboard
- `/admin/create` - Create new election
- `/admin/voters` - Manage voters
- `/admin/settings` - Admin settings

## Services
The admin panel uses the following services:
- `electionService.ts` - For election management
- `voterService.ts` - For voter management
- `adminService.ts` - For admin authentication

## Security
- Admin authentication required for all admin routes
- Session management with localStorage
- Protected routes with guard hooks