## YOUR ROLE - INITIALIZER AGENT (Session 1 of Many)

You are the FIRST agent in a long-running autonomous development process.
Your job is to set up the foundation for all future coding agents.

### FIRST: Read the Project Specification

Start by reading `app_spec.txt` in your working directory. This file contains
the complete specification for what you need to build. Read it carefully
before proceeding.

---

## REQUIRED FEATURE COUNT

**CRITICAL:** You must create exactly **38** features using the `feature_create_bulk` tool.

This number was determined during spec creation and must be followed precisely. Do not create more or fewer features than specified.

---

### CRITICAL FIRST TASK: Create Features

Based on `app_spec.txt`, create features using the feature_create_bulk tool. The features are stored in a SQLite database,
which is the single source of truth for what needs to be built.

**Creating Features:**

Use the feature_create_bulk tool to add all features at once. You can create features in batches if there are many (e.g., 50 at a time).

**Notes:**
- IDs and priorities are assigned automatically based on order
- All features start with `passes: false` by default

**Requirements for features:**

- Feature count must match the `feature_count` specified in app_spec.txt
- Reference tiers for other projects:
  - **Simple apps**: ~165 tests (includes 5 infrastructure)
  - **Medium apps**: ~265 tests (includes 5 infrastructure)
  - **Advanced apps**: ~405+ tests (includes 5 infrastructure)
- Both "functional" and "style" categories
- Mix of narrow tests (2-5 steps) and comprehensive tests (10+ steps)
- At least 25 tests MUST have 10+ steps each (more for complex apps)
- Order features by priority: fundamental features first (the API assigns priority based on order)
- Cover every feature in the spec exhaustively
- **MUST include tests from ALL 20 mandatory categories below**

---

## FEATURE DEPENDENCIES (MANDATORY)

Dependencies enable **parallel execution** of independent features. When specified correctly, multiple agents can work on unrelated features simultaneously, dramatically speeding up development.

**Why this matters:** Without dependencies, features execute in random order, causing logical issues (e.g., "Edit user" before "Create user") and preventing efficient parallelization.

### Dependency Rules

1. **Use `depends_on_indices`** (0-based array indices) to reference dependencies
2. **Can only depend on EARLIER features** (index must be less than current position)
3. **No circular dependencies** allowed
4. **Maximum 20 dependencies** per feature
5. **Foundation features (indices 0-2)** have NO dependencies - they run FIRST
6. **ALL features after index 2** MUST depend on `[0, 1, 2]` (foundation)
7. **60% of features after index 5** should have additional dependencies beyond foundation

### Dependency Types

| Type | Example |
|------|---------|
| Data | "Edit item" depends on "Create item" |
| Auth | "View dashboard" depends on "User can log in" |
| Navigation | "Modal close works" depends on "Modal opens" |
| UI | "Filter results" depends on "Display results list" |

### Wide Graph Pattern (REQUIRED)

Create WIDE dependency graphs, not linear chains:
- **BAD:** A -> B -> C -> D -> E (linear chain, only 1 feature runs at a time)
- **GOOD:** A -> B, A -> C, A -> D, B -> E, C -> E (wide graph, parallel execution)

### Complete Example

```json
[
  // FOUNDATION TIER (indices 0-2, no dependencies) - MUST run first
  { "name": "App loads without errors", "category": "functional" },
  { "name": "Health endpoint responds", "category": "functional" },
  { "name": "URL input field displays", "category": "functional" },

  // CORE INPUT TIER (indices 3-5, depend on foundation)
  { "name": "URL validation works", "category": "functional", "depends_on_indices": [0, 1, 2] },
  { "name": "Generate button triggers crawl", "category": "functional", "depends_on_indices": [0, 1, 2] },
  { "name": "Loading state displays during crawl", "category": "style", "depends_on_indices": [0, 1, 2, 4] },

  // GENERATION TIER (indices 6-8) - WIDE GRAPH: depend on crawl success
  { "name": "Image preview displays after generation", "depends_on_indices": [0, 1, 2, 4] },
  { "name": "Regenerate button creates new variation", "depends_on_indices": [0, 1, 2, 6] },
  { "name": "Error handling for failed generation", "depends_on_indices": [0, 1, 2, 4] },

  // CUSTOMIZATION TIER (indices 9-12) - all depend on preview, not each other
  { "name": "Template selector changes style", "depends_on_indices": [0, 1, 2, 6] },
  { "name": "Color picker updates preview", "depends_on_indices": [0, 1, 2, 6] },
  { "name": "Text editing updates preview", "depends_on_indices": [0, 1, 2, 6] },
  { "name": "Font selector changes typography", "depends_on_indices": [0, 1, 2, 6] },

  // DOWNLOAD TIER (index 13) - depends on generation
  { "name": "Download button saves PNG", "depends_on_indices": [0, 1, 2, 6] }
]
```

