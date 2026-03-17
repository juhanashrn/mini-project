## Packages
framer-motion | Page transitions, icon scaling, and SOS button pulse animations
recharts | Beautiful and responsive charts for the reports page
lucide-react | High-quality, consistent minimalist icons
react-hook-form | Form state management
@hookform/resolvers | Zod validation integration for forms
clsx | Utility for constructing conditional class names
tailwind-merge | Utility to merge tailwind classes safely

## Notes
- `wouter` is used for all routing and programmatic navigation.
- The app uses a mobile-first "constrained width" layout on desktop to emulate a native app experience, matching the minimal styling requirement.
- Authentication is mocked by hitting the provided endpoints and caching the user response globally via TanStack Query.
- All styles strictly adhere to the requested neutral palette: white, gray, black, and light blue.
