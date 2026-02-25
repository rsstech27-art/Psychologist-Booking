## Packages
date-fns | Required for human-readable date formatting and calendar component
react-day-picker | Required for Shadcn UI Calendar component
react-hook-form | Required for building robust forms
@hookform/resolvers | Required for Zod validation integration with react-hook-form
lucide-react | Required for premium iconography
framer-motion | Required for smooth, premium page transitions and animations

## Notes
- Tailwind Config: Need to extend fontFamily with `display: ["var(--font-display)"]` and `sans: ["var(--font-sans)"]`.
- The theme uses a calming sage green and warm sand palette appropriate for a therapeutic setting.
- Booking dates from the frontend are submitted as ISO strings to ensure backend compatibility.
