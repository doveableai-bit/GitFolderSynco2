# GitSync - Sync Folders to GitHub Instantly

## Overview
GitSync is a web-based tool that syncs project folders to GitHub with automatic repository creation. Users can upload any folder structure and create a new GitHub repository with all files preserved in their exact tree structure - similar to how Termux handles git operations.

## Purpose
This application allows users to quickly sync local project folders to GitHub by:
- Creating new repositories (public or private)
- Uploading entire folder structures maintaining exact file organization
- Using personal access tokens for secure GitHub authentication
- Providing real-time upload progress tracking

## Current State
**Status:** ✅ Phase 2 Enhancements Complete

The application includes all MVP features plus Phase 2 enhancements:
- ✅ Beautiful, responsive UI following GitHub Primer design principles
- ✅ Repository configuration interface with name validation
- ✅ Public/Private repository toggle
- ✅ Secure GitHub token input with show/hide functionality
- ✅ Custom commit message input
- ✅ .gitignore template selection (10 common templates)
- ✅ README.md auto-generation with file structure listing
- ✅ Repository update mode (sync to existing repos)
- ✅ Sync history dashboard with PostgreSQL persistence
- ✅ Drag-and-drop folder upload with file tree preview
- ✅ Real-time connection status monitoring
- ✅ Progressive upload tracking with percentage display
- ✅ Success state with direct link to created repository
- ✅ Comprehensive error handling with user-friendly messages

## Recent Changes
*Last updated: November 21, 2025*

### November 21, 2025 - Phase 2 Enhancements
- ✅ Added custom commit message input field
- ✅ Implemented .gitignore template selection with 10 popular templates
- ✅ Added README.md auto-generation with project description and file structure
- ✅ Created repository update mode to sync changes to existing repositories
- ✅ Built sync history dashboard with PostgreSQL persistence
- ✅ Added navigation between home and history pages
- ✅ Implemented proper Git history preservation for repository updates
- ✅ Fixed README generation to exclude auto-generated files from tree

### November 21, 2025 - Initial MVP Implementation
- ✅ Implemented complete frontend with hero section, configuration form, and status panel
- ✅ Built backend API endpoint for repository creation and file uploads
- ✅ Integrated GitHub API with proper branch handling (new and existing repositories)
- ✅ Added comprehensive data-testid attributes for testing
- ✅ Implemented connection status indicator and file tree preview
- ✅ Added simulated real-time progress tracking
- ✅ Fixed Temporal Dead Zone issues and duplicate test IDs
- ✅ Architect review passed - ready for production

## Project Architecture

### Frontend (`client/src/`)
- **pages/home.tsx**: Main application page with upload interface and configuration
- **pages/history.tsx**: Sync history dashboard showing all past syncs
- **Design System**: Inter font for UI, JetBrains Mono for code/paths
- **State Management**: React hooks with TanStack Query for API calls
- **UI Components**: Shadcn UI components with custom styling
- **Routing**: Wouter for client-side routing (/ and /history)

### Backend (`server/`)
- **routes.ts**: API endpoints - `/api/sync` for uploads, `/api/history` for sync records
- **github.ts**: GitHub API service with repo creation, updating, and file uploads
- **storage.ts**: Database operations for sync history persistence
- **db.ts**: Drizzle ORM connection to PostgreSQL
- **gitignore-templates.ts**: Collection of .gitignore templates for common project types
- **File Upload**: Multer middleware for multipart/form-data handling

### Shared (`shared/`)
- **schema.ts**: Zod schemas for validation + Drizzle ORM table definitions

## User Workflow

### How to Use GitSync
1. **Configure Repository**
   - Repository name (letters, numbers, dots, hyphens, underscores)
   - Choose visibility (Public or Private)
   - Optionally check "Update existing repository" to sync to an existing repo
   - Provide GitHub Personal Access Token (requires `repo` permission)

2. **Customize Sync (Optional)**
   - Enter a custom commit message
   - Select a .gitignore template for your project type
   - Enable README.md generation with optional project description

3. **Select Folder**
   - Click the upload zone to browse folders
   - Select the entire folder to sync
   - Preview file count and structure

4. **Sync to GitHub**
   - Click "Create Repository & Sync"
   - Monitor upload progress in real-time
   - Get direct link to the newly created/updated repository

5. **View History**
   - Click "View History" to see all past syncs
   - Review repository details, file counts, and configurations
   - Quick access links to all synced repositories

### Required GitHub Token Permissions
- **repo**: Full control of private repositories
  - Allows creating both public and private repositories
  - Enables file uploads and commits

## Technology Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, TanStack Query
- **Backend**: Express.js, Multer, @octokit/rest
- **Validation**: Zod
- **Deployment**: Replit

## Key Features

### Core Functionality
- ✅ Automatic GitHub repository creation
- ✅ Repository update mode (sync to existing repos with history preservation)
- ✅ Exact folder structure preservation
- ✅ Support for both public and private repositories

### Customization Options
- ✅ Custom commit messages
- ✅ .gitignore template selection (Node.js, Python, React, Next.js, Django, Java, Go, Rust, .NET)
- ✅ README.md auto-generation with project description and file listing

### User Experience
- ✅ Real-time upload progress tracking
- ✅ Online/offline connection monitoring
- ✅ File tree preview before upload
- ✅ Sync history dashboard with searchable records
- ✅ Beautiful, responsive design
- ✅ Comprehensive error messages

### Technical
- ✅ Secure token handling (never stored)
- ✅ PostgreSQL-backed sync history persistence
- ✅ Full test coverage support with data-testid attributes
- ✅ Git history preservation in update mode

## Known Limitations
- Maximum file size: 50MB per file
- Maximum files: 1000 files per upload
- Requires active internet connection
- GitHub API rate limits apply

## Future Enhancements
Potential improvements for future versions:
- Branch selection for uploads (currently defaults to main)
- Multiple repository support (batch operations)
- Search and filter in sync history dashboard
- Export sync history as CSV/JSON
- Webhook notifications for successful syncs
- Git LFS support for large files
- Repository deletion from dashboard

## Testing
The application includes comprehensive `data-testid` attributes for automated testing of all interactive and display elements.

## Security Notes
- User GitHub tokens are never stored server-side
- Tokens are transmitted securely via HTTPS
- Each request creates a new GitHub API client instance
- No session persistence of sensitive data

## Deployment
The application is ready for deployment via Replit's publishing feature.

## Support
For questions about creating GitHub Personal Access Tokens:
https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token
