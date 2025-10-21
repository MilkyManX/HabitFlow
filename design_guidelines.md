# Habit Tracker PWA - Comprehensive Design Guidelines

## Design Approach: Hybrid Material + iOS Inspired

**Selected Approach:** Material Design 3 principles with iOS-inspired minimalism for cross-platform PWA excellence.

**Key Design Principles:**
- Clean minimalism with purposeful color accents
- Instant visual feedback for all interactions
- Progress-driven UI with clear hierarchy
- Delightful micro-interactions for habit completion

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background: 220 15% 8% (deep slate)
- Surface: 220 12% 12% (elevated cards)
- Surface Variant: 220 10% 16% (hover states)
- Text Primary: 0 0% 98%
- Text Secondary: 0 0% 70%

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Surface Variant: 220 10% 96%
- Text Primary: 220 15% 10%
- Text Secondary: 220 8% 45%

**Category Color Themes (8 Presets):**
1. Health: 142 76% 45% (vibrant green)
2. Work: 221 83% 53% (professional blue)
3. Personal Development: 271 76% 53% (growth purple)
4. Fitness: 14 90% 53% (energetic orange)
5. Mindfulness: 262 52% 47% (calm indigo)
6. Social: 340 82% 52% (warm pink)
7. Finance: 173 58% 39% (trust teal)
8. Creativity: 45 93% 47% (inspiring amber)

**Semantic Colors:**
- Success: 142 76% 45%
- Warning: 38 92% 50%
- Error: 0 84% 60%

### B. Typography

**Font Family:** 
- Primary: 'Inter' (Google Fonts)
- Emoji: System emoji stack

**Type Scale:**
- Display (Habit count): 600 weight, 2.5rem/3rem
- Headline (Card titles): 600 weight, 1.125rem/1.5rem
- Body (Descriptions): 400 weight, 0.875rem/1.25rem
- Caption (Streaks, metadata): 500 weight, 0.75rem/1rem
- Label (Buttons): 500 weight, 0.875rem/1.25rem

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 3, 4, 6, 8, 12, 16
- Card padding: p-4
- Grid gaps: gap-4
- Section spacing: py-8, py-12
- Button padding: px-6 py-3

**Grid System:**
- Mobile: Single column with full-width cards
- Tablet: 2-column grid (md:grid-cols-2)
- Desktop: 3-4 column grid (lg:grid-cols-3 xl:grid-cols-4)

**Container:**
- Max width: max-w-7xl
- Horizontal padding: px-4 md:px-6 lg:px-8

### D. Component Library

**1. Habit Cards**
- Rounded corners: rounded-2xl
- Shadow: Subtle elevation with shadow-sm, hover:shadow-md transition
- Height: min-h-[160px] for consistent grid
- Border: 2px solid with category color on hover/active
- Layout: Flex column with space-between for content distribution

**Card Structure:**
- Top: Emoji icon (text-3xl) + Quick complete checkbox (top-right)
- Middle: Habit name (font-semibold) + streak counter with flame emoji
- Bottom: Circular progress ring (60px diameter) + quick actions row

**2. Circular Progress Indicator**
- SVG-based weekly progress ring
- Stroke width: 4px
- Size: 60x60px
- Active segments highlighted in category color
- Background ring in muted surface variant
- Center displays completion ratio (4/7)

**3. Floating Action Button (FAB)**
- Position: fixed bottom-6 right-6
- Size: 56x56px circular
- Shadow: shadow-lg
- Icon: Plus symbol (24px)
- Color: Primary brand color (221 83% 53%)
- Ripple effect on tap

**4. Habit Creation Modal**
- Full-screen overlay on mobile, centered modal on desktop (max-w-2xl)
- Header: Title + close button
- Sections with clear visual separation (border-b dividers)
- Emoji picker: Grid of categories (Nature, Activities, Objects, etc.) - each category expandable
- Color theme selector: 8 circular swatches in 2 rows
- Goal type: Segmented button group (Toggle, Counter, Timer)
- Frequency selector: Week day pills with multi-select
- Time picker: Native time input styled consistently

**5. Quick Action Buttons**
- Icon-only buttons with tooltips
- Size: 32x32px touch targets
- Icons: Checkmark, Info, More (vertical dots)
- Hover state: Background with 10% opacity of category color

**6. Context Menu**
- Dropdown from More button
- Options: Edit, Archive, Restart streak, Delete
- Each option with icon prefix
- Divider before destructive action (Delete)

**7. Navigation**
- Bottom tab bar (mobile): Home, Stats, Settings
- Icons with labels
- Active state: Category color with filled icon variant

### E. Animations & Interactions

**Confetti Animation:**
- Library: canvas-confetti via CDN
- Trigger: Daily goal completion
- Duration: 2.5 seconds
- Colors: Match category theme
- Origin: From completed card center

**Sound Effects:**
- Success chime on completion (Web Audio API)
- Short, pleasant tone (200-300ms)
- Respectful of system settings (muted if device silent)

**Micro-interactions:**
- Card tap: Scale 0.98 transform (100ms)
- Checkbox completion: Checkmark stroke animation (300ms ease-out)
- Progress ring: Fill animation on update (500ms)
- FAB pulse: Subtle scale breathing effect every 3s when no habits exist
- List reorder: Smooth position transitions with layout shift

**Transitions:**
- Page transitions: Fade 200ms
- Modal entry: Slide up from bottom (mobile), fade + scale (desktop) - 300ms
- Card deletion: Collapse height with fade - 400ms

### F. Responsive Behavior

**Mobile (< 768px):**
- Single column cards
- Full-width modals
- Bottom sheet for context menus
- Touch-optimized (min 44x44px targets)

**Tablet (768px - 1024px):**
- 2-column grid
- Centered modals with backdrop blur
- Larger card heights for better content display

**Desktop (> 1024px):**
- 3-4 column grid
- Hover states active
- Keyboard navigation support
- Drag-and-drop reordering enabled

---

## Special Features

**Streak Visualization:**
- Flame emoji 🔥 with number
- Color intensity based on streak length:
  - 1-7 days: Base category color at 60% opacity
  - 8-30 days: Full category color
  - 30+ days: Gradient shimmer effect

**Empty State:**
- Centered illustration placeholder (use CSS-only graphic)
- Headline: "Start building better habits"
- Subtitle with motivation
- Primary CTA button to create first habit

**Archive View:**
- Accessible via Settings
- Grayed out cards with restore option
- Compact list view instead of grid

**PWA Specific:**
- Install prompt with custom UI
- Offline indicator banner
- Pull-to-refresh gesture
- Safe area insets for notched devices (iOS)

---

## Images

**No hero images required** - This is a utility-focused productivity app where functional UI takes precedence over imagery.

**Icons Only:**
- All visual elements use emoji + icon fonts (Material Symbols)
- Category visual identity through color, not photography