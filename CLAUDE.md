# recipes

A [Grove](https://grove.one/docs) project managed with [Manzano](https://manzano.dev/docs).

## Commands

```bash
manzano dev              # start local dev server on :3000
manzano test             # run Grove tests
manzano deploy           # deploy to Manzano Cloud
manzano deploy --local   # deploy to local filesystem
```

## Project structure

```
recipes/
├── grove.toml              # project config (project_id = "recipes")
└── modules/
    └── recipes/
        └── module.grove    # Grove module — defines records, actions, events
```

## Key concepts

- **Modules** live under `modules/<name>/` and begin with `module <name>`.
- Each module declares one **record** block (the entity schema), plus **events** and **actions**.
- **Actions** are invoked via `POST /api/{module}:{action}` with a JSON body.
- **Events** are emitted by actions and applied to update the record state.
- The `grove.toml` file ties modules together into a project.

## API

When the dev server is running:

- `POST /api/recipes:create` — create a record (e.g. `{"title": "My item"}`)
- `GET /api/recipes/records` — list all records
- Dev UI at http://localhost:3000

## Docs

- Grove language: https://docs.manzano.studio
- Grove LLM cheat sheet: https://docs.manzano.studio/llm-reference/cheat-sheet
