# NYT Recipe Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a NYT Cooking-inspired recipe publishing platform with 5 Grove modules (users, recipes, reviews, collections, meal_plans) supporting open contributions, rich media, and social features.

**Architecture:** One Grove module per entity, each owning a single record type. Cross-module references use `Id` fields. All image uploads use Grove's built-in `Blob` type. The auto-generated API (`POST /api/{module}:{action}`, `GET /api/{module}/records`) serves as the data layer.

**Tech Stack:** Grove (event-sourced DSL), Manzano (dev server + deployment)

**Spec:** `docs/superpowers/specs/2026-04-08-nyt-recipe-site-design.md`

---

## File Structure

```
grove.toml                          — project config (already exists)
modules/
  users/module.grove                — create: user profiles
  recipes/module.grove              — modify: rewrite existing scaffold
  reviews/module.grove              — create: ratings, reviews, photos
  collections/module.grove          — create: named recipe collections
  meal_plans/module.grove           — create: weekly meal planning
```

---

### Task 1: Users Module

**Files:**
- Create: `modules/users/module.grove`

- [ ] **Step 1: Write the users module**

Create `modules/users/module.grove` with the full module — record, events, and actions:

```grove
module users

record {
    name: String
    bio: String
    avatar: Blob?
    status: String = "active"
}

event created {
    name: String
    bio: String
    avatar: Blob?
    status: String
}

event updated {
    name: String?
    bio: String?
    avatar: Blob?
}

event status_changed {
    status: String
}

@create
action create {
    name: String
    bio: String = ""
    avatar: Blob?
    apply {
        emit created {
            name: params.name
            bio: params.bio
            avatar: params.avatar
            status: "active"
        }
    }
}

action update {
    name: String?
    bio: String?
    avatar: Blob?
    apply {
        emit updated {
            name: params.name
            bio: params.bio
            avatar: params.avatar
        }
    }
}

action suspend {
    apply {
        emit status_changed {
            status: "suspended"
        }
    }
}
```

- [ ] **Step 2: Write the users test**

Add a test block at the bottom of `modules/users/module.grove`:

```grove
test user_lifecycle {
    run create {
        request {
            name: "create"
            params: {
                name: "Alison Roman"
                bio: "Food columnist and cookbook author"
            }
            meta: {
                id: "test-1"
                by: "tester"
                timestamp: 1700000000000
                action_id: "cmd-test-1"
            }
        }
        expect ok
        assert record.name == "Alison Roman"
        assert record.bio == "Food columnist and cookbook author"
        assert record.status == "active"
    }

    run suspend {
        request {
            name: "suspend"
            params: {}
            meta: {
                id: "test-2"
                by: "admin"
                timestamp: 1700000001000
                action_id: "cmd-test-2"
            }
        }
        expect ok
        assert record.status == "suspended"
    }
}
```

- [ ] **Step 3: Run the test**

Run: `manzano test`
Expected: users tests pass

- [ ] **Step 4: Commit**

```bash
git add modules/users/module.grove
git commit -m "feat: add users module with profile, update, suspend actions"
```

---

### Task 2: Recipes Module

**Files:**
- Modify: `modules/recipes/module.grove` (rewrite existing scaffold)

- [ ] **Step 1: Rewrite the recipes module**

Replace the entire contents of `modules/recipes/module.grove` with the full recipe module:

```grove
module recipes

type Ingredient {
    name: String
    quantity: String
    unit: String
    group: String?
}

type Step {
    instruction: String
    photo: Blob?
    order: Int
}

record {
    title: String
    description: String
    author_id: Id
    yield: String
    prep_time: Int
    cook_time: Int
    difficulty: String = "easy"
    hero_image: Blob?
    ingredients: List<Ingredient>
    steps: List<Step>
    tags: List<String>
    notes: String
    status: String = "draft"
    rating_avg: Decimal = 0
    rating_count: Int = 0
}

event created {
    title: String
    description: String
    author_id: Id
    yield: String
    prep_time: Int
    cook_time: Int
    difficulty: String
    hero_image: Blob?
    ingredients: List<Ingredient>
    steps: List<Step>
    tags: List<String>
    notes: String
    status: String
}

event updated {
    title: String?
    description: String?
    yield: String?
    prep_time: Int?
    cook_time: Int?
    difficulty: String?
    hero_image: Blob?
    ingredients: List<Ingredient>?
    steps: List<Step>?
    tags: List<String>?
    notes: String?
}

event status_changed {
    status: String
}

event rating_updated {
    rating_avg: Decimal
    rating_count: Int
}

@create
action create {
    title: String
    description: String = ""
    author_id: Id
    yield: String = ""
    prep_time: Int = 0
    cook_time: Int = 0
    difficulty: String = "easy"
    hero_image: Blob?
    ingredients: List<Ingredient> = []
    steps: List<Step> = []
    tags: List<String> = []
    notes: String = ""
    apply {
        emit created {
            title: params.title
            description: params.description
            author_id: params.author_id
            yield: params.yield
            prep_time: params.prep_time
            cook_time: params.cook_time
            difficulty: params.difficulty
            hero_image: params.hero_image
            ingredients: params.ingredients
            steps: params.steps
            tags: params.tags
            notes: params.notes
            status: "draft"
        }
    }
}

action update {
    title: String?
    description: String?
    yield: String?
    prep_time: Int?
    cook_time: Int?
    difficulty: String?
    hero_image: Blob?
    ingredients: List<Ingredient>?
    steps: List<Step>?
    tags: List<String>?
    notes: String?
    apply {
        emit updated {
            title: params.title
            description: params.description
            yield: params.yield
            prep_time: params.prep_time
            cook_time: params.cook_time
            difficulty: params.difficulty
            hero_image: params.hero_image
            ingredients: params.ingredients
            steps: params.steps
            tags: params.tags
            notes: params.notes
        }
    }
}

action publish {
    apply {
        emit status_changed {
            status: "published"
        }
    }
}

action unpublish {
    apply {
        emit status_changed {
            status: "draft"
        }
    }
}

action update_rating {
    rating_avg: Decimal
    rating_count: Int
    apply {
        emit rating_updated {
            rating_avg: params.rating_avg
            rating_count: params.rating_count
        }
    }
}
```

- [ ] **Step 2: Write the recipes test**

Add a test block at the bottom of `modules/recipes/module.grove`:

```grove
test recipe_lifecycle {
    run create {
        request {
            name: "create"
            params: {
                title: "Pasta alla Norma"
                description: "A Sicilian classic with eggplant and ricotta salata"
                author_id: "user-1"
                yield: "4 servings"
                prep_time: 15
                cook_time: 30
                difficulty: "easy"
                ingredients: [
                    { name: "eggplant", quantity: "1", unit: "lb", group: "main" },
                    { name: "rigatoni", quantity: "1", unit: "lb", group: "main" }
                ]
                steps: [
                    { instruction: "Cut eggplant into cubes", order: 1 },
                    { instruction: "Fry until golden", order: 2 }
                ]
                tags: ["Italian", "Pasta", "Vegetarian"]
                notes: "Use firm eggplant for best results"
            }
            meta: {
                id: "test-1"
                by: "tester"
                timestamp: 1700000000000
                action_id: "cmd-test-1"
            }
        }
        expect ok
        assert record.title == "Pasta alla Norma"
        assert record.status == "draft"
        assert record.difficulty == "easy"
        assert record.prep_time == 15
        assert record.cook_time == 30
    }

    run publish {
        request {
            name: "publish"
            params: {}
            meta: {
                id: "test-2"
                by: "tester"
                timestamp: 1700000001000
                action_id: "cmd-test-2"
            }
        }
        expect ok
        assert record.status == "published"
    }

    run update_rating {
        request {
            name: "update_rating"
            params: {
                rating_avg: 4.5
                rating_count: 12
            }
            meta: {
                id: "test-3"
                by: "system"
                timestamp: 1700000002000
                action_id: "cmd-test-3"
            }
        }
        expect ok
        assert record.rating_avg == 4.5
        assert record.rating_count == 12
    }
}
```

- [ ] **Step 3: Run the test**

Run: `manzano test`
Expected: recipes tests pass

- [ ] **Step 4: Commit**

```bash
git add modules/recipes/module.grove
git commit -m "feat: rewrite recipes module with full schema, ingredients, steps, ratings"
```

---

### Task 3: Reviews Module

**Files:**
- Create: `modules/reviews/module.grove`

- [ ] **Step 1: Write the reviews module**

Create `modules/reviews/module.grove`:

```grove
module reviews

record {
    recipe_id: Id
    user_id: Id
    rating: Int
    body: String
    photos: List<Blob>
    status: String = "visible"
}

event created {
    recipe_id: Id
    user_id: Id
    rating: Int
    body: String
    photos: List<Blob>
    status: String
}

event updated {
    rating: Int?
    body: String?
    photos: List<Blob>?
}

event status_changed {
    status: String
}

@create
action create {
    recipe_id: Id
    user_id: Id
    rating: Int
    body: String = ""
    photos: List<Blob> = []
    apply {
        emit created {
            recipe_id: params.recipe_id
            user_id: params.user_id
            rating: params.rating
            body: params.body
            photos: params.photos
            status: "visible"
        }
    }
}

action update {
    rating: Int?
    body: String?
    photos: List<Blob>?
    apply {
        emit updated {
            rating: params.rating
            body: params.body
            photos: params.photos
        }
    }
}

action hide {
    apply {
        emit status_changed {
            status: "hidden"
        }
    }
}
```

