# clubunity-member-app

Standalone React + Vite + Tailwind CSS project.

## Development Server

Run the app locally with Vite:

- `npm run dev` (or `pnpm dev`)
- Default port is `8443` unless `PORT` is set
- Hot reload updates as files change

## Key Files

- `src/App.tsx` - Main application component
- `src/main.tsx` - React entry point
- `src/index.css` - Global styles and Tailwind CSS import
- `package.json` - Dependencies and scripts
- `vite.config.ts` - Vite configuration
- `.mise.toml` - Toolchain versions (Node.js, pnpm)

## Styling

This project uses **Tailwind CSS v4** for styling. Use Tailwind utility classes directly in JSX. Tailwind is loaded via the Vite plugin — no PostCSS config needed.