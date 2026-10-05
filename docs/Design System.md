# TypingSpeed Design System

**Product:** TypingSpeed  
**Platform:** Web Application  
**Version:** 1.0  
**Design Direction:** Minimal, fast, focused, accessible

---

## 1. Design Philosophy

TypingSpeed is a productivity-focused typing application. The interface should stay visually quiet so the user's attention remains on typing.

### Core principles

1. **Focus first**  
   The typing experience is the primary interface.

2. **Minimal visual noise**  
   Avoid unnecessary cards, borders, gradients, animations, and decorative elements.

3. **Speed and responsiveness**  
   Every interaction should feel immediate.

4. **Progressive disclosure**  
   Show advanced statistics and controls only when useful.

5. **Accessible by default**  
   Follow WCAG 2.2 AA principles.

6. **Consistent components**  
   Use Angular Material for behavior and accessibility, Tailwind for layout and visual styling.

---

# 2. Technology Stack

| Area | Technology |
|---|---|
| Framework | Angular 20+ |
| State | NgRx Signal Store |
| Reactive UI | Angular Signals |
| UI Components | Angular Material |
| Styling | Tailwind CSS v4 |
| Language | TypeScript |
| Architecture | Standalone Components |
| Forms | Reactive Forms |
| Icons | Material Symbols / Angular Material Icons |
| Testing | Vitest / Angular testing utilities |
| Build | Angular CLI / Vite-based tooling |

---

# 3. Technology Responsibilities

The project should have a clear separation between technologies.

### Angular Signals

Use Signals for local reactive UI state.

Examples:

```typescript
const isTyping = signal(false);
const elapsedSeconds = signal(0);
const wpm = signal(0);
const accuracy = signal(100);
```

Use:

- `signal()`
- `computed()`
- `effect()` only when side effects are required
- signal inputs
- signal queries where appropriate

Avoid unnecessary RxJS streams for purely local UI state.

---

# 4. NgRx Signal Store

Use NgRx Signal Store for shared application state and domain state.

Recommended stores:

```text
AuthStore
UserStore
TypingTestStore
PracticeStore
ProgressStore
SettingsStore
LeaderboardStore
```

Example:

```typescript
type TypingTestState = {
  status: 'idle' | 'running' | 'completed';
  duration: number;
  elapsed: number;
  wpm: number;
  accuracy: number;
  errors: number;
};
```

### State ownership

| State | Owner |
|---|---|
| Input focus | Component |
| Modal open/close | Component |
| Current WPM | Typing Test Store |
| Test configuration | Typing Test Store |
| User profile | User Store |
| Theme | Settings Store |
| Test history | Progress Store |
| Leaderboard | Leaderboard Store |

Do not put every component-level state into NgRx.

---

# 5. Angular Material + Tailwind Strategy

Angular Material is responsible for:

- Accessibility
- Interaction behavior
- Complex UI controls
- Dialogs
- Menus
- Tooltips
- Form controls
- Selects
- Tabs
- Snackbar
- Progress indicators

Tailwind is responsible for:

- Layout
- Spacing
- Responsive design
- Typography
- Colors
- Borders
- Shadows
- Custom visual styling

### Rule

> Angular Material provides behavior. Tailwind provides visual composition.

Do not recreate Material components unnecessarily.

---

# 6. Design Tokens

All major visual values should come from centralized design tokens.

Token categories:

```text
Color
Typography
Spacing
Radius
Elevation
Motion
Layout
Breakpoints
```

---

# 7. Color System

TypingSpeed should use a cool blue-based visual identity.

### Primary

```text
Primary 50    #EFF6FF
Primary 100   #DBEAFE
Primary 200   #BFDBFE
Primary 300   #93C5FD
Primary 400   #60A5FA
Primary 500   #3B82F6
Primary 600   #2563EB
Primary 700   #1D4ED8
Primary 800   #1E40AF
Primary 900   #1E3A8A
```

Primary color:

```text
#2563EB
```

Use for:

- Primary buttons
- Active navigation
- Links
- Focus indicators
- Progress
- Selected states

---

# 8. Semantic Colors

### Success

```text
Success 50   #F0FDF4
Success 500  #22C55E
Success 700  #15803D
```

Use for:

