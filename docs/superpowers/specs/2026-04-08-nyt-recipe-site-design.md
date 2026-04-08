# NYT Recipes-Style Site — Design Spec

A recipe publishing platform built with Grove, inspired by NYT Cooking's editorial aesthetic. Open contributions — anyone can sign up, author recipes, and engage with the community through reviews, collections, and meal planning.

## Architecture

**Approach:** One Grove module per entity. Five modules, each owning a single record type. Cross-module references use `Id` fields. The web layer stitches data across modules for rendering.

```
modules/
  recipes/        — recipe content, metadata, denormalized ratings
  users/          — user profiles
  reviews/        — ratings, written reviews, user photos
  collections/    — named recipe collections per user
  meal_plans/     — weekly meal plans per user
```

## Data Model

### `recipes` module

| Field | Type | Notes |
|-------|------|-------|
| title | String | Recipe name |
| description | String | Headnote / intro paragraph |
| author_id | Id | Reference to user record |
| yield | String | e.g., "4 servings", "1 loaf" |
| prep_time | Int | Minutes |
| cook_time | Int | Minutes |
| difficulty | String | "easy", "medium", "hard" |
| hero_image | Blob | Main photo (Grove file upload) |
| ingredients | List<{name: String, quantity: String, unit: String, group: String}> | Grouped ingredient list |
| steps | List<{instruction: String, photo: Blob, order: Int}> | Numbered steps with optional photos |
| tags | List\<String\> | Cuisine, meal type, dietary labels |
| notes | String | Cook's notes / tips |
| status | String | "draft" or "published" (default: "draft") |
| rating_avg | Decimal | Denormalized average rating |
| rating_count | Int | Denormalized review count |

### `users` module

| Field | Type | Notes |
|-------|------|-------|
| name | String | Display name |
| bio | String | Author bio |
| avatar | Blob | Profile photo (Grove file upload) |
| status | String | "active" or "suspended" (default: "active") |

### `reviews` module

| Field | Type | Notes |
|-------|------|-------|
| recipe_id | Id | Reference to recipe record |
| user_id | Id | Reference to user record |
| rating | Int | 1–5 stars |
| body | String | Written review text |
| photos | List\<Blob\> | User-submitted photos (Grove file upload) |
| status | String | "visible" or "hidden" (default: "visible") |

### `collections` module

| Field | Type | Notes |
|-------|------|-------|
| user_id | Id | Owner |
| name | String | Collection name, e.g., "Weeknight Dinners" |
| description | String | Optional description |
| recipe_ids | List\<Id\> | Ordered list of saved recipe references |

### `meal_plans` module

| Field | Type | Notes |
|-------|------|-------|
| user_id | Id | Owner |
| week_start | Date | Monday of the planned week |
| entries | List<{day: String, meal: String, recipe_id: Id}> | day: "monday"–"sunday", meal: "breakfast"/"lunch"/"dinner" |

## Actions & Events

### `recipes`

| Action | Params | Events Emitted |
|--------|--------|----------------|
| `create` (@create) | title, description, author_id, yield, prep_time, cook_time, difficulty, hero_image, ingredients, steps, tags, notes | `created` |
| `update` | any editable field | `updated` |
| `publish` | — | `status_changed` → "published" |
| `unpublish` | — | `status_changed` → "draft" |
| `update_rating` | rating_avg, rating_count | `rating_updated` |

### `users`

| Action | Params | Events Emitted |
|--------|--------|----------------|
| `create` (@create) | name, bio, avatar | `created` |
| `update` | name, bio, avatar | `updated` |
| `suspend` | — | `status_changed` → "suspended" |

### `reviews`

| Action | Params | Events Emitted |
|--------|--------|----------------|
| `create` (@create) | recipe_id, user_id, rating, body, photos | `created` |
| `update` | body, rating, photos | `updated` |
| `hide` | — | `status_changed` → "hidden" |

### `collections`

| Action | Params | Events Emitted |
|--------|--------|----------------|
| `create` (@create) | user_id, name, description | `created` |
| `update` | name, description | `updated` |
| `add_recipe` | recipe_id | `recipe_added` |
| `remove_recipe` | recipe_id | `recipe_removed` |

