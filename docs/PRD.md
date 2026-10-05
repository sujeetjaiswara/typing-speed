# TypingSpeed
## Product Requirements Document (PRD)

**Product:** TypingSpeed  
**Product Type:** Web-based typing speed practice platform  
**Primary Goal:** Help users improve typing speed and accuracy through structured practice, real-time feedback, timed tests, and progress tracking.

---

# 1. Product Vision

TypingSpeed is a modern web application that helps users become faster and more accurate typists through short, focused practice sessions.

The product should feel:

- Fast
- Minimal
- Distraction-free
- Gamified without being childish
- Easy for beginners
- Useful for experienced developers, students, writers, and professionals

The core experience should allow a user to open the app and start typing within **one click**.

---

# 2. Target Users

### Primary Users

#### Beginners
Users learning touch typing and keyboard fundamentals.

Needs:
- Guided lessons
- Key-by-key practice
- Finger positioning
- Accuracy feedback
- Simple progress indicators

#### Intermediate Typists
Users who know touch typing but want to improve speed.

Needs:
- Timed tests
- WPM tracking
- Accuracy tracking
- Weak-key practice
- Performance history

#### Advanced Users
Developers, writers, students, gamers, and professionals.

Needs:
- Custom tests
- Longer passages
- Code typing
- Competitive leaderboards
- Detailed statistics

---

# 3. Core Product Metrics

The application should track:

### WPM

Words per minute.

Formula:

```text
WPM = (Correct Characters / 5) / Minutes
```

### Accuracy

```text
Accuracy =
Correct Characters / Total Typed Characters × 100
```

### Errors

Track:

- Incorrect characters
- Extra characters
- Missing characters
- Backspaces
- Error rate

### Consistency

Measure WPM variation throughout the test.

Example:

```text
Average WPM: 72
Peak WPM: 86
Consistency: 91%
Accuracy: 97%
```

---

# 4. MVP Scope

The first release should focus on the following features:

1. Home dashboard
2. Typing test
3. Practice mode
4. Multiple test durations
5. Real-time WPM
6. Accuracy calculation
7. Error highlighting
8. Test results
9. Basic history
10. User profile
11. Keyboard visualization
12. Dark/light theme
13. Responsive desktop/mobile UI

Do not overload the MVP with social features.

---

# 5. Information Architecture

```text
TypingSpeed
│
├── Home
│
├── Practice
│   ├── Quick Practice
│   ├── Lessons
│   ├── Weak Keys
│   └── Custom Practice
│
├── Tests
│   ├── 15 Seconds
│   ├── 30 Seconds
│   ├── 60 Seconds
│   ├── 120 Seconds
│   └── Custom
│
├── Results
│
├── History
│
├── Leaderboard
│
├── Profile
│
└── Settings
    ├── Appearance
    ├── Test Preferences
    ├── Sound
    └── Account
```

---

# 6. Home Page

## Objective

Allow users to immediately start typing.

### Hero Section

Display:

```text
Improve your typing speed.

Practice. Type faster. Track your progress.

[ Start Typing Test ]
```

### Quick Test

Cards:

```text
15 sec
30 sec
60 sec
120 sec
```

### Recent Performance

Display:

```text
Best WPM       82
Average WPM    71
Accuracy       96%
Tests          42
```

### Progress Chart

Show:

```text
WPM
90 ┤
80 ┤       ●
70 ┤   ● ●   ●
60 ┤ ●
50 ┤
   └────────────
     1  2  3  4  5
```

### Recent Tests

```text
60 sec     78 WPM     97% accuracy
30 sec     82 WPM     96% accuracy
60 sec     74 WPM     98% accuracy
```

---

# 7. Typing Test

This is the most important screen in the product.

## Layout

