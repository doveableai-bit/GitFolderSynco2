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
**Status:** ✅ MVP Complete and Ready to Ship

The application includes:
- Beautiful, responsive UI following GitHub Primer design principles
- Repository configuration interface with name validation
- Public/Private repository toggle
- Secure GitHub token input with show/hide functionality
- Drag-and-drop folder upload with file tree preview
- Real-time connection status monitoring
- Progressive upload tracking with percentage display
- Success state with direct link to created repository
- Comprehensive error handling with user-friendly messages

## Recent Changes
*Last updated: November 21, 2025*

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
- **pages/home.tsx**: Main application page with upload interface
- **Design System**: Inter font for UI, JetBrains Mono for code/paths
- **State Management**: React hooks with TanStack Query for API calls
- **UI Components**: Shadcn UI components with custom styling

### Backend (`server/`)
- **routes.ts**: API endpoint `/api/sync` for repository creation
- **github.ts**: GitHub API service handling repository creation and file uploads
- **File Upload**: Multer middleware for multipart/form-data handling

### Shared (`shared/`)
- **schema.ts**: Zod schemas for request/response validation

## User Workflow

### How to Use GitSync
1. **Enter Repository Details**
   - Repository name (letters, numbers, dots, hyphens, underscores)
   - Choose visibility (Public or Private)
   - Provide GitHub Personal Access Token (requires `repo` permission)

2. **Select Folder**
   - Click the upload zone to browse folders
   - Select the entire folder to sync
   - Preview file count and structure

3. **Sync to GitHub**
   - Click "Create Repository & Sync"
   - Monitor upload progress in real-time
   - Get direct link to the newly created repository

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
- ✅ Automatic GitHub repository creation
- ✅ Exact folder structure preservation
- ✅ Support for both public and private repositories
- ✅ Real-time upload progress tracking
- ✅ Online/offline connection monitoring
- ✅ File tree preview before upload
- ✅ Secure token handling (never stored)
- ✅ Comprehensive error messages
- ✅ Beautiful, responsive design
- ✅ Full test coverage support with data-testid attributes

## Known Limitations
- Maximum file size: 50MB per file
- Maximum files: 1000 files per upload
- Requires active internet connection
- GitHub API rate limits apply

## Future Enhancements
Potential improvements for future versions:
- .gitignore template selection
- Update existing repositories instead of creating new ones
- Custom commit messages
- Repository management dashboard
- README.md auto-generation
- Branch selection for uploads
- Multiple repository support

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