- Correct typing
- Completed tests
- Positive progress
- Successful actions

### Warning

```text
Warning 50   #FFFBEB
Warning 500  #F59E0B
Warning 700  #B45309
```

Use for:

- Low remaining time
- Warnings
- Attention states

### Error

```text
Error 50   #FEF2F2
Error 500  #EF4444
Error 700  #B91C1C
```

Use for:

- Incorrect characters
- Validation errors
- Destructive actions

### Info

```text
Info 50   #EFF6FF
Info 500  #3B82F6
Info 700  #1D4ED8
```

---

# 9. Neutral Colors

```text
Neutral 50    #F8FAFC
Neutral 100   #F1F5F9
Neutral 200   #E2E8F0
Neutral 300   #CBD5E1
Neutral 400   #94A3B8
Neutral 500   #64748B
Neutral 600   #475569
Neutral 700   #334155
Neutral 800   #1E293B
Neutral 900   #0F172A
```

### Application

```text
Background       Neutral 50
Surface           White
Primary Text      Neutral 900
Secondary Text    Neutral 600
Muted Text        Neutral 500
Border            Neutral 200
Disabled          Neutral 400
```

---

# 10. Dark Theme

Dark mode should use deep neutral surfaces instead of pure black.

```text
Background      #0F172A
Surface         #111827
Surface Raised  #1E293B
Border          #334155
Primary Text    #F8FAFC
Secondary Text  #CBD5E1
Muted Text      #94A3B8
```

Avoid excessive use of bright colors in dark mode.

---

# 11. Typography

Use:

**Inter**

Fallback:

```text
ui-sans-serif, system-ui, sans-serif
```

### Scale

| Token | Size | Weight |
|---|---:|---:|
| Display | 48px | 700 |
| H1 | 36px | 700 |
| H2 | 30px | 700 |
| H3 | 24px | 600 |
| H4 | 20px | 600 |
| Body Large | 18px | 400 |
| Body | 16px | 400 |
| Body Small | 14px | 400 |
| Caption | 12px | 500 |

---

# 12. Typing Typography

The typing area requires a dedicated typography style.

Recommended:

```text
font-family:
ui-monospace,
SFMono-Regular,
Menlo,
Monaco,
Consolas,
monospace;
```

Recommended size:

```text
Desktop: 24px
Tablet: 22px
Mobile: 18px
```

Line height:

```text
1.8
```

Characters should have consistent visual width.

---

# 13. Spacing System

Use Tailwind's spacing scale.

Primary spacing values:

```text
4px
8px
12px
16px
20px
24px
32px
40px
48px
64px
80px
```

### Guidelines

```text
Page padding:       24px
Card padding:       24px
Section spacing:    32px
Component gap:      16px
Small gap:           8px
```

Avoid arbitrary spacing unless necessary.

---

# 14. Border Radius

Use moderate rounding.

```text
Radius XS:   4px
Radius SM:   6px
Radius MD:   8px
Radius LG:   12px
Radius XL:   16px
Radius Full: 9999px
```

Recommended:

- Buttons: `8px`
- Cards: `12px`
- Inputs: `8px`
- Badges: `9999px`
- Typing container: `16px`

---

# 15. Elevation

TypingSpeed should use subtle elevation.

### Level 0

Flat surfaces.

### Level 1

```text
0 1px 2px rgba(...)
```

For:

- Cards
- Inputs

### Level 2

For:

- Dropdowns
- Menus
- Dialogs

Avoid heavy shadows.

---

# 16. Layout

Maximum application content width:

```text
1280px
```

Typing workspace:

```text
max-width: 1000px
```

Dashboard:

```text
max-width: 1200px
```

### Main layout

```text
┌──────────────────────────────────────────────┐
│ Header                                       │
├──────────────┬───────────────────────────────┤
│ Sidebar      │ Main Content                  │
│              │                               │
│ Navigation   │                               │
│              │                               │
└──────────────┴───────────────────────────────┘
```

Mobile:

```text
Header
   ↓
Main Content
   ↓
Bottom Navigation
```

---

# 17. Responsive Breakpoints

Use Tailwind breakpoints.

```text
sm   640px
md   768px
lg   1024px
xl   1280px
2xl  1536px
```

### Mobile

```text
< 768px
```

### Tablet

