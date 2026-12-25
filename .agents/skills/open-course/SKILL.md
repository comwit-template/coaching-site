---
name: open-course
description: Turn the sample writing-coach site into the owner's own. Fits the name, colors, copy, first-screen manuscript, sample corrections, coaching programs with their session counts, short lectures, coach, open hours, keeping period and refund terms to the owner's coaching, connects database and storage, copies all of it into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their coaching details, asks to fit the site to their coaching, connect a database or storage, correct or return manuscripts in the admin, change open hours, start selling, take real enrolments or logins, or asks why the admin is empty or a manuscript was not received.
---

# Open the coaching site

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-course`, and
the manuscripts they send and their enrolments stay in their own browser. This skill makes that sample
the owner's site, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with business details, or "우리 코칭에 맞게 바꿔 줘": fit the platform
  first (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Fitted to the business | `src/lib/site-info.ts` and `src/lib/sample-course/{items,proofs}.ts` hold the owner's details, programs and manuscripts |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:catalog` succeeds with 0 new courses (safe to rerun) |
| Live | `list_envs` has `NEXT_PUBLIC_COURSE_MODE=live` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/site-info.ts`. Note what is filled in, what is blank and what is still a
   placeholder. If the platform is already live, change it in the admin instead of the
   sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, the phone, email and address, legal details for the footer (대표, 사업자등록번호,
   통신판매업 번호, and whether the school is registered as 원격학원 or 평생교육시설), a
   logo, pictures if they have any, how long manuscripts are kept, and
   the admin login ID and password (step 9). Do not ask again for what was given. If the owner says to decide or
   leaves something open, keep the sample there and list it at the end. Keep working on
   what is already known.
3. **Fit the site to the coaching.** Change every place in the table below, then open the
   home, `/send`, `/manuscripts`, `/samples`, `/courses`, one program and `/coach` at
   1440px and 390px. Scroll the first screen to the end and read the corrected text aloud,
   then send one paragraph to the end. No sample name, text or placeholder may remain where
   the owner gave a real one.
4. **Say what will happen.** A database and a public image storage will be created, the
   platform copied in, and the site switched to the real platform at the end. The setup
   message or a request to connect is the approval for the remaining steps, migration
   included: go on without asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Follow `docs/course-resources.md`: `setup_database`, then
   `setup_storage` with `"public": true`, and run every returned `nextSteps`. Keep
   the existing schema and storage client; do not install a generic scaffold.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the platform.** Run `pnpm seed:catalog`. It uploads the pictures and registers
   the categories, coach, programs and lectures, bundles, desk photo, notices, first-screen
   and sample manuscripts and open hours. It never overwrites a course the owner edited, and leaves banners and
   notices alone once any exist, so fitting the platform (step 3) comes before this step.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_COURSE_MODE=live`, `APP_URL` and `SITE_URL` (the deployed address in
   `upsert_envs`, see Deploy step 1 in `AGENTS.md`; the local one in `.env`, without
   `SITE_URL`), `PLATFORM_NAME`, and
   different long random values for `APP_AUTH_SECRET` and `ADMIN_AUTH_SECRET` if
   missing. Add `REFUND_WINDOW_DAYS` or `REFUND_FULL_PROGRESS` only when the owner wants a more
   generous refund. Keep existing secrets, since changing them signs everyone out. Set the admin
   path with `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too.
9. **Admin account.** The owner chooses the login ID and password. Follow
   `src/services/admin/.ai.md`; never invent or show them.
10. **Check, then publish.** Locally compare the home, one course with its curriculum and
    the admin course list with what you checked in step 3 (or the sample). Run
    `pnpm run validate` and `pnpm test`, commit, push, publish and open the live site.

## What to change for the business

Use only what the owner gave. Never invent careers, student numbers, reviews, awards or
certifications; leave out what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Name, one-line intro, contact, address, contact hours, how you meet, periods, business and school registration numbers | `src/lib/site-info.ts`. The red imprint, footer, app name and tab titles follow it. Leave `registration` empty when the owner need not register, and never write a number they did not give. |
| First screen | `hero` and `hero-phone` in `src/lib/sample-course/proofs.ts`. Write a wordy paragraph of up to 200 (phone 120) characters whose corrected text says what this coaching is. `find` must match the text to the space. |
| Sample corrections | The `sample` items in the same file, two or more, in the kinds of writing the owner works on. Write them new; never use a customer's text without permission. Give every mark a reason a reader can reuse. |
| Returned example in 내 원고 | `returnedItem` in the same file |
| Open hours, days off | `hoursItem` in the same file (0 is Sunday). After connecting, 코치 시간 in the admin |
| Lead time, free first paragraph, keeping period, waiting limit | The constants at the top of `src/lib/manuscript/desk.ts`. If the first paragraph is not free, ask before changing: the send page, `allowanceOf` and its tests depend on it. |
| Programs, lectures, coach, bundle, desk photo, notices | `src/lib/sample-course/items.ts`. A program has `sessions` and `sessionMinutes` and no lessons; a lecture has lessons. Empty `bundles` when nothing is sold as a set. |
| Refund rule | "Refunds" in `AGENTS.md`. Blank means the default: only used times and opened lessons are deducted. If the owner gives a more generous rule, set the two settings in step 8 and rewrite `SESSION_REFUND_SHORT` and `LESSON_REFUND_SHORT` in `src/lib/course/refund.ts`. Do not build a stricter one. |
| Pictures | `public/sample/`, listed in `docs/photos.md`; the ones that belong to nothing else are in `src/lib/site-photos.ts`. Set the size of any that is not 3:2 in `pictureSizes`. Without pictures, keep the sample ones that still fit and give the owner the list of what to replace. |
| Margin notes on the first screen | `memos` in `src/services/app/page/home/manuscript-hero.tsx`, two short lines each |
| How the coach works | `src/services/app/page/coach/index.tsx`, the steps in `src/services/app/page/courses/index.tsx` |
| Page titles | `siteText` in `src/lib/ui-text.ts`. A title is set in cells, so keep it under ten letters |
| Colors | The project theme `:root` at the top of `src/app/globals.css` (`--paper`, `--rule`, `--red`, `--ink`, `--pen`), `theme_color` in `src/app/manifest.ts`. Keep text contrast at 4.5:1 or more. |
| App icon and share image | `docs/brand/icon.html` and `docs/brand/og.html` say how to make them; `pnpm brand:icons <square picture>` |

Tests and stories read the sample, so they follow these changes. If one fails after the
change, the sample broke a rule (a banner or bundle pointing to a missing course, a
missing picture, a course with neither sessions nor lessons, a mark on words that are not in the text); fix the sample, not the test.

## If something fails

| Problem | Do |
| --- | --- |
| `seed:catalog` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded pictures. |
| Pictures point to an old storage | Remove `.agents/state/seed-photos.json` and run it again before any course is registered. |
| The platform is empty after switching | Step 7 did not finish. Take `NEXT_PUBLIC_COURSE_MODE` out, publish, finish step 7, then switch again. |
| A course, banner or notice did not change on a rerun | Intended: existing ones are never overwritten. Edit them in the admin. |

## Tell the user

- What still uses the sample: pictures, texts and details the owner did not give.
- The live site looks like the one just checked. Give the full admin address and say
  where things are: 받은 원고 to correct and return manuscripts; 코치 시간 for open hours and
  days off; 첫 화면과 견본 for the first screen and sample corrections; 과정과 강의 for
  prices, session counts, lessons and the coach; 홈 사진 for the desk photo; 공지 for 소식.
- Meeting links are not sent by the site. The coach sends them, one hour before by the sample
  notice; change the notice if it works differently.
- Register `/cron/expire-orders` so old manuscripts are really deleted on time.
- Lectures without a video address show the picture and the text. Each lesson takes an unlisted
  YouTube address or a video file address; videos are never uploaded to project storage.
- Whatever is still a sample (programs, prices, the coach, manuscripts, operator details) must be
  replaced before selling. Manuscripts and enrolments made on the sample stayed in visitors' browsers
  and are not carried over.
- Refunds: customers see the amount before asking, and 환불 신청 in the admin approves it. The
  owner should read the refund rule on the enrolment page before selling and confirm it fits.
- Paid enrolment opens only after payment is set up. Free courses work at once. When
  asked, continue with "Payment continuation" in `AGENTS.md`.

## Do not

- Do not switch to live before step 7 succeeds: an empty database shows an empty site.
- Do not edit `src/lib/sample-course` to change a live platform. Use the admin.
- Do not delete `src/lib/sample-course` or `public/sample`: stories and tests use them.