```text
┌─────────────────────────────────────────────┐
│              TypingSpeed                    │
├─────────────────────────────────────────────┤
│                                             │
│       60 seconds     78 WPM     97%        │
│                                             │
│  The quick brown fox jumps over the lazy   │
│  dog and continues running through the...   │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │ The quick brown fox jumps...          │  │
│  │                                       │  │
│  └───────────────────────────────────────┘  │
│                                             │
│          [ Restart ]   [ End Test ]         │
└─────────────────────────────────────────────┘
```

---

# 8. Test States

The typing test has five states.

### Idle

```text
Ready?

Click the text area or start typing.
```

Timer has not started.

### Active

Timer starts when the user types the first character.

Show:

```text
58s
76 WPM
97% Accuracy
3 Errors
```

### Warning

When 10 seconds remain:

```text
10s
```

Visual emphasis should increase slightly.

### Completed

Timer reaches zero.

Automatically display result.

### Aborted

If user clicks End Test:

```text
End this test?

Your current progress will not be saved.

[ Continue ]
[ End Test ]
```

---

# 9. Text Rendering

The typing text should clearly distinguish:

### Correct

Normal/highlighted state.

### Current Character

Strong visual indicator.

Example:

```text
The quick brown
              ↑
```

### Incorrect

Show the incorrect character clearly.

### Untyped

Muted text.

Example:

```text
The quick brown fox jumps...
^^^^^^^^^^^^^^
correct       current     upcoming
```

Avoid excessive colors because they can make long typing sessions visually tiring.

---

# 10. Keyboard Visualization

Display an optional virtual keyboard.

Example:

```text
┌──────────────────────────────────────┐
│ Q W E R T Y U I O P                 │
│  A S D F G H J K L                  │
│   Z X C V B N M                     │
└──────────────────────────────────────┘
```

Highlight:

- Current key
- Incorrect key
- Recommended next key

This feature should be optional.

Users can enable:

```text
Settings → Show keyboard
```

---

# 11. Test Configuration

Before starting a test, users can select:

### Duration

```text
15 sec
30 sec
60 sec
120 sec
Custom
```

### Text Type

```text
Random Words
Quotes
Paragraphs
Common Words
Programming
Numbers
Punctuation
```

### Difficulty

```text
Easy
Medium
Hard
Expert
```

### Language

MVP:

```text
English
```

Future:

```text
Hindi
Spanish
French
German
etc.
```

---

# 12. Practice Mode

Practice mode should focus on improvement rather than competition.

## Practice Categories

### Beginner

```text
Home Row
ASDF JKL;
Top Row
Bottom Row
Common Words
```

### Skill Practice

```text
Accuracy
Speed
Numbers
Punctuation
Capital Letters
Special Characters
```

### Weak Keys

The system identifies frequently incorrect keys.

Example:

```text
Your weak keys

Q   P   B   V

Practice these keys
[ Start Practice ]
```

---

# 13. Lessons

Create progressive lessons.

### Lesson 1

Home row:

```text
asdf jkl;
```

### Lesson 2

Home + top row.

### Lesson 3

Home + bottom row.

### Lesson 4

Common words.

### Lesson 5

Sentences.

### Lesson 6

Numbers and punctuation.

Each lesson should have:

```text
Accuracy requirement: 95%
Target WPM: 30
```

User advances after meeting the requirements.

---

# 14. Result Screen

After every completed test:

```text
Great job!

78
WPM

97%
Accuracy

3
Errors

91%
Consistency
```

### Performance Breakdown

```text
Correct Characters     382
Incorrect Characters    12
Backspaces               7
Characters/min         390
Peak WPM                86
```

### Comparison

```text
Your average       71 WPM
This test          78 WPM

+7 WPM
```

### Actions

```text
[ Try Again ]
[ Practice Weak Keys ]
[ View Details ]
```

---

# 15. Detailed Statistics

Users should be able to inspect:

### Speed

- Average WPM
- Best WPM
- Peak WPM
- WPM over time

### Accuracy

- Average accuracy
- Best accuracy
- Error rate
- Most frequently missed keys

### Consistency

Display a graph showing WPM throughout the test.

Example:

