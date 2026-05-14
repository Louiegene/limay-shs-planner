# Design Spec: Favicon Update with LSHS Logo

## Goal
Update the browser tab icon (favicon) of the Limay SHS Planner to use the school's official logo (\`lshs-logo.png\`).

## Proposed Approach: Metadata Configuration
We will use Next.js's built-in metadata API to define the site's icons. This involves modifying the root layout to point to the existing asset in the public directory.

### Implementation Details
- **File to modify**: \`src/app/layout.tsx\`
- **Target property**: \`metadata\` object
- **New property**: \`icons\`

#### Code Change
\`\`\`typescript
export const metadata: Metadata = {
  title: "Limay SHS Planner",
  description: "Lesson Plan Builder for Limay Senior High School",
  icons: {
    icon: "/assets/lshs-logo.png",
  },
};
\`\`\`

## Considerations
- **Performance**: The current \`lshs-logo.png\` is ~1.4MB. While browsers will scale it down for the tab, a smaller \`.ico\` or optimized \`.png\` would be better for performance. For now, we will use the existing file as requested.
- **Consistency**: This change will apply globally across all pages of the application.

## Success Criteria
- The browser tab for the application displays the LSHS logo.
- The site title remains "Limay SHS Planner".
