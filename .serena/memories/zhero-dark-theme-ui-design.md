# Zhero Dark Theme UI Design - December 2024

## Design Philosophy
Terminal-inspired dark theme based on user reference (portfolio website), NOT a direct copy but same KIND of theme.

## Color Palette (CSS Custom Properties in globals.css)

### Background Layers (Dark to Light)
- `--bg-base`: 222 47% 5% (#0a0f1a) - Deepest background
- `--bg-surface`: 222 39% 9% (#0d1321) - Card backgrounds
- `--bg-elevated`: 222 47% 11% (#111827) - Elevated elements
- `--bg-subtle`: 220 26% 14% (#1e2433) - Hover states

### Primary Accent - Cyan
- `--cyan-300`: 187 100% 75%
- `--cyan-400`: 187 100% 50% (#00d4ff) - Primary accent
- `--cyan-500`: 187 94% 43%

### Secondary Accent - Coral (Urgency/Attention)
- `--coral-400`: 0 100% 71% (#ff6b6b)
- `--coral-500`: 0 84% 60%

### Success - Emerald
- `--success-400`: 160 84% 39%
- `--success-500`: 160 84% 39% (#10b981)

### Warning - Amber
- `--warning-400`: 38 92% 50%
- `--warning-500`: 38 92% 50%

### Text Colors
- `--text-primary`: 210 40% 98% - Main text
- `--text-secondary`: 215 20% 75% - Secondary text
- `--text-muted`: 215 16% 55% - Muted text

## Typography (layout.tsx)
- **Display Font**: Space Grotesk (--font-display) - Headings
- **Body Font**: Inter (--font-body) - Body text
- **Mono Font**: JetBrains Mono (--font-mono) - Numbers, code

## Key CSS Classes (globals.css)

### Cards
- `.card-dark` - Basic dark card with subtle border
- `.card-glow` - Card with cyan glow effect on hover

### Inputs
- `.input-dark` - Dark input fields with cyan focus ring

### Buttons
- `.btn-primary` - Cyan gradient button with glow
- `.btn-secondary` - Coral/muted button for secondary actions

### Badges
- `.badge-cyan` - Cyan status badge (Active)
- `.badge-warning` - Warning status badge (Urgent, Due Today)
- `.badge-danger` - Danger status badge (Overdue, Final Hour)
- `.badge-success` - Success badge (Completed)

### Timer Display
- `.timer-digit` - Container for timer unit
- `.timer-box` - Box around timer number
- `.timer-number` - The actual number display
- `.timer-label` - Label under number (Days, Hours, etc.)
- `.timer-separator` - Colon separator

### Progress Bars
- `.progress-cyan` - Normal progress
- `.progress-warning` - Warning state progress
- `.progress-danger` - Danger state progress

### Glow Effects
- `.glow-cyan` - Cyan glow shadow
- `.glow-coral` - Coral glow shadow
- `.glow-warning` - Warning glow shadow

### Animations
- `animate-pulse-soft` - Soft pulsing for urgent items
- `animate-fade-in` - Fade in animation
- `animate-shimmer` - Shimmer effect for progress bars

## Files Modified

### 1. globals.css
Complete rewrite with dark theme design system. Contains all CSS custom properties, utility classes, and animations.

### 2. layout.tsx
- Added Google Fonts: Space Grotesk, Inter, JetBrains Mono
- Applied font variables to html element
- Body uses `bg-zhero` class

### 3. dashboard/page.tsx
- StatsCard component with accentColor prop ('cyan' | 'success' | 'coral')
- EmptyState with terminal-style prompt
- DashboardHeader with glow effects
- PasswordModal with card-glow styling

### 4. countdown-card.tsx
- TimeUnit component with urgency-based styling
- Status badges (Active, Urgent, Due Today, Final Hour, Overdue)
- Progress bars with urgency colors
- Completed state with emerald styling
- btn-primary (cyan) and btn-secondary buttons

### 5. countdown-form.tsx
- Dark color palette options: Cyan, Teal, Emerald, Green, Coral, Amber, Violet, Pink
- Default color changed to cyan (#00d4ff)
- input-dark class for inputs
- Icon selector with glow effect on selection
- Dynamic glow on submit button based on selected color

### 6. hero-points-badge.tsx
Tiered badge system:
- 0-99 pts: Starter (dark bg with cyan border)
- 100-999 pts: Rising (emerald gradient)
- 1000-4999 pts: Platinum (cyan gradient with glow)
- 5000-9999 pts: Diamond (violet gradient)
- 10000+ pts: Legend (amber/gold gradient)

## Design Principles Applied
1. **Dark-first**: No light mode, deep navy backgrounds
2. **Low contrast**: Following Ant Design dark theme principles - avoid pure black/white
3. **Hierarchy through luminance**: Darker = deeper, lighter = elevated
4. **Accent colors for meaning**: Cyan = interactive/progress, Coral = urgency, Emerald = success
5. **Glass morphism**: Subtle backdrop blur on elevated elements
6. **Glow effects**: Interactive elements have glowing shadows
7. **Terminal aesthetic**: Monospace numbers, developer-focused feel

## What User Likes
- Overall dark theme direction
- Terminal-inspired aesthetic
- Color choices (cyan, coral, emerald)

## Pending Tweaks
User mentioned "some more tweaks" needed - to be discussed in next session.
