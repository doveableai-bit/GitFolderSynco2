# GitSync - Design Guidelines

## Design Approach
**System-Based Approach** using GitHub Primer Design System principles combined with Linear's clean developer UX and Vercel's modern aesthetics. This developer tool prioritizes clarity, efficiency, and trust.

## Typography System
**Font Family:**
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for file paths, repo names, tokens)

**Type Scale:**
- Hero Headline: text-5xl font-bold (48px)
- Section Headers: text-3xl font-semibold (30px)
- Card Titles: text-xl font-semibold (20px)
- Body Text: text-base font-normal (16px)
- Labels: text-sm font-medium (14px)
- Helper Text: text-xs (12px)
- Code/Paths: font-mono text-sm

## Layout System
**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8
- Micro spacing: p-2, gap-2
- Component padding: p-4, p-6
- Section padding: py-8, py-12
- Large gaps: gap-8, mb-8

**Container Strategy:**
- Max width: max-w-4xl (optimized for form-heavy interface)
- Centered layout: mx-auto
- Side padding: px-4 (mobile), px-6 (desktop)

## Page Structure

**Hero Section (60vh):**
- Bold headline: "Sync Your Projects to GitHub Instantly"
- Subheadline explaining the tool's purpose
- Graphic illustration showing folder → GitHub flow (abstract icon-based illustration)
- Single prominent CTA: "Start Syncing" scroll anchor

**Main Upload Interface:**
Single-page application layout with progressive disclosure:

1. **Configuration Panel** (Left 2/3 on desktop, full-width on mobile):
   - Repository name input (prominent, required)
   - Public/Private toggle switch (large, clear states)
   - Access token input (password field with show/hide toggle)
   - Folder upload zone (large dropzone with browse button)

2. **Status Panel** (Right 1/3 on desktop, below on mobile):
   - Connection status indicator
   - File count preview
   - Repository preview card
   - Action button area

## Component Library

**Input Fields:**
- Height: h-12
- Padding: px-4
- Border radius: rounded-lg
- Monospace for token/repo name inputs
- Label above input pattern with helper text below

**Toggle Switch:**
- Large size (w-14 h-8)
- Clear labels on both sides: "Public" | "Private"
- Smooth transition animation

**Upload Zone:**
- Minimum height: h-48
- Dashed border (border-dashed border-2)
- Icon + text centered layout
- Clear hover state indication
- Rounded: rounded-xl

**Progress Indicator:**
- Linear progress bar during upload
- File count display: "Uploading 47 of 128 files..."
- Percentage display
- File tree preview showing structure being uploaded

**Repository Preview Card:**
- Shows repo icon, name, visibility badge
- File count and size estimate
- Link to repo (after creation)
- Rounded: rounded-lg
- Subtle border

**Success State:**
- Checkmark icon (large)
- Success message
- Direct link to new repository
- "Sync Another Project" button

## Iconography
**Use Heroicons via CDN:**
- Folder icons for upload zone
- Lock/unlock for public/private
- Check/x for validation states
- External link for GitHub repo link
- Upload cloud icon
- Git branch icon

## Navigation
**Minimal header:**
- Logo/brand name left
- GitHub connection status right
- Sticky positioning: sticky top-0

**Footer:**
- Minimal: GitHub icon link, documentation link
- Centered layout

## Images
**Hero Section Illustration:**
A clean, modern illustration showing the sync flow: folder icon → arrow → GitHub logo. Use geometric shapes and simple iconography. The image should occupy roughly 40% of the hero section width, positioned on the right side (desktop) or above text (mobile).

No photographic images - keep it icon and illustration-based for developer tool aesthetic.

## Form Validation
- Real-time validation for repo name (GitHub naming rules)
- Token validation with clear error messages
- File type/size warnings before upload
- Inline error messages: text-sm text below inputs

## Responsive Behavior
**Mobile (base):**
- Single column stack
- Upload zone full-width
- Larger touch targets (min h-12)

**Desktop (md: and above):**
- Side-by-side configuration + status layout
- Wider input fields
- More compact spacing

## Accessibility
- All inputs have associated labels
- Clear focus states (ring-2 ring-offset-2)
- Keyboard navigation throughout
- ARIA labels for toggle states
- Screen reader announcements for upload progress