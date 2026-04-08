# Recipes

A NYT Cooking-inspired recipe publishing platform built with [Grove](https://docs.manzano.studio) and [Manzano](https://manzano.dev).

Open contributions — anyone can sign up, publish recipes, leave reviews with photos, organize collections, and plan weekly meals.

## Quick Start

```bash
manzano dev
```

- Console UI: http://localhost:3000
- Web app: http://main.localhost:3000

## Project Structure

```
recipes/
├── grove.toml                        # project config
├── modules/
│   ├── users/module.grove            # user profiles and account status
│   ├── recipes/module.grove          # recipe content, ingredients, steps, ratings
│   ├── reviews/module.grove          # star ratings, written reviews, photos
│   ├── collections/module.grove      # named recipe collections (recipe box)
│   └── meal_plans/module.grove       # weekly meal planning calendar
└── apps/main/
    ├── layout.html                   # root layout with nav and theme
    ├── index.html                    # homepage — search bar, tags, recipe grid
    ├── assets/
    │   ├── theme.css                 # NYT editorial design system
    │   └── app.js                    # Unpoly config and helpers
    ├── browse/page.html              # search and filter recipes
    ├── recipes/
    │   ├── new/page.html             # recipe editor with ingredient/step builders
    │   └── [id]/page.html            # recipe detail — NYT-style layout
    ├── users/[id]/page.html          # author profile
    ├── my/
    │   ├── collections/page.html     # recipe box — saved collections
    │   └── meal-plan/page.html       # weekly meal planner
    └── api/
        ├── users/route.grove         # user API routes
        ├── recipes/route.grove       # recipe API routes
        ├── reviews/route.grove       # review API routes
        ├── collections/route.grove   # collection API routes
        └── meal_plans/route.grove    # meal plan API routes
```

## Modules

| Module | Record | Actions |
|--------|--------|---------|
| **users** | name, bio, avatar, status | create, update, suspend |
| **recipes** | title, description, ingredients, steps, tags, hero_image, ratings | create, update, publish, unpublish, update_rating |
| **reviews** | recipe_id, user_id, rating, body, photos | create, update, hide |
| **collections** | user_id, name, description, recipe_ids | create, update, add_recipe, remove_recipe |
| **meal_plans** | user_id, week_start, entries | create, set_entry, remove_entry |

## API

API routes are served at `main.localhost:3000` via directory-based routing.

```bash
# Create a user
curl -X POST http://main.localhost:3000/api/users/create \
  -H "Content-Type: application/json" \
  -d '{"name": "Alison Roman", "bio": "Cookbook author"}'

# Create a recipe
curl -X POST http://main.localhost:3000/api/recipes/create \
  -H "Content-Type: application/json" \
  -d '{"title": "Pasta alla Norma", "author_id": "<user-id>", "difficulty": "easy"}'

# Publish it
curl -X POST http://main.localhost:3000/api/recipes/publish \
  -H "Content-Type: application/json" \
  -d '{"id": "<recipe-id>"}'

# Leave a review
curl -X POST http://main.localhost:3000/api/reviews/create \
  -H "Content-Type: application/json" \
  -d '{"recipe_id": "<recipe-id>", "user_id": "<user-id>", "rating": 5, "body": "Delicious!"}'
```

## Web Pages

| Page | URL | Description |
|------|-----|-------------|
| Homepage | `/` | Search bar, tag pills, recipe card grid |
| Browse | `/browse` | Search and filter with `?q=` and `?tag=` params |
| Recipe Detail | `/recipes/:id` | Hero image, ingredients sidebar, numbered steps, reviews |
| Recipe Editor | `/recipes/new` | Form with ingredient/step builders, draft/publish |
| Author Profile | `/users/:id` | Avatar, bio, published recipes grid |
| Recipe Box | `/my/collections` | Named collections of saved recipes |
| Meal Planner | `/my/meal-plan` | Weekly calendar with day/meal slots |

## Commands

```bash
manzano dev              # start local dev server
manzano test             # run all module tests (20 tests)
manzano deploy           # deploy to Manzano Cloud
```

## Design

- **Typography:** Georgia serif for headings and body, system-ui sans-serif for UI
- **Colors:** Warm neutrals (#faf9f7), NYT red (#c41d1d) accents
- **Layout:** Classic NYT Cooking recipe detail with sticky ingredients sidebar
- **Navigation:** Unpoly-powered partial page updates (no build step required)

## Docs

- Grove language: https://docs.manzano.studio
- Grove LLM cheat sheet: https://docs.manzano.studio/llm-reference/cheat-sheet
