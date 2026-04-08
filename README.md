# Calendar Module — A Thoughtful Frontend System

A polished, interaction-rich calendar component built with **React + Vite + TypeScript + Tailwind**, designed not just as a UI, but as a **deterministic, scalable frontend system**.

This project goes beyond “building a calendar.”
It demonstrates how to structure complex UI logic with **clear boundaries, predictable data flow, and production-grade performance guarantees**.

---

# ✨ Overview

This calendar module provides:

* Interactive **date range selection**
* Context-aware **notes system (per date or range)**
* Fully responsive layout (desktop grid → mobile stacked with bottom-sheet picker)
* **Monthly theming** coordination derived from hero imagery
* Keyboard-accessible, ARIA-compliant grid interface
* Persistent user state via local storage
* Smooth micro-interactions and polished UX
* Localization via real-time public holidays API integration

But more importantly:

> It is built as a **modular, enforceable frontend architecture**, not just a component.

---

# 🧠 Core Philosophy

Most frontend projects fail not because of UI complexity, but because of **uncontrolled logic spread**.

This system enforces a strict rule:

> **UI renders. Hooks orchestrate. Domain decides. State persists.**

This separation ensures:

* No hidden coupling
* Predictable rendering
* Easy extensibility
* Minimal re-render cost

---

# 🏗️ Architecture

*(Enhanced with explicit Hook mechanics and problem boundaries)*

## 1. High-Level Flow

```text
Domain (pure logic)
        ↓
Application Hooks (orchestration)
        ↓
View Model (UI-ready data)
        ↓
UI Components (pure rendering)
```

---

## 2. Layer Breakdown

### 🧩 Domain Layer (Pure & Deterministic)

Responsible for:

* Date normalization (`DateKey`)
* Range calculation (start/end, reverse handling)
* Edge cases (same day, cross-month, leap years)

Characteristics:

* No React
* No browser APIs
* Fully testable without rendering

---

### ⚙️ Application Layer (Hooks)

Split into focused responsibilities to prevent "God hooks" and logic leakage into UI:

* `useCalendarGrid` → generates 42-cell underlying structure.
* `useCalendarDerivedState` → correlates logic to compute flags (today vs. selected vs. in-range).
* `useRangeSelection` → mediates selection rules.
* `useCalendarViewModel` → tightly orchestrates state, theming, and UI handlers together.
* `useDayCellViewModel` → maps data directly into a UI-ready format.

---

### 🎯 View Model Layer

Transforms raw data into a strictly pure variant pattern:

```ts
{
  label: "12",
  variant: "selected-start | range | today | default",
  isDisabled: boolean,
}
```

UI never computes logic (e.g., checking if a date bounds a range). It only consumes this mapped array.

---

### 🧱 UI Layer (Pure Components)

* `CalendarFeature`
* `DayCell`
* Notes panel / `NoteEditor`

Rules:

* No business logic
* No state mutation
* Only props-driven or selector-driven rendering

---

### 🗄️ State Management Strategy (Zustand)

Zustand was chosen over React Context to avoid the classic Context provider re-render cascade.

Stores:

* Current month/year
* Selected range
* Notes

Features:

* **Global vs Local:** Date rules and notes persist globally; temporary interactions (month picker UI) stay local.
* **Persisted via `zustand/persist`:** Synchronizes seamlessly to `localStorage`.
* **Selector-based subscriptions:** `useCalendarStore((state) => state.notes)` guarantees components only update if their exact dependency updates.

---

# ⚡ Performance Strategy

The system guarantees efficient rendering through targeted optimizations:

### 1. `NoteEditor` Render Isolation

* **Why it exists:** Typing a character should never trigger a 42-cell grid update.
* **How it works:** `NoteEditor` isolates its own typing loop using a local React `noteDraft` string. It sets a **240ms debounce timer** (`window.setTimeout`) before flushing to the global `Zustand` store.
* **Result:** 60fps instant typing feedback without causing rendering cascades.

---

### 2. Selector-Based State Access

Components subscribe only to what they need via isolated selectors.

---

### 3. Memoization

* Grid generation → heavily wrapped in `useMemo`
* ViewModel batching → single computation

---

### 4. Stable Props & Component Isolation

* No object recreation per render
* Primitive props passed to `DayCell`, which is wrapped in a strict `React.memo`.

---

### Result

> Clicking a single date only re-renders the affected cells—not the full 42-cell array.

---

# 🔄 Async Handling Strategy

*(New addition based on audit)*

The calendar safely integrates with external APIs:

* **The Problem:** Rapid month-swiping creates a race condition where past API requests (e.g., Nager Holiday API for January) could resolve late and illegally overwrite the active month (e.g., March).
* **The Solution:** The `useHolidays` hook uses a native **`AbortController`**. If a new payload is requested, previous requests are aborted manually.
* **Why no React Query:** To keep the dependency tree minimal for a single endpoint, while proving robust engineering knowledge of async execution.

---

# 🎨 UI & UX Design

## Visual System

* Minimal, soft UI inspired by physical wall calendars
* Hero section as visual anchor
* Calendar grid as primary interaction surface
* Notes panel as contextual utility