- [ ] **Step 2: Write the reviews test**

Add a test block at the bottom of `modules/reviews/module.grove`:

```grove
test review_lifecycle {
    run create {
        request {
            name: "create"
            params: {
                recipe_id: "recipe-1"
                user_id: "user-1"
                rating: 5
                body: "Absolutely delicious. Made this three times already."
            }
            meta: {
                id: "test-1"
                by: "tester"
                timestamp: 1700000000000
                action_id: "cmd-test-1"
            }
        }
        expect ok
        assert record.recipe_id == "recipe-1"
        assert record.user_id == "user-1"
        assert record.rating == 5
        assert record.body == "Absolutely delicious. Made this three times already."
        assert record.status == "visible"
    }

    run update {
        request {
            name: "update"
            params: {
                rating: 4
                body: "Great recipe, but needed more salt than suggested."
            }
            meta: {
                id: "test-2"
                by: "tester"
                timestamp: 1700000001000
                action_id: "cmd-test-2"
            }
        }
        expect ok
        assert record.rating == 4
    }

    run hide {
        request {
            name: "hide"
            params: {}
            meta: {
                id: "test-3"
                by: "admin"
                timestamp: 1700000002000
                action_id: "cmd-test-3"
            }
        }
        expect ok
        assert record.status == "hidden"
    }
}
```

- [ ] **Step 3: Run the test**

Run: `manzano test`
Expected: reviews tests pass

- [ ] **Step 4: Commit**

```bash
git add modules/reviews/module.grove
git commit -m "feat: add reviews module with ratings, photos, and moderation"
```

---

### Task 4: Collections Module

**Files:**
- Create: `modules/collections/module.grove`

- [ ] **Step 1: Write the collections module**

Create `modules/collections/module.grove`:

```grove
module collections

record {
    user_id: Id
    name: String
    description: String
    recipe_ids: List<Id>
}

event created {
    user_id: Id
    name: String
    description: String
    recipe_ids: List<Id>
}

event updated {
    name: String?
    description: String?
}

event recipe_added {
    recipe_id: Id
}

event recipe_removed {
    recipe_id: Id
}

@create
action create {
    user_id: Id
    name: String
    description: String = ""
    apply {
        emit created {
            user_id: params.user_id
            name: params.name
            description: params.description
            recipe_ids: []
        }
    }
}

action update {
    name: String?
    description: String?
    apply {
        emit updated {
            name: params.name
            description: params.description
        }
    }
}

action add_recipe {
    recipe_id: Id
    apply {
        emit recipe_added {
            recipe_id: params.recipe_id
        }
    }
}

action remove_recipe {
    recipe_id: Id
    apply {
        emit recipe_removed {
            recipe_id: params.recipe_id
        }
    }
}
```

- [ ] **Step 2: Write the collections test**

Add a test block at the bottom of `modules/collections/module.grove`:

```grove
test collection_lifecycle {
    run create {
        request {
            name: "create"
            params: {
                user_id: "user-1"
                name: "Weeknight Dinners"
                description: "Quick meals for busy evenings"
            }
            meta: {
                id: "test-1"
                by: "tester"
                timestamp: 1700000000000
                action_id: "cmd-test-1"
            }
        }
        expect ok
        assert record.name == "Weeknight Dinners"
        assert record.user_id == "user-1"
        assert record.description == "Quick meals for busy evenings"
    }

    run add_recipe {
        request {
            name: "add_recipe"
            params: {
                recipe_id: "recipe-1"
            }
            meta: {
                id: "test-2"
                by: "tester"
                timestamp: 1700000001000
                action_id: "cmd-test-2"
            }
        }
        expect ok
    }

    run add_recipe {
        request {
            name: "add_recipe"
            params: {
                recipe_id: "recipe-2"
            }
            meta: {
                id: "test-3"
                by: "tester"
                timestamp: 1700000002000
                action_id: "cmd-test-3"
            }
        }
        expect ok
    }

    run remove_recipe {
        request {
            name: "remove_recipe"
            params: {
                recipe_id: "recipe-1"
            }
            meta: {
                id: "test-4"
                by: "tester"
                timestamp: 1700000003000
                action_id: "cmd-test-4"
            }
        }
        expect ok
    }
}
```

- [ ] **Step 3: Run the test**

Run: `manzano test`
Expected: collections tests pass

- [ ] **Step 4: Commit**

```bash
git add modules/collections/module.grove
git commit -m "feat: add collections module for recipe box with add/remove"
```

