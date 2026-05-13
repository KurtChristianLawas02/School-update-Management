# Generating Frontend Types from the OpenAPI Spec

## Overview

The OpenAPI spec at `v2/docs/openapi.yaml` is the single source of truth for all DTOs, enums, and request/response shapes.
This document shows how to auto-generate TypeScript types from it so the typed client in `src/lib/api/` stays in sync.

---

## Recommended tool: `openapi-typescript`

**`openapi-typescript`** converts an OpenAPI 3.x spec directly to TypeScript `type` declarations —
no runtime code, no classes, just pure types.

### 1. Install (root devDependency, one-off)

```bash
npm install -D openapi-typescript
```

### 2. Add a generate script to root `package.json`

```json
{
  "scripts": {
    "gen:types": "openapi-typescript v2/docs/openapi.yaml -o src/lib/api/generated.ts"
  }
}
```

### 3. Run it

```bash
npm run gen:types
```

This produces `src/lib/api/generated.ts` with types like:

```ts
export interface components {
  schemas: {
    EventDto: {
      id: string;
      title: string;
      date: string;        // format: date
      category: "event" | "deadline" | "activity";
      // ...
    };
    // ...all other schemas
  };
}

// Path-derived operation types
export interface paths {
  "/api/events": {
    get: {
      parameters: { query?: { page?: number; limit?: number; /* … */ } };
      responses: {
        200: { content: { "application/json": components["schemas"]["EventListResponse"] } };
      };
    };
    post: { /* … */ };
  };
  // ...every route
}
```

### 4. Consume generated types

After generating, you can import the schema types directly:

```ts
import type { components } from "@/lib/api/generated";

type EventDto     = components["schemas"]["EventDto"];
type CreateEvent  = components["schemas"]["CreateEventRequest"];
type OrgStatus    = components["schemas"]["OrgStatus"];
```

Or use `openapi-typescript`'s helper:

```ts
import type { components } from "@/lib/api/generated";

// Shorthand
type Schema<T extends keyof components["schemas"]> = components["schemas"][T];

const event: Schema<"EventDto"> = { … };
```

---

## Alternative: `orval` (generates a full React Query / Axios client)

If you want both the types **and** a full React Query data-fetching layer:

```bash
npm install -D orval
```

Create `orval.config.ts` in the project root:

```ts
import { defineConfig } from "orval";

export default defineConfig({
  capstonev2: {
    input: "./v2/docs/openapi.yaml",
    output: {
      mode: "tags-split",          // one file per tag (auth, events, posts…)
      target: "./src/lib/api/orval",
      schemas: "./src/lib/api/orval/model",
      client: "react-query",
      override: {
        mutator: {
          path: "./src/lib/api/client.ts",   // reuse our token-aware fetch
          name: "request",
        },
      },
    },
  },
});
```

```bash
npx orval
```

This generates hooks like `useEventsListPublic()`, `useEventsCreate()`, etc., all fully typed against the spec.

---

## Alternative: `swagger-typescript-api`

```bash
npx swagger-typescript-api \
  -p v2/docs/openapi.yaml \
  -o src/lib/api/swagger \
  -n Api.ts \
  --axios
```

---

## Keeping types in sync

Add a pre-commit or CI check:

```bash
# In CI
npm run gen:types
git diff --exit-code src/lib/api/generated.ts
```

This fails the build if generated types are stale, forcing a re-run of `gen:types` before merging.

---

## Current manually-written types

`src/lib/api/types.ts` contains hand-written types that **mirror** the spec exactly.
Once you adopt `openapi-typescript`, you can replace the manual types with imports from `generated.ts`:

```diff
- import type { EventDto } from "@/lib/api/types";
+ import type { components } from "@/lib/api/generated";
+
+ type EventDto = components["schemas"]["EventDto"];
```

The typed client in `src/lib/api/client.ts` uses only the TypeScript `import type` syntax, so swapping the source file is a one-line change per import.