### `meal_plans`

| Action | Params | Events Emitted |
|--------|--------|----------------|
| `create` (@create) | user_id, week_start | `created` |
| `set_entry` | day, meal, recipe_id | `entry_set` |
| `remove_entry` | day, meal | `entry_removed` |

## Pages & Web Layer

### Navigation (all pages)

Top bar: Logo/site name left, navigation links right (Browse, Search, My Recipe Box, Sign In/Profile). Clean serif typography, 2px bottom border.

### Homepage (`/`)

**Layout: Search-forward + tags**

- Prominent search bar: "What do you want to cook?"
- Tag pills below for quick filtering (cuisine, meal type, dietary)
- 2-column grid of recipe cards (image, title, rating, time)
- Cards link to recipe detail

### Browse & Search (`/recipes`)

- Same search bar as homepage
- Filter sidebar or pills: tags, cuisine, difficulty, time range
- Paginated 2-column recipe card grid
- Search by title and ingredient

### Recipe Detail (`/recipes/:id`)

**Layout: Classic NYT (Layout A)**

1. Full-width hero image
2. Centered title block: recipe name, byline (linked to author profile), star rating + count
3. Headnote in italics
4. Metadata bar: prep time, cook time, yield, difficulty
5. Two-column body:
   - **Left sidebar (35%):** Ingredients list, grouped by section headers
   - **Main column (65%):** Numbered preparation steps, each with optional step photo
6. Cook's notes section
7. "Save to Collection" button
8. Reviews section:
   - Star rating input + text area + photo upload for submitting reviews
   - List of reviews (newest first): author avatar + name, stars, text, photo thumbnails, date

### Author Profile (`/users/:id`)

- Avatar, display name, bio
- Grid of their published recipes (same card format as browse)

### Recipe Editor (`/recipes/new`, `/recipes/:id/edit`)

Form-based editor:
- Text inputs: title, headnote, yield, cook's notes
- Dropdowns: difficulty, prep time, cook time
- Ingredient builder: add rows with quantity, unit, name; group heading support
- Step builder: numbered steps, each with text area + optional photo upload (Grove file upload)
- Hero image upload (Grove file upload)
- Tag selector: pick from existing or add new
- Action buttons: Save as Draft / Publish

### Recipe Box (`/my/collections`)

- Grid of collection cards (name, description, recipe count)
- Click into collection → grid of recipe cards
- Create / rename / delete collections
- "Save to Collection" modal accessible from recipe cards and detail pages

### Meal Planner (`/my/meal-plan`)

- Weekly calendar grid: columns Mon–Sun, rows Breakfast/Lunch/Dinner
- Click cell → modal to search and pick a recipe
- Each filled cell shows recipe thumbnail + title
- Week navigation: prev/next week arrows

## Design System

- **Typography:** Serif (Georgia / system serif) for headings and body text. Sans-serif (system-ui) for UI elements, metadata, navigation.
- **Colors:** Warm neutral background (`#faf9f7`), dark text (`#333`), NYT red accent (`#c41d1d`) for CTAs and highlights, muted grays for metadata.
- **Spacing:** Generous whitespace, wide content margins on recipe detail.
- **Cards:** Subtle shadows, rounded corners, image-forward with title/metadata below.
- **File uploads:** All image fields (hero_image, step photos, review photos, avatar) use Grove's built-in Blob/file upload system.

## Denormalization Strategy

When a review is created or updated, the `recipes` module's `rating_avg` and `rating_count` fields are updated via the `update_rating` action. This avoids expensive cross-module aggregation on every recipe page load. The web layer is responsible for triggering this update after review mutations.

## Build Order

All built in a single pass, but implementation should follow this dependency order:

1. **users** module — no dependencies
2. **recipes** module — depends on users (author_id)
3. **reviews** module — depends on recipes + users
4. **collections** module — depends on recipes + users
5. **meal_plans** module — depends on recipes + users
6. **Web layer** — all pages, using all modules