---

### Task 5: Meal Plans Module

**Files:**
- Create: `modules/meal_plans/module.grove`

- [ ] **Step 1: Write the meal plans module**

Create `modules/meal_plans/module.grove`:

```grove
module meal_plans

type MealEntry {
    day: String
    meal: String
    recipe_id: Id
}

record {
    user_id: Id
    week_start: Date
    entries: List<MealEntry>
}

event created {
    user_id: Id
    week_start: Date
    entries: List<MealEntry>
}

event entry_set {
    day: String
    meal: String
    recipe_id: Id
}

event entry_removed {
    day: String
    meal: String
}

@create
action create {
    user_id: Id
    week_start: Date
    apply {
        emit created {
            user_id: params.user_id
            week_start: params.week_start
            entries: []
        }
    }
}

action set_entry {
    day: String
    meal: String
    recipe_id: Id
    apply {
        emit entry_set {
            day: params.day
            meal: params.meal
            recipe_id: params.recipe_id
        }
    }
}

action remove_entry {
    day: String
    meal: String
    apply {
        emit entry_removed {
            day: params.day
            meal: params.meal
        }
    }
}
```

- [ ] **Step 2: Write the meal plans test**

Add a test block at the bottom of `modules/meal_plans/module.grove`:

```grove
test meal_plan_lifecycle {
    run create {
        request {
            name: "create"
            params: {
                user_id: "user-1"
                week_start: "2026-04-06"
            }
            meta: {
                id: "test-1"
                by: "tester"
                timestamp: 1700000000000
                action_id: "cmd-test-1"
            }
        }
        expect ok
        assert record.user_id == "user-1"
    }

    run set_entry {
        request {
            name: "set_entry"
            params: {
                day: "monday"
                meal: "dinner"
                recipe_id: "recipe-1"
            }
            meta: {
                id: "test-2"
                by: "tester"
                timestamp: 1700000001000
                action_id: "cmd-test-2"
            }
        }
        expect ok
    }

    run set_entry {
        request {
            name: "set_entry"
            params: {
                day: "wednesday"
                meal: "lunch"
                recipe_id: "recipe-2"
            }
            meta: {
                id: "test-3"
                by: "tester"
                timestamp: 1700000002000
                action_id: "cmd-test-3"
            }
        }
        expect ok
    }

    run remove_entry {
        request {
            name: "remove_entry"
            params: {
                day: "monday"
                meal: "dinner"
            }
            meta: {
                id: "test-4"
                by: "tester"
                timestamp: 1700000003000
                action_id: "cmd-test-4"
            }
        }
        expect ok
    }
}
```

- [ ] **Step 3: Run the test**

Run: `manzano test`
Expected: meal_plans tests pass

- [ ] **Step 4: Commit**

```bash
git add modules/meal_plans/module.grove
git commit -m "feat: add meal_plans module with weekly planning and entry management"
```

---

### Task 6: Verify Full Project

- [ ] **Step 1: Run all tests**

Run: `manzano test`
Expected: All 5 modules pass their tests (users, recipes, reviews, collections, meal_plans)

- [ ] **Step 2: Start dev server and smoke test**

Run: `manzano dev`

Verify the dev server starts on :3000. Using the Dev UI or curl, test the API:

```bash
# Create a user
curl -X POST http://localhost:3000/api/users:create \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Chef", "bio": "Loves cooking"}'

# Create a recipe
curl -X POST http://localhost:3000/api/recipes:create \
  -H "Content-Type: application/json" \
  -d '{"title": "Simple Salad", "author_id": "<user-id-from-above>", "prep_time": 10, "cook_time": 0, "difficulty": "easy"}'

# List recipes
curl http://localhost:3000/api/recipes/records

# Publish the recipe
curl -X POST http://localhost:3000/api/recipes:publish \
  -H "Content-Type: application/json" \
  -d '{"id": "<recipe-id-from-above>"}'

# Create a review
curl -X POST http://localhost:3000/api/reviews:create \
  -H "Content-Type: application/json" \
  -d '{"recipe_id": "<recipe-id>", "user_id": "<user-id>", "rating": 5, "body": "Refreshing!"}'

# Create a collection
curl -X POST http://localhost:3000/api/collections:create \
  -H "Content-Type: application/json" \
  -d '{"user_id": "<user-id>", "name": "Favorites"}'

# Add recipe to collection
curl -X POST http://localhost:3000/api/collections:add_recipe \
  -H "Content-Type: application/json" \
  -d '{"id": "<collection-id>", "recipe_id": "<recipe-id>"}'
```

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "feat: complete NYT recipe site — 5 Grove modules with full test coverage"
```