```text
768px - 1023px
```

### Desktop

```text
≥ 1024px
```

---

# 18. Navigation

Desktop navigation:

```text
TypingSpeed

Home
Practice
Tests
Progress
Leaderboard

────────────

Settings
Profile
```

Active item:

- Primary background tint
- Primary text
- Small indicator

Avoid excessive sidebar decoration.

---

# 19. Header

Desktop:

```text
┌───────────────────────────────────────────────┐
│ TypingSpeed     Search       🔔    Avatar     │
└───────────────────────────────────────────────┘
```

Mobile:

```text
┌──────────────────────────────┐
│ ☰   TypingSpeed      Avatar  │
└──────────────────────────────┘
```

Header height:

```text
64px
```

---

# 20. Buttons

Use Angular Material buttons with Tailwind styling.

### Primary

```text
[ Start Typing ]
```

Characteristics:

- Blue background
- White text
- Medium weight
- 40-44px height

### Secondary

```text
[ Practice ]
```

Neutral surface with border.

### Tertiary

Text-only action.

### Destructive

Use only for destructive operations.

---

# 21. Button States

Every button should support:

```text
Default
Hover
Focus
Active
Disabled
Loading
```

Example:

```text
Default → Hover → Active
                ↓
              Focus
```

Never remove keyboard focus indicators.

---

# 22. Input Fields

Use Angular Material form fields.

Examples:

```text
Username
Email
Search
Duration
```

Requirements:

- Clear label
- Visible focus
- Error message
- Disabled state
- Accessible description

Avoid placeholder-only labels.

---

# 23. Cards

Cards should be used to group related information.

Example:

```text
┌─────────────────────────────┐
│ Average WPM                 │
│                             │
│ 72                          │
│ +8% this month              │
└─────────────────────────────┘
```

Do not put every element inside a card.

Use cards primarily for:

- Statistics
- Results
- Progress
- Test configuration

---

# 24. Statistic Component

Create reusable:

```text
<ts-stat-card>
```

API:

```typescript
interface StatCard {
  label: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: string;
}
```

Example:

```text
Average WPM
72
↑ 8%
```

---

# 25. Typing Test UI

The typing test should be the most distinctive part of the design system.

### Layout

```text
              60 seconds

          78 WPM    97%

────────────────────────────────

The quick brown fox jumps over
the lazy dog and continues...

────────────────────────────────

             [ Restart ]
```

Keep the screen visually calm.

---

# 26. Typing Text States

### Untyped

```text
color: muted
```

### Current

```text
background: primary tint
```

### Correct

```text
color: primary / success
```

### Incorrect

```text
color: error
background: error tint
```

### Completed

```text
subtle success indication
```

Do not animate every character.

---

# 27. Typing Metrics

Metrics should remain visible during testing.

Recommended:

```text
WPM
Accuracy
Errors
Time
```

Example:

```text
78 WPM    97%    3 Errors    42s
```

WPM should receive the strongest visual hierarchy.

---

# 28. Timer

Timer states:

### Normal

```text
60s
```

### Warning

```text
10s
```

### Critical

```text
05s
```

Avoid flashing the entire interface.

Use subtle color and typography changes.

---

# 29. Keyboard Component

Create:

```text
<ts-keyboard>
```

Keys:

```text
<ts-key>
```

States:

```text
default
active
correct
error
disabled
```

Keyboard visualization should be optional.

---

# 30. Progress Bar

Use Angular Material progress indicators where appropriate.

For lesson progress:

```text
Lesson 4 of 10

████████░░ 80%
```

Do not use progress bars for metrics where a simple number is clearer.

---

# 31. Charts

Charts should communicate progress quickly.

Recommended:

- WPM line chart
- Accuracy trend
- Practice time
- Weekly activity

Keep charts simple.

Avoid:

- 3D charts
- Excessive colors
- Heavy gradients
- Decorative chart elements

---

# 32. Badges

Examples:

```text
Beginner
Intermediate
Advanced
New Record
Personal Best
Completed
```

Use badges sparingly.

Recommended shape:

```text
rounded-full
```

---

# 33. Dialogs

Use Angular Material Dialog.

Use dialogs for:

- Confirmations
- Test exit confirmation
- Account actions
- Important settings