```text
WPM
90 ┤          ╭─╮
80 ┤     ╭────╯ ╰──╮
70 ┤─────╯         ╰──
60 ┤
   └──────────────────
      Time →
```

---

# 16. History

Users can view previous tests.

Table:

| Date | Duration | WPM | Accuracy | Errors |
|---|---:|---:|---:|---:|
| Today | 60s | 78 | 97% | 3 |
| Today | 30s | 82 | 96% | 4 |
| Yesterday | 60s | 74 | 98% | 2 |

Filters:

```text
Today
7 Days
30 Days
All Time
```

---

# 17. Progress Dashboard

The dashboard should answer:

> "Am I actually getting better?"

Show:

### Current

```text
Average WPM
71
```

### Best

```text
Personal Best
86 WPM
```

### Improvement

```text
+12% this month
```

### Accuracy

```text
96.8%
```

### Practice

```text
12 sessions
2h 34m practice
```

---

# 18. Achievements

Introduce lightweight gamification.

Examples:

### First Test

Complete your first typing test.

### Speed Demon

Reach 80 WPM.

### Accuracy Master

Reach 99% accuracy.

### Consistent

Complete 7 days of practice.

### 100 Club

Reach 100 WPM.

### Marathon

Complete a 10-minute practice session.

Achievements should reward meaningful progress rather than encourage excessive usage.

---

# 19. Streaks

Show:

```text
🔥 7 Day Streak
```

But avoid making streaks the primary goal.

Allow users to disable streak notifications.

---

# 20. Leaderboard

Optional post-MVP feature.

Categories:

```text
Daily
Weekly
Monthly
All Time
```

Leaderboard:

```text
#1  Alex       124 WPM
#2  John       118 WPM
#3  Sarah      112 WPM
#4  You        102 WPM
```

Separate leaderboards by:

- Time
- Difficulty
- Language

Prevent obvious cheating through server-side validation.

---

# 21. User Profile

Profile should contain:

```text
Avatar
Username

Best WPM
Average WPM
Accuracy
Tests Completed
Practice Time
Current Streak
```

### Personal Bests

```text
15 sec    98 WPM
30 sec    94 WPM
60 sec    89 WPM
120 sec   83 WPM
```

---

# 22. Settings

## Appearance

```text
Theme
○ Light
○ Dark
○ System
```

## Typing

```text
Show keyboard       [ ON ]
Show live WPM       [ ON ]
Show errors         [ ON ]
Auto restart        [ OFF ]
```

## Sound

```text
Key sounds          [ OFF ]
Error sound         [ OFF ]
Completion sound    [ ON ]
```

## Accessibility

```text
Reduced motion
High contrast
Large text
Keyboard-only navigation
```

---

# 23. Responsive Design

### Desktop

Primary target.

Use a centered typing workspace with generous whitespace.

### Tablet

Maintain the same core experience while reducing margins.

### Mobile

Typing practice should remain functional, but the product should communicate that a **physical keyboard provides the best experience**.

Mobile UI should prioritize:

- Test selection
- Results
- Progress
- Statistics

Avoid forcing a virtual keyboard experience unless explicitly implemented.

---

# 24. UX Principles

### 1. Start quickly

A user should reach a typing test in:

**≤ 2 interactions**

### 2. Minimal distractions

During a test:

Hide:

- Navigation
- Marketing content
- Unnecessary controls
- Notifications

### 3. Feedback should be immediate

Users should always know:

- What they typed correctly
- Where they made a mistake
- Current WPM
- Current accuracy
- Remaining time

### 4. Don't punish mistakes excessively

Avoid aggressive animations or sounds.

### 5. Keyboard-first interaction

Users should be able to:

```text
Enter → Start
Esc → Exit
Tab → Navigate
Ctrl/Cmd + R → Restart
```

---

# 25. Accessibility

The application must support:

- WCAG 2.2 AA principles
- Keyboard navigation
- Visible focus states
- Screen-reader-friendly controls
- Sufficient color contrast
- Reduced-motion preference
- Non-color error indicators
- Accessible charts and statistics

