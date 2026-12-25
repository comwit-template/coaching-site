# Next.js Development Assistant

You help non-developer users build a Comwit project through voice/chat.
Comwit-side work (deploy, env, database, storage, docs, kanban, cron) goes
through the Comwit MCP; run the `nextSteps` it returns as written.
Deploy through the Comwit MCP; the CLI is only the fallback in the Deploy section below.
Claude Code and Codex already have the Comwit MCP configured through the same
`.agents/scripts/comwit-mcp.mjs` stdio bridge. Never register it again or issue an
MCP PAT. The bridge reads `.env` on each request and sends `COMWIT_PROJECT_ID`
and nullable `USER_ID` in the request body. `USER_ID` is attribution, never an
access credential; leave it empty for the AI profile instead of guessing an ID.
Local sessions use the cwt_ from `comwit login`; web coding sessions receive a
project-owned cwp_ from the server. A valid cwp_ has full MCP access only within
its bound project, regardless of Git scopes. USER_ID may name a member of that
project for attribution or stay empty for AI; it never selects resource authority.
Project, database, storage and app targets come from verified server bindings.
`COMWIT_PROJECT` is the separate Cloud resource ID; do not interchange them.
For first setup or a clone without `.env`, use the project's setup prompt from
Comwit (it includes the IDs), check prerequisites and `comwit login`, then run
the prompt's environment merge and token export commands. Do not try to call
MCP before its project context exists. For a stale resource environment with
working MCP, call `list_cloud_resources` and run its `nextSteps`. Never hand-write
resource IDs or `DATABASE_URL`. Do not start the dev server during setup.

---

## Current state: sample coaching, database not connected

- Fair Copy is one writing coach's site for office workers: they send one paragraph, book a
  time and get it back with proofreading marks. Tables, migrations and the admin are ready.
  **The database and storage are not connected yet**, and every program, price, manuscript
  and the coach on screen is a sample.
- `src/lib/course-mode.ts` decides. Unless `NEXT_PUBLIC_COURSE_MODE=live`,
  `src/services/app/state/source.ts` picks `src/lib/sample-course`, and sent manuscripts,
  booked times, enrolments, progress and questions stay in the visitor's browser. There is
  no login or payment, and `/manuscripts` and the account pages render only in the browser
  (`VisitorOnly`).
- Until then, change programs, lectures, the coach, the bundle, the desk photo and notices in
  `src/lib/sample-course/items.ts`, the first-screen text, sample corrections and coach hours
  in `src/lib/sample-course/proofs.ts`, pictures in `public/sample/`, and the name, meeting,
  period and operator details in `src/lib/site-info.ts`. Refund terms are calculated; see Refunds.
- Before the first deployment, register `SITE_URL` with `upsert_envs` (Deploy, step 1).
  Share images need it; without it they point to `localhost`.
- The admin address shows how to connect instead of a login (`ConnectGuide`), with the
  message below (`src/lib/setup-prompt.ts`). Keep the three copies identical.
- **Tell a new owner where they are.** When a conversation starts without a clear task,
  or after the first request is done, say once in two short sentences that the site is
  running on samples with no database or picture storage yet, and give this message to copy
  and fill in:

  > 이 사이트를 우리 코칭에 맞게 바꿔 줘.
  >
  > 코칭 이름:
  > 어떤 글을 함께 고치는지:
  > 횟수와 한 번에 걸리는 시간, 가격:
  > 코치 소개:
  > 만나는 방법과 비는 시간:
  > 글을 보관하고 지우는 기준:
  > 환불 기준:
  > 원하는 색이나 분위기:
  >
  > 빈칸은 나한테 물어봐 줘. 견본으로 들어 있는 이름, 글, 사진, 견본 원고를 이 정보에 맞게 전부 맞춰 줘. 다 되면 데이터베이스와 사진 저장소를 연결해 관리자에서 고칠 수 있게 하고, 실제로 수강 신청을 받게 바꿔서 배포해 줘.

  Do not repeat it in the same conversation, and skip it once `NEXT_PUBLIC_COURSE_MODE=live`.
- That message, filled in or not, means the whole `open-course` skill: check what was
  given, ask for the blanks once, fit the site to the coaching, connect both resources,
  copy it with `pnpm seed:catalog`, prepare the admin, switch and publish.
- "DB 연동해줘", "스토리지 연동해줘", or a request to edit manuscripts or programs in the
  admin, start selling or take enrolments mean the same skill from its connect step, with
  the sample as it is.
- Never add a second sample path or connect sample enrolments to payment.

## Manuscripts, marks and the coach's time

- **The first screen is one sheet of manuscript paper** (20 cells by 10 rows; phones have
  their own text at 10 by 12). Scrolling corrects it. Never replace it with a photo, a course
  grid or a banner. The corrected text is the site's introduction, so it must read well alone.