Do not use dialogs for simple information that can be displayed inline.

---

# 34. Snackbar

Use Angular Material Snackbar for lightweight feedback.

Examples:

```text
Test saved successfully.
Settings updated.
Profile updated.
```

Duration:

```text
3–5 seconds
```

Do not use snackbars for critical errors.

---

# 35. Loading States

Prefer skeleton loading for pages.

Examples:

```text
┌──────────────────────────┐
│ ███████████              │
│ ██████                   │
│                          │
│ ███████████████          │
└──────────────────────────┘
```

For buttons:

```text
[ ◌ Saving... ]
```

Never block the entire application for small operations.

---

# 36. Empty States

Example:

```text
No typing tests yet.

Complete your first test to start
tracking your progress.

[ Start Test ]
```

Empty states should always provide a next action.

---

# 37. Error States

Example:

```text
Something went wrong.

We couldn't load your typing history.

[ Try Again ]
```

Avoid technical error messages for users.

Log technical details separately.

---

# 38. Toast / Feedback Hierarchy

Use:

```text
Inline message
    ↓
Snackbar
    ↓
Dialog
```

Choose the least disruptive option.

---

# 39. Icons

Primary icon system:

**Material Symbols**

Recommended icons:

```text
home
keyboard
speed
timer
analytics
leaderboard
person
settings
play_arrow
restart_alt
pause
check
close
warning
trending_up
```

Icons should generally be:

```text
20px - 24px
```

Do not use icons without accessible labels when they are interactive.

---

# 40. Motion

Animations should be subtle.

### Duration

```text
Fast:     100ms
Normal:   200ms
Slow:     300ms
```

Use motion for:

- Dialogs
- Menus
- Navigation
- Progress
- State transitions

Do not animate every keystroke.

Respect:

```text
prefers-reduced-motion
```

---

# 41. Tailwind CSS v4 Architecture

Keep design tokens centralized.

Recommended structure:

```text
src/
├── styles/
│   ├── theme.css
│   ├── tokens.css
│   └── material-theme.scss
```

Tailwind should consume the design tokens rather than creating random one-off values throughout the application.

Example:

```css
@theme {
  --color-primary-500: #3b82f6;
  --color-primary-600: #2563eb;

  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;

  --spacing-page: 24px;
}
```

---

# 42. Component Architecture

Recommended structure:

```text
src/app/
├── core/
│   ├── auth/
│   ├── http/
│   ├── guards/
│   └── services/
│
├── shared/
│   ├── ui/
│   │   ├── button/
│   │   ├── card/
│   │   ├── stat-card/
│   │   ├── badge/
│   │   ├── empty-state/
│   │   ├── loading/
│   │   └── keyboard/
│   │
│   ├── directives/
│   └── pipes/
│
├── features/
│   ├── home/
│   ├── typing-test/
│   ├── practice/
│   ├── lessons/
│   ├── progress/
│   ├── leaderboard/
│   ├── profile/
│   └── settings/
│
└── store/
    ├── auth.store.ts
    ├── user.store.ts
    └── settings.store.ts
```

---

# 43. Component Naming

Use the product prefix:

```text
ts-
```

Examples:

```text
ts-button
ts-card
ts-stat-card
ts-typing-test
ts-typing-text
ts-keyboard
ts-key
ts-result-summary
ts-progress-chart
```

Angular component selectors:

```typescript
@Component({
  selector: 'ts-stat-card',
  standalone: true,
})
```

---

# 44. Component Design Rule

A component should generally have one clear responsibility.

Bad:

```text
TypingDashboardComponent
```

containing:

- API calls
- chart logic
- typing engine
- statistics
- settings
- navigation

Better:

```text
TypingDashboard
├── StatsOverview
├── RecentTests
├── ProgressChart
└── QuickTest
```

---

# 45. State Architecture

```text
                    ┌──────────────┐
                    │ UI Component │
                    └──────┬───────┘
                           │
                           ▼
                  ┌──────────────────┐
                  │ Signal Store     │
                  └────────┬─────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
       Local State                   API / Server
```

Local ephemeral state stays inside components.

Domain state belongs in Signal Store.

---

# 46. Typing Engine Architecture

The typing engine should remain isolated from UI.