Never rely solely on color to communicate typing errors.

---

# 26. Authentication

Authentication should be optional for basic testing.

### Guest User

Can:

- Take tests
- View current results
- Practice

### Registered User

Can:

- Save history
- Track progress
- Earn achievements
- Sync data
- Participate in leaderboards

Authentication options:

```text
Email
Google
GitHub
```

For MVP, email/password or Google OAuth is sufficient.

---

# 27. Data Model

Core entities:

```text
User
Test
TestResult
PracticeSession
Lesson
Achievement
UserAchievement
UserSettings
TypingText
```

### TestResult

```typescript
{
  id: string;
  userId: string;
  duration: number;
  wpm: number;
  accuracy: number;
  correctCharacters: number;
  incorrectCharacters: number;
  backspaces: number;
  peakWpm: number;
  consistency: number;
  textType: string;
  difficulty: string;
  completedAt: Date;
}
```

---

# 28. Recommended Technical Architecture

For a modern web implementation:

### Frontend

```text
Svelte 5
TypeScript
SvelteKit
Tailwind CSS
```

Use:

- Svelte 5 runes
- Server-side rendering where useful
- Client-side typing engine
- Minimal JavaScript during idle states
- Component-based architecture

### Backend

Possible options:

```text
Fastify
PostgreSQL
Supabase
```

### Authentication

```text
Supabase Auth
```

### Analytics

Track product events such as:

```text
test_started
test_completed
practice_started
lesson_completed
achievement_unlocked
```

Avoid collecting unnecessary keystroke data.

---

# 29. Typing Engine

The typing engine is a critical component.

Responsibilities:

```text
Start timer
Track keystrokes
Compare input with target text
Calculate WPM
Calculate accuracy
Track errors
Track backspaces
Track peak WPM
Track consistency
Detect completion
End test
```

The engine should run locally in the browser during the test for responsiveness.

Only the final result needs to be persisted.

---

# 30. Performance Requirements

### Test Input

Typing input must feel instantaneous.

Target:

```text
Input latency < 16ms
```

### Initial Load

Target:

```text
LCP < 2.5s
```

### Interaction

Target:

```text
INP < 200ms
```

### Bundle

Keep the initial JavaScript bundle as small as practical.

Avoid loading:

- Charts
- Leaderboards
- Profile functionality

until required.

---

# 31. SEO

Public pages should be indexable.

Recommended pages:

```text
/
 /typing-test
 /typing-speed-test
 /practice
 /typing-lessons
 /typing-test/1-minute
 /typing-test/30-seconds
```

Example title:

```text
Typing Speed Test - Check Your WPM | TypingSpeed
```

Example description:

```text
Test your typing speed and accuracy with free typing tests.
Improve your WPM with focused typing practice.
```

---

# 32. Monetization

MVP should remain free.

Potential future model:

### Free

- Basic typing tests
- Basic statistics
- Basic lessons

### Pro

```text
Advanced analytics
Custom tests
Unlimited history
Advanced lessons
Code typing
Personalized practice
Detailed performance reports
```

Avoid intrusive advertisements during typing tests.

---

# 33. Future AI Features

AI should be added only after the core typing experience is strong.

### AI Practice Generator

User selects:

```text
Difficulty: Hard
Focus: Punctuation
Target: 80 WPM
```

AI generates appropriate practice text.

### Personalized Coach

Example:

```text
Your speed increased 8% this week.

Your biggest weakness is punctuation.
You frequently make mistakes with:

,  .  ;  :

Recommended:
5-minute punctuation practice
```

### Adaptive Practice

Automatically generate exercises based on:

- Weak keys
- Error patterns
- WPM
- Accuracy
- Previous sessions

---

# 34. Admin Dashboard

Admin should manage:

### Typing Texts

```text
Create
Edit
Delete
Publish
Archive
```

### Lessons