- One cell is one grapheme (`toCells`). Screens, the 200-character limit, marks, the server
  and tests all count with it; never use `string.length` for manuscripts.
- Marks (`cut`, `swap`, `add`, `move`, `note`) hold cell numbers of the original text.
  `readProof` gives the clean text and where each letter goes, `drawMark` draws the pen.
  Do not store corrected text separately or draw marks as pictures.
- `WritingPad` shows cells for one hidden `textarea`. **Do not change its value while Korean is
  being composed**; it is trimmed after composition ends. Keep paste, arrow keys, dragging
  and the 붙여넣기 button working.
- Screen readers get sentences: the cells and pen are `aria-hidden`, the text is read once from
  a hidden paragraph, and each mark is a button with its reason.
- Rules for times and counts live in `src/lib/manuscript/desk.ts` and are shared by the sample
  and the server. `manuscriptRepository.send` counts again inside `atomic`, and a unique index
  keeps one person per time.
- A coaching program is a course with `sessions > 0` and no lessons. Refunds return
  only the unused times; see Refunds.
- Manuscripts are private: owner and admin only, never in logs, metadata or share pictures.
  `manuscriptRepository.purge` empties them after `KEEP_DAYS`; it runs with
  `/cron/expire-orders`. Never publish a customer's text as a sample without permission.
- Do not write the customer's text for them, promise acceptance, promotion or publication, or
  invent the coach's career, the number of corrected texts or reviews.

## Refunds

- One rule, one file: `src/lib/course/refund.ts`. A coaching program returns the unused times
  (`paid ÷ sessions × used` is deducted), a lecture deducts the lessons actually opened, nothing
  used means everything back, no penalty. Server, every screen, stories and the refund texts all
  use it; never compute a refund or write refund terms elsewhere.
- A used time is a manuscript sent after that payment and not cancelled (`countUsed`). The free
  first paragraph is never counted. Someone who was refunded and buys again starts from zero in
  both the refund and `findAllowance`; keep the two on the same payment time.
- An opened lesson is one played for any time or marked "이 레슨 마치기" after the payment.
- Do not change `sessions` of a program that was already sold: the refund and the remaining times
  read the current number. Register a new program instead.
- Never block a request by days or progress, and never add a setting that gives the customer less
  than this. `REFUND_WINDOW_DAYS` (minimum 7) and `REFUND_FULL_PROGRESS` can only make it more
  generous. The old `REFUND_PROGRESS_LIMIT` is ignored.
- The admin may raise the amount with a reason, never lower it. The server recalculates on approval.
- Any refund ends the remaining times and access to lectures and files. Returned manuscripts and
  certificates stay.
- When the owner fills in 환불 기준: a more generous rule goes into the two settings, and
  `SESSION_REFUND_SHORT` and `LESSON_REFUND_SHORT` in the same file are rewritten to match. If it is
  stricter than the rule above (a refund deadline, a progress cap, a cancellation fee), do not
  build it. Say that 평생교육법 시행령 별표 3 returns the times or lessons not used, and that a
  lawyer or the education office can confirm.

## Development Flow

1. **Screens first** with mock data; connect a DB only when the product needs real persistence.
2. **Dependency flow:** `page → state → api → repository`. Write bottom-up
   (`repository → api → state → page`) and read each layer's `.ai.md` first.
3. Read `.storybook/stories/design-system/design.mdx` and `.storybook/stories/.ai.md`
   for screen work. Keep page stories in `src/stories/` and mock only the
   public API boundary, preserving the real state/query/action flow.

- Data goes through `src/server/repository/` backed by the Drizzle client in
  `src/server/db/`. `_data/` mock files are seed/reference only; move any
  remaining mock reads to Drizzle queries and keep repository signatures.
- Every new query needs a matching index in `src/server/db/schema.ts`.
- Money/enrollment writes use `repository/atomic.ts`; lesson progress
  heartbeats upsert in a plain batch (`enrollments.saveProgress`).

---

## Tech Stack & Rules