```text
TypingEngine
│
├── start()
├── pause()
├── reset()
├── processKey()
├── calculateWpm()
├── calculateAccuracy()
├── calculateConsistency()
└── finish()
```

UI consumes signals generated by the typing state.

This makes the engine easier to test independently.

---

# 47. Forms

Use Angular Reactive Forms for configuration and account forms.

Prefer:

```typescript
NonNullableFormBuilder
```

Example:

```typescript
readonly form = this.fb.group({
  duration: this.fb.control(60),
  difficulty: this.fb.control<'easy' | 'medium' | 'hard'>('medium'),
  textType: this.fb.control('random'),
});
```

Avoid template-driven forms for complex product workflows.

---

# 48. Accessibility

Every component must support:

- Keyboard navigation
- Focus states
- Screen readers
- Semantic HTML
- Accessible names
- Sufficient contrast
- Reduced motion

Typing errors must not rely only on red/green color.

Example:

```text
Incorrect character
×
```

rather than only changing the character to red.

---

# 49. Responsive Typing Experience

### Desktop

Typing text:

```text
24px
```

Large workspace.

### Tablet

```text
22px
```

### Mobile

```text
18px
```

Controls should collapse into compact actions.

The primary experience should remain centered.

---

# 50. Design Do / Don't

### Do

- Use whitespace
- Keep typing UI focused
- Use consistent spacing
- Use Material accessibility
- Use Tailwind for composition
- Use signals for reactive UI
- Keep interactions fast
- Provide clear feedback

### Don't

- Use excessive gradients
- Overuse cards
- Animate every keystroke
- Mix multiple icon systems
- Create arbitrary colors
- Put all state into NgRx
- Build custom Material replacements unnecessarily
- Hide keyboard focus
- Use color as the only status indicator

---

# 51. Visual Personality

TypingSpeed should feel:

```text
Modern
   +
Focused
   +
Technical
   +
Friendly
```

Avoid making it feel like:

```text
Gaming platform
```

or:

```text
Enterprise dashboard
```

The product should sit between a productivity tool and a modern learning platform.

---

# 52. Core Screen Visual Hierarchy

For the typing test:

```text
1. Current typing text
2. WPM
3. Accuracy
4. Timer
5. Errors
6. Secondary controls
```

For the dashboard:

```text
1. Current progress
2. Personal best
3. Recent performance
4. Improvement trend
5. Practice recommendations
```

---

# 53. Design System Success Criteria

The design system is successful when:

- New screens can be built using existing components.
- Colors and spacing remain consistent.
- Angular Material behavior is preserved.
- Tailwind handles visual composition.
- Components are accessible by default.
- Typing interactions remain highly responsive.
- Dark mode does not require duplicated components.
- Developers rarely need custom CSS.
- Design decisions are represented by reusable tokens.
- Product UI feels like one cohesive application.

---

# 54. Recommended Component Inventory

### Foundation

```text
Typography
Colors
Spacing
Elevation
Radius
Icons
Motion
```

### Navigation

```text
Header
Sidebar
Mobile Navigation
Breadcrumb
Tabs
```

### Inputs

```text
Input
Select
Checkbox
Radio
Switch
Slider
```

### Feedback

```text
Alert
Snackbar
Dialog
Tooltip
Progress
Skeleton
Empty State
Error State
```

### Data Display

```text
Card
Stat Card
Badge
Table
Chart
List
```

### Typing-specific

```text
Typing Test
Typing Text
Typing Metrics
Timer
Keyboard
Keyboard Key
WPM Display
Accuracy Display
Result Summary
Practice Exercise
Weak Key Indicator
```

---

# 55. Final Design Direction

The TypingSpeed design system should follow one simple principle:

> **The interface should disappear while the user is typing.**

Angular Material provides the reliable interaction primitives.

Tailwind CSS v4 provides the layout and visual system.

Angular Signals provide fast local reactivity.

NgRx Signal Store manages shared domain state.

Together, they should produce a UI that is:

**Fast · Minimal · Accessible · Consistent · Focused**

The primary product loop remains:

```text
START TEST
    ↓
TYPE
    ↓
GET REAL-TIME FEEDBACK
    ↓
SEE RESULTS
    ↓
IDENTIFY WEAKNESS
    ↓
PRACTICE
    ↓
IMPROVE WPM
```