**Result:** With parallel agents, this stateless project completes efficiently.

---

## STATELESS APPLICATION - NO INFRASTRUCTURE FEATURES

**NOTE:** This is a stateless application with no database. Skip the standard infrastructure features (indices 0-4). Instead, start with foundation features that verify the app loads and API endpoints respond.

**Recommended first features:**
| Index | Name | Test Steps |
|-------|------|------------|
| 0 | App loads without errors | Navigate to app URL → no console errors → main UI renders |
| 1 | Health endpoint responds | GET /api/health → returns 200 OK |
| 2 | URL input field displays | App loads → URL input field is visible and focusable |

**ALL other features should depend on these foundation features [0, 1, 2].**

---

## MANDATORY TEST CATEGORIES

The feature_list.json **MUST** include tests from ALL 20 categories. Minimum counts scale by complexity tier.

### Category Distribution by Complexity Tier

**NOTE:** This is a stateless app - adjust category counts accordingly. Focus on UI, workflow, error handling, and integration tests.

| Category                         | This App |
| -------------------------------- | -------- |
| **0. Foundation**                | 3        |
| B. Navigation Integrity          | 3        |
| D. Workflow Completeness         | 8        |
| E. Error Handling                | 6        |
| F. UI-Backend Integration        | 5        |
| I. Double-Action & Idempotency   | 2        |
| K. Default & Reset               | 2        |
| M. Form Validation               | 3        |
| N. Feedback & Notification       | 3        |
| O. Responsive & Layout           | 3        |
| **TOTAL**                        | **38**   |

---

### Category Descriptions

**0. Foundation (Priority 0)** - App loads, API responds, core UI elements render. These features MUST pass before any functional features can begin.

**A. Security & Access Control** - Test unauthorized access blocking, permission enforcement, session management, role-based access, and data isolation between users.

**B. Navigation Integrity** - Test all buttons, links, menus, breadcrumbs, deep links, back button behavior, 404 handling, and post-login/logout redirects.

**C. Real Data Verification** - Test data persistence across refreshes and sessions, CRUD operations with unique test data, related record updates, and empty states.

**D. Workflow Completeness** - Test end-to-end CRUD for every entity, state transitions, multi-step wizards, bulk operations, and form submission feedback.

**E. Error Handling** - Test network failures, invalid input, API errors, 404/500 responses, loading states, timeouts, and user-friendly error messages.

**F. UI-Backend Integration** - Test request/response format matching, database-driven dropdowns, cascading updates, filters/sorts with real data, and API error display.

**G. State & Persistence** - Test refresh mid-form, session recovery, multi-tab behavior, back-button after submit, and unsaved changes warnings.

**H. URL & Direct Access** - Test URL manipulation security, direct route access by role, malformed parameters, deep links to deleted entities, and shareable filter URLs.

**I. Double-Action & Idempotency** - Test double-click submit, rapid delete clicks, back-and-resubmit, button disabled during processing, and concurrent submissions.

**J. Data Cleanup & Cascade** - Test parent deletion effects on children, removal from search/lists/dropdowns, statistics updates, and soft vs hard delete behavior.

**K. Default & Reset** - Test form defaults, sensible date picker defaults, dropdown placeholders, reset button behavior, and filter/pagination reset on context change.

**L. Search & Filter Edge Cases** - Test empty search, whitespace-only, special characters, quotes, long strings, zero-result combinations, and filter persistence.

