# TierLink

TierLink is a robust full-stack application designed to process, validate, and visualize complex hierarchical data structures. Built as part of the SRM Full Stack Challenge, it provides a seamless interface for inputting directed edges and generating nested tree representations while handling edge cases like cycles and multi-parent nodes.

## 🚀 Key Features

- **Hierarchy Processing**: Converts flat node pairs (e.g., `X->Y`) into deeply nested tree structures.
- **Cycle Detection**: Automatically identifies and flags circular dependencies in the data.
- **Validation Engine**: Filters out invalid entries, self-loops, and duplicate edges.
- **Visual Tree View**: Interactive and recursive UI for exploring processed hierarchies.
- **Summary Analytics**: Real-time stats on total trees, cycles detected, and the largest tree root.
- **Identity Integration**: Built-in collector information for submission tracking (User ID, Email, Roll No).

## 🛠️ Tech Stack

### Frontend
- **React 19**: Modern UI development with functional components and hooks.
- **Vite**: Ultra-fast build tool and development server.
- **Tailwind CSS 4**: Utility-first styling for a premium, responsive design.
- **Motion**: Fluid animations and transitions.
- **Lucide React**: High-quality iconography.

### Backend
- **Express**: Lightweight and flexible Node.js web framework.
- **TypeScript**: Type-safe development across the entire stack.
- **TSX**: Direct execution of TypeScript files for development.
- **Vite Middleware**: Seamless integration of frontend and backend in a single process.

## 📡 API Documentation

### POST `/bfhl`

Processes an array of directed edges and returns hierarchical metadata.

**Request Body:**
```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

**Response Schema:**
- `user_id`: Unique identifier for the submitter.
- `email_id`: Submitter's email.
- `college_roll_number`: Submitter's roll number.
- `hierarchies`: Array of processed tree objects.
- `summary`: Analytics including `total_trees`, `total_cycles`, and `largest_tree_root`.
- `invalid_entries`: List of entries that didn't match the required format.

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/itzzSVR-tech/TierLink.git
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Project
- **Development Mode**: Runs both the Express server and Vite frontend.
  ```bash
  npm run dev
  ```
- **Build for Production**:
  ```bash
  npm run build
  ```
- **Start Production Server**:
  ```bash
  npm run start
  ```

## 🌐 Deployment Notes

When deploying the application (e.g., to Render, Heroku, or a VPS):
1. **Build Step**: Ensure `npm run build` is part of your build command.
2. **Environment Variables**:
   - Set `NODE_ENV=production` to ensure the server serves the static files from the `dist` folder.
   - The server will automatically use the `PORT` environment variable provided by the platform.
3. **Start Command**: Use `npm run start` (or `node server.ts`) for the production runtime.

## 📁 Project Structure

- `server.ts`: Main entry point for the Express server and API logic.
- `src/`: React frontend source code.
  - `App.tsx`: Primary application component and state management.
  - `index.css`: Tailwind CSS configuration and global styles.
- `public/`: Static assets.
- `vite.config.ts`: Vite build and server configuration.

---
Developed by **SarVeshvarn R** (@itzzSVR-tech)