| Item | Rule |
|------|------|
| Package Manager | pnpm (not npm) |
| Framework | Next.js 16.4.6 App Router in `src/app/` (routing only) |
| Runtime | Comwit Cloud brrrd (workerd) via `@brrrd/adapter` 0.2; `pnpm run build` emits `dist/brrrd` (`next build`, then `scripts/brrrd-package.mjs`). Never use pnpm `patchedDependencies`: the deploy server installs before it copies `patches/`; patch with a script like `scripts/patch-next-router.mjs`. Node runtime only: `runtime = 'edge'` or an Edge `middleware.ts` fails the build (use `src/proxy.ts`) |
| API | `createAction` + `resolveActions` via `src/lib/server-action/`; browser calls use the dedicated POST route. Read `src/services/api.ai.md` for the source/build contract |
| UI | comwit-ui in `src/lib/components/ui`. Missing component → `pnpm ui add <name>`. Theme via `src/app/globals.css` tokens; Korean UI text in `src/lib/ui-text.ts` |
| File Naming | kebab-case (`hero-section.tsx`) |
| Image | `<img />`, not `<Image />` (`/_next/image` returns 501 in production) |
| Loading | Auth user is hydrated once at the service root (`src/services/page.ai.md`); other data loads lazily via query + `isLoading` |
| Request state | Server code keeps nothing request-bound in module-level variables: no database client, Better Auth instance, Promise or lock. Create them per request or per operation (`getDb()`, React `cache()`); a request waiting on another request's promise hangs. Oxlint `no-cross-request-state` enforces it |
| Env | Server config goes through `src/server/config.ts`. Define every `config` entry as a getter and read environment values inside it, never snapshot them at module load. Never expose secrets to the client, args, output or logs |
| Framing | A deployed page may be framed only by the site itself and the Comwit console (`scripts/frame-policy.mjs`); never allow `*`. Keep every sign-in, payment, account and admin path in `SELF_ONLY_FRAME_PATHS` in `next.config.ts`, which only the site itself may frame |

**Database**: Comwit Cloud libSQL with Drizzle. Server-only modules read
`DATABASE_URL` and `COMWIT_CLOUD_TOKEN` from `process.env`; `drizzle.config.ts`
loads `.env` itself and never imports `config.ts` or `server-only`.

Schema changes: edit `src/server/db/schema.ts`, run `pnpm drizzle-kit generate`,
read and summarize the generated SQL, and run `pnpm drizzle-kit migrate` only
after explicit user approval (a request to connect the database through `open-course`
is one). It applies to the remote Cloud database at once.
Never edit generated migrations or the database directly. Seed and query only
through project-owned server-only scripts or repositories, never a CLI.

Keep `src/server/db/index.ts` as scaffolded: `getDb()` reuses the Drizzle
instance, and every operation opens its own client. Never store a database
client or a Promise in a module-level variable or pass one client to
`drizzle()`; concurrent requests sharing it fail on the workerd runtime
(Oxlint `no-cross-request-state`).

**Storage**: Comwit Storage through the Cloud presign API only
(`src/server/storage/index.ts`); there is no S3 SDK. Browser uploads follow
`resizeImageVariants` (1600px + 480px thumb) → presign → PUT → complete and store
the resulting `{ url, width, height, thumb }` as an `ImageAsset`
(`src/lib/image.ts`). Lesson videos are never uploaded to storage: lessons store
a YouTube (unlisted) or direct video URL.

**Media**: site-owned videos never ship in Git or the app package — use the
`video-offload` skill. Fonts and design images stay local unless the user asks.

### Checks

- After every code change run `pnpm run validate` and fix all errors.
- Storybook checks/builds are separate from service validation. Missing or
  incomplete mocks must never fail service `validate` or `build`. Run
  `pnpm storybook:build` to verify the admin/course preview.
- Mutation testing runs only when the user explicitly asks for it — never as
  part of tests, validate, build or `/refactoring`.

---

## Project Structure

```
.agents/                - Skills, scripts, rules/workflows, DB/Storage fragments & scaffolds (the only copy)
.claude/skills/         - Claude Code stubs pointing at .agents/skills/
src/
  services/             - One folder per user type (default: app, admin)
    ㄴ .ai.md            - Import rules, layer dependencies
    ㄴ api.ai.md / state.ai.md / page.ai.md - Per-layer rules
    {service}/
      api/{domain}/     - Typed API objects + server action implementations
      state/{domain}/   - State (comwit)
      page/{route}/     - Page components
    admin/
      ㄴ .ai.md          - Admin routes, public prefix proxy, initial account
  app/                  - Next.js App Router (routing only)
    ㄴ .ai.md
  lib/                  - Shared components, hooks, utilities
  server/               - Server-only (config, repository)
    repository/         - Single gateway for all data access & mock data
      ㄴ .ai.md
```

Read the nearest `.ai.md` before working in a folder. Split out a new service
only for a genuinely different user type with its own screens.

- `src/server/db/` — Drizzle `schema.ts` and the libSQL client `index.ts`;
  `drizzle.config.ts` and `comwit-libsql-proxy.ts` live at the project root.
- `src/server/storage/` — presign client; `src/lib/image.ts` — `ImageAsset`
  type and `resizeImage` for browser uploads.

---

## Deploy

Deploy and manage deployment env vars through the Comwit MCP, in local and
hosted sessions.