```text
Lesson name
Difficulty
Target WPM
Minimum accuracy
Content
```

### Users

```text
User
Tests
WPM
Status
Created date
```

### Analytics

```text
Daily active users
Tests completed
Average WPM
Average accuracy
Retention
```

---

# 35. Security

Implement:

- Rate limiting
- Input validation
- Authentication protection
- Server-side authorization
- Secure session management
- Database row-level security where applicable
- Anti-cheat validation for leaderboards

Do not trust client-submitted WPM values for competitive rankings.

---

# 36. MVP User Flow

```text
Landing Page
     │
     ▼
Select Test
     │
     ▼
Typing Screen
     │
     ▼
Start Typing
     │
     ▼
Live Metrics
     │
     ▼
Test Complete
     │
     ▼
Results
     │
     ├── Try Again
     │
     ├── Practice Weak Keys
     │
     └── View History
```

---

# 37. Primary Success Metrics

### Activation

Percentage of users who complete their first test.

Target:

```text
> 60%
```

### Test Completion

Percentage of started tests completed.

Target:

```text
> 80%
```

### Repeat Usage

Users returning within 7 days.

Target:

```text
> 30%
```

### Improvement

Users improving their average WPM after repeated practice.

Target:

```text
> 50% of active users
```

---

# 38. MVP Acceptance Criteria

The MVP is ready when:

- [ ] User can start a typing test without authentication
- [ ] Timer starts on first keystroke
- [ ] WPM updates in real time
- [ ] Accuracy updates in real time
- [ ] Incorrect characters are clearly identified
- [ ] Test automatically ends when time expires
- [ ] Results are displayed immediately
- [ ] User can restart the test
- [ ] Multiple durations are supported
- [ ] Test results can be saved for authenticated users
- [ ] History page displays previous results
- [ ] Basic progress statistics are available
- [ ] UI works on desktop and tablet
- [ ] Keyboard navigation works
- [ ] Dark mode works
- [ ] No significant typing/input lag occurs

---

# 39. Suggested Development Phases

## Phase 1 — Core Typing Engine

- Typing screen
- Timer
- Text rendering
- Input handling
- WPM
- Accuracy
- Errors
- Results

## Phase 2 — Practice

- Practice modes
- Lessons
- Difficulty
- Keyboard visualization
- Weak-key detection

## Phase 3 — Accounts & Progress

- Authentication
- User profile
- Test history
- Progress charts
- Personal bests

## Phase 4 — Gamification

- Achievements
- Streaks
- Leaderboards
- Challenges

## Phase 5 — AI

- Personalized practice
- AI-generated text
- Typing coach
- Adaptive learning

---

# 40. Recommended MVP Navigation

Desktop:

```text
┌────────────────────────────────────────────────────┐
│ TypingSpeed    Practice   Tests   Progress   Profile│
└────────────────────────────────────────────────────┘
```

For the actual typing test, switch to a distraction-free layout:

```text
┌────────────────────────────────────────────────────┐
│ TypingSpeed                              60 seconds │
│                                                    │
│                  78 WPM                            │
│                  97% Accuracy                      │
│                                                    │
│        The quick brown fox jumps over...           │
│                                                    │
│                 [ Restart ]                        │
└────────────────────────────────────────────────────┘
```

---

# 41. Product Positioning

### Short tagline

**Type faster. Type better.**

### Alternative

**Practice your typing. Improve your speed.**

### Brand message

> TypingSpeed helps you build faster, more accurate typing through focused practice, measurable progress, and real-time feedback.

---

# 42. Final Product Direction

The product should not try to become a large learning platform immediately.

The strongest initial positioning is:

> **A fast, beautiful, distraction-free typing speed test and practice tool.**

The core loop should be:

```text
Test
  ↓
See performance
  ↓
Identify weakness
  ↓
Practice
  ↓
Test again
  ↓
Improve WPM
```

If this loop is fast and satisfying, additional features such as lessons, achievements, leaderboards, and AI coaching can be layered on later.