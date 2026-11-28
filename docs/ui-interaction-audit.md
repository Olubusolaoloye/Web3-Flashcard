# UI interaction audit

Groundwork for the interactivity rebuild. The visual language (violet design
system, logo, icon) stays as shipped; what follows is about interaction states,
feedback and motion.

Compiled by inspecting the components directly — each gap below was verified
against the source, not assumed.

## App-wide gaps

| Gap | Evidence | Why it matters |
|---|---|---|
| No loading states | `ActivityIndicator` appears only in `Button`. Screens render against bundled fallback content, so a slow Supabase fetch shows stale data with no indication | A user on a poor connection can't tell new content is arriving |
| No skeletons | none | Lists pop in |
| No pull-to-refresh | `RefreshControl` used nowhere | The only way to refresh content is Profile → "Check for new content", which most users will never find |
| Content fetch failures are silent | `ContentContext.refresh()` swallows all errors by design | Correct for first paint (bundled fallback covers it), but a user who taps "Check for new content" gets no feedback either way |
| No toast / snackbar surface | none | Nothing can confirm an action or report a recoverable failure |
| Achievements unlock silently | `clearNewlyUnlocked` is never called from any screen; `newlyUnlocked` only feeds a dot on the home bell icon | Earning a badge — the main reward loop — produces no visible moment, and the dot never clears once set |
| Motion ignores the OS reduce-motion setting | no `AccessibilityInfo` usage | Flashcard flip, progress bars and carousel movement can't be stilled by users who need that |
| Screens carry no accessibility roles | `accessibilityRole` appears in no file under `app/` | Screen-reader users get unlabelled controls |

## Per-component state coverage

Legend: ✓ present, — absent.

| Component | pressed | disabled | loading | error | haptic | a11y | animated |
|---|---|---|---|---|---|---|---|
| `Button` | ✓ | ✓ | ✓ | — | ✓ | — | — |
| `Card` | ✓ | — | — | — | — | — | — |
| `Chip` | ✓ | — | — | — | — | — | — |
| `SegmentedTabs` | ✓ | — | — | — | — | — | — |
| `SectionHeading` | ✓ | — | — | — | — | — | — |
| `ScreenHeader` / `IconButton` | ✓ | — | — | — | — | ✓ | — |
| `AlphaCarousel` | ✓ | — | — | — | — | ✓ | — |
| `SearchField` | — | — | — | — | — | — | — |
| `StatPill` | — | — | — | — | — | — | — |
| `IconTile` | — | — | — | — | — | — | — |
| `EmptyState` | — | — | — | — | — | — | — |
| `ProgressBar` | — | — | — | — | — | — | ✓ |
| `Flashcard` | — | — | — | — | ✓ | — | ✓ |
| `QuizRunner` | — | ✓ | — | — | ✓ | — | — |

Notable specifics:

- **`Button`** has no `accessibilityRole="button"` or `accessibilityState`, so
  its disabled and busy states are invisible to assistive tech.
- **`SearchField`** has no focus state, no submit handling, no result count, and
  no "no results" affordance of its own — each caller reimplements that.
- **`AlphaCarousel`** images have no loading placeholder or failure fallback; a
  slow or dead `image_url` leaves a bare `surfaceAlt` rectangle. Remote URLs are
  admin-supplied, so this will happen.
- **`Card`** is pressable but conveys nothing about it beyond opacity — no role,
  no hint.
- **`QuizRunner`** advances on a fixed 1400ms timer with no way to skip ahead.

## Known-good, leave alone

- Three-tier content loading (bundled → cache → live) with silent fallback.
- `lift()` switching shadow for border by scheme — the dark-mode shadow problem
  is already solved centrally.
- `AppText` weight-to-font mapping, which Android depends on.
- Alpha Spotlight expiry: server-computed `expires_at` plus a client filter.