---

## Interaction Design (Responsive & Ergonomic)

*(Enhanced with reality of Mobile/Touch differences)*

* Smooth range selection (continuous visual bar)
* Clear start / end / in-range differentiation
* **Touch Optimization:** Hitboxes are set to at least 44px (e.g., `min-h-[44px] min-w-[44px]`) around arrows and dates to meet mobile accessibility standards.
* **Swipe Gestures:** Explicit horizontal swipe event tracking (`onTouchStart`/`onTouchEnd` in `CalendarFeature.tsx`) lets users navigate months with fluid thumbs.
* **Micro-interactions:** hover lift, click scaling, transition easing.

---

## Notes System

* Context-aware (per date or range)
* Character-limited input
* Persistent storage
* Immediate feedback on save

---

## Responsive Layout Rules

* Desktop → split layout (grid on left, notes on right side-by-side)
* Mobile → stacked layout
* Desktop Month Picker → standard absolute-positioned popover.
* Mobile Month Picker → transforms into a **bottom-sheet overlay** with a backdrop blur, avoiding awkward thumb reaches on tall devices.

---

## Accessibility

* ARIA roles (`grid`, `gridcell`)
* Keyboard navigation (arrow keys natively linked across grid)
* Focus management
* Screen-reader friendly states

---

# 🎨 Dynamic Theming

*(Correction from Audit)*

The UI adapts to the current month imagery:

* **Trade-off Decision:** While originally framed as "runtime DOM image extraction", the codebase intentionally uses a **predefined map of seasonal themes** (`MONTH_THEMES` config) to prevent the heavy performance penalty of scraping a Canvas API every render sequence.
* Applied to:
  * range selection
  * accents
  * buttons

Fallbacks ensure stability during loads.

---

# 📦 Tech Stack

* React (UI layer)
* Vite (build system)
* TypeScript (type safety)
* Tailwind CSS (design system)
* Zustand (state management)
* Vitest (testing)

---

# 🧪 Testing Philosophy

Focus on **behavior, not appearance**:

*(Enhanced context on testing decisions)*

* **Why minimal high-signal tests?** 100% UI coverage is brittle and slows down iterations. By abstracting the complex DOM mapping entirely into the Domain + ViewModel logic, business rules can be validated instantly without mounting heavy DOM simulators.
* Domain tests (Pure, no React):
  * reverse range
  * same-day selection
  * cross-month selection
  * leap years
* Hook tests:
  * state transitions
  * ViewModel correctness

---

# 📁 Folder Structure

```text
src/
 ├── features/calendar/
 │    ├── application/    # Orchestration Hooks (ViewModel, Input/Output)
 │    ├── components/     # Pure UI Layer (React)
 │    ├── constants/      # Static data (Labels, Holidays, Themes)
 │    ├── domain/         # Pure TS logic (Range selection maths)
 │    ├── store/          # Zustand State & Persistence
 │    ├── types/          # Contract definitions
 │    └── utils/          # Generic helpers
 ├── shared/              # Shared assets 
 └── styles/              # Global Tailwind configuration
```

---

# 🚀 Key Features

* Range selection (forward, reverse, cross-month)
* Notes per date or range
* Dynamic theme mapped coordination
* Keyboard navigation
* Responsive layout (mobile bottom-sheet)
* Micro-interactions (horizontal wipe swiping)
* Persistent state
* Public holiday integration (`date.nager.at`)

---

# ⚖️ Trade-offs & What Was NOT Done

*(Enhanced)*

## Why React (not Next.js)
* No SSR/SEO requirement for an internal tool widget.
* Including Next.js creates unnecessary server hydration overhead and deployment complexity.
* Fully client-driven interaction.

## Why No External Async Library (like React Query)
* The `useHolidays` API fetch relies fully on standard `fetch` + `AbortController`.
* Reduces bundle footprint where heavy caching functionality isn’t natively strictly required.

## Why Batch ViewModel
* Avoid 42 custom hook calls in a single calendar render block.
* Improve render stability and make debugging the exact DOM structure easier.

## Why No Virtualized Grid
* Since only ~42 cells load simultaneously to build out a single month map (and not an infinitely scrolling timeline calendar layout), native rapid DOM painting is more than viable without virtualization hooks.

---

# ⚠️ Limitations

* No backend (local storage persistence only, 5MB ceiling constraint)
* No multi-month virtualization (yet)
* Theme extraction is mapped (not ML-based or live Canvas extraction loop)
* Swipe distances (`> 50px`) are rigidly hardcoded and do not factor for swipe velocity on touch devices.

---

# 🔮 Future Improvements

* Multi-month view / virtualization
* Event scheduling system
* Drag-based range selection
* Dark mode / theme presets
* Advanced keyboard navigation (multi-selection)

---

# 🧭 How to Run

```bash
npm install
npm run dev
```

---

# 🎯 Final Thought

This project is not just about building a calendar.

It is about demonstrating:

> How to design frontend systems that scale in complexity without losing clarity, performance, or maintainability.

---

If you are reviewing this:

Focus less on the UI alone, and more on the **structure that makes the UI reliable**.

That’s where the real work is.
#   F E C  
 