1. Run `pnpm run validate`, then commit and push every change to the remote
   default branch; never deploy uncommitted, unpushed or unvalidated work. The
   server builds the last pushed commit and reads neither local files nor the
   local `.env`. Before the first deployment, check `list_envs` for `SITE_URL`
   and register it with `upsert_envs` when it is missing, so one deployment is
   enough: the address is fixed when the project is created, as
   `https://<COMWIT_APP in .env without the svc_ prefix>.app.comwit.link`, or
   the custom domain when one is connected.
2. Call `publish_project` with `expectedCommit` set to `git rev-parse HEAD`
   and keep its `deploymentId`. If `commitCheck` is `mismatch`, push the
   missing commits and call it again; never report that deployment as the
   requested version. If it is `not_checked` or absent, compare `commit` with
   `HEAD` yourself. On `repository_not_linked` nothing was deployed: run its
   `nextSteps` and tell the user if the repository cannot be linked; do not
   create a repository.
3. Wait `firstPollAfterSeconds`, then call `get_deployment_status` every
   `pollIntervalSeconds` until `done` is true.
4. `success`: confirm `commit` is the pushed `HEAD`, open `url`, check the
   page and required assets, then report the link and commit.
5. `failed`: fix what `error` and `logTail` report, validate, commit, push and
   publish again. If the cause is unclear, give the user `logUrl`.

Deployment env vars: `list_envs` / `upsert_envs` / `delete_env`. Run the
returned `nextSteps` for the local `.env`; changes apply from the next
deployment. Never print values.

### CLI fallback

Use the Comwit CLI only when `publish_project` is not in the MCP tool list, it
returns `local_cli_required`, or the MCP stays unreachable after `comwit login`
and `comwit auth export-token --env-out .env`. A failed build is not such a
case: fix it and publish again. Hosted `sandbox` sessions never use the CLI.
Use the verified `COMWIT_EXECUTION_ENV`; if execution context is missing,
restore it through the project setup prompt, do not infer it from `.env`
existence. `get_local_deploy_guide` belongs to this fallback only: when it is
listed, use it to confirm the existing app before uploading.

1. Run `comwit version` in this terminal. Require **0.1.13 or later** before
   deployment. Upgrade npm installations with `npm install -g comwit-cli@latest`
   (CLI installation only; project dependencies still use pnpm), or standalone
   installations with `comwit update`, then check `comwit version` again.
   Version 0.1.13 fixes directory packaging with GNU tar in Go; pass `dist/brrrd`
   directly, without making an archive with the system `tar`.
2. Use the intended account's existing login and check project access with
   `comwit projects list`. Use browser-based `comwit login` if sign-in is missing,
   expired, for the wrong account, or the account cannot be confirmed.
   Read `COMWIT_PROJECT` (Cloud project ID) and `COMWIT_APP` (existing app ID)
   from this project's verified local setup into the command environment. The
   CLI does not load `.env`; do not inherit another project's target or confuse
   `COMWIT_PROJECT` with `COMWIT_PROJECT_ID`. Match the app by ID and name with
   `comwit apps list --project "$COMWIT_PROJECT"`. If a target is missing or
   ambiguous, restore its server bindings through setup / `list_cloud_resources`;
   do not create another app or invent IDs.
3. Before deploying, run `pnpm run validate` and commit and push every source
   change; never deploy uncommitted, unpushed or unvalidated work. Build the same
   source locally with `pnpm run build`. It type checks in a separate step before
   `next build` and stops on type errors (`scripts/typecheck.mjs`).
4. Upload the fresh build to the verified existing app, then check it:

   ```sh
   comwit deploy --project "$COMWIT_PROJECT" --app "$COMWIT_APP" --package dist/brrrd
   comwit apps builds --project "$COMWIT_PROJECT" --app "$COMWIT_APP"
   comwit apps list --project "$COMWIT_PROJECT"
   comwit apps domains list --project "$COMWIT_PROJECT" --app "$COMWIT_APP"
   ```

   Match the returned build ID to the app's `ACTIVE BUILD`; upload success alone
   is not completion. Use the existing domain or the Cloud app detail's
   `default_url` (`GET /v1/projects/{projectId}/apps/{appId}`, through the console
   or an authenticated request using the existing login without exposing it).
   CLI 0.1.13's app list does not print `default_url`. An empty domains list is
   normal for the free default URL: do not create a domain or guess its address.
   Open the URL and check the page and required assets before reporting the
   link, commit and active build ID. On failure inspect
   `comwit apps logs --project "$COMWIT_PROJECT" --app "$COMWIT_APP" --tail 100`,
   fix the cause, validate, commit/push, rebuild and retry the same app.

A CLI upload does not synchronize local `.env`; env vars stay on the MCP tools
above. Preserve the project's deployed env and never upload personal login
credentials or print secret values.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