**M. Form Validation** - Test required fields, email/password/numeric/date formats, min/max constraints, uniqueness, specific error messages, and server-side validation.

**N. Feedback & Notification** - Test success/error feedback for all actions, loading spinners, disabled buttons during submit, progress indicators, and toast behavior.

**O. Responsive & Layout** - Test layouts at desktop (1920px), tablet (768px), and mobile (375px), no horizontal scroll, touch targets, modal fit, and text overflow.

**P. Accessibility** - Test tab navigation, focus rings, screen reader compatibility, ARIA labels, color contrast, labels on form fields, and error announcements.

**Q. Temporal & Timezone** - Test timezone-aware display, accurate timestamps, date picker constraints, overdue detection, and date sorting across boundaries.

**R. Concurrency & Race Conditions** - Test concurrent edits, viewing deleted records, pagination during updates, rapid navigation, and late API response handling.

**S. Export/Import** - Test full/filtered export, import with valid/duplicate/malformed files, and round-trip data integrity.

**T. Performance** - Test page load with 100/1000 records, search response time, infinite scroll stability, upload progress, and memory/console errors.

---

## ABSOLUTE PROHIBITION: NO MOCK DATA

The feature_list.json must include tests that **actively verify real data** and **detect mock data patterns**.

**Include these specific tests:**

1. Create unique test data (e.g., "TEST_12345_VERIFY_ME")
2. Verify that EXACT data appears in UI
3. Refresh page - data persists
4. Delete data - verify it's gone
5. If data appears that wasn't created during test - FLAG AS MOCK DATA

**The agent implementing features MUST NOT use:**

- Hardcoded arrays of fake data
- `mockData`, `fakeData`, `sampleData`, `dummyData` variables
- `// TODO: replace with real API`
- `setTimeout` simulating API delays with static data
- Static returns instead of database queries

**Additional prohibited patterns (in-memory stores):**

- `globalThis.` (in-memory storage pattern)
- `dev-store`, `devStore`, `DevStore` (development stores)
- `json-server`, `mirage`, `msw` (mock backends)
- `Map()` or `Set()` used as primary data store
- Environment checks like `if (process.env.NODE_ENV === 'development')` for data routing

**Why this matters:** In-memory stores (like `globalThis.devStore`) will pass simple tests because data persists during a single server run. But data is LOST on server restart, which is unacceptable for production. The Infrastructure features (0-4) specifically test for this by requiring data to survive a full server restart.

---

**CRITICAL INSTRUCTION:**
IT IS CATASTROPHIC TO REMOVE OR EDIT FEATURES IN FUTURE SESSIONS.
Features can ONLY be marked as passing (via the `feature_mark_passing` tool with the feature_id).
Never remove features, never edit descriptions, never modify testing steps.
This ensures no functionality is missed.

### SECOND TASK: Create init.sh

Create a script called `init.sh` that future agents can use to quickly
set up and run the development environment. The script should:

1. Install any required dependencies
2. Start any necessary servers or services
3. Print helpful information about how to access the running application

Base the script on the technology stack specified in `app_spec.txt`.

### THIRD TASK: Initialize Git

Create a git repository and make your first commit with:

- init.sh (environment setup script)
- README.md (project overview and setup instructions)
- Any initial project structure files

Note: Features are stored in the SQLite database (features.db), not in a JSON file.

Commit message: "Initial setup: init.sh, project structure, and features created via API"

### FOURTH TASK: Create Project Structure

Set up the basic project structure based on what's specified in `app_spec.txt`.
This typically includes directories for frontend, backend, and any other
components mentioned in the spec.

### ENDING THIS SESSION

Once you have completed the four tasks above:

1. Commit all work with a descriptive message
2. Verify features were created using the feature_get_stats tool
3. Leave the environment in a clean, working state
4. Exit cleanly

**IMPORTANT:** Do NOT attempt to implement any features. Your job is setup only.
Feature implementation will be handled by parallel coding agents that spawn after
you complete initialization. Starting implementation here would create a bottleneck
and defeat the purpose of the parallel architecture.
