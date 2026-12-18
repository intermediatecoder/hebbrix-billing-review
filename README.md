# Clinic billing review

A React and TypeScript app for the Hebbrix Technologies take-home assignment. A clinic manager can review AI-prepared bills before approval and check the rules the assistant learned from past corrections.

The app runs entirely in the browser using the [supplied mock API](src/api/mock-api.ts). All clinic and patient data is fictional. No backend, API keys or environment variables are required.

## Run locally

Use Node.js 22.13+ on the 22.x line, or Node.js 24 or newer, with npm. Development used Node.js 26.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173/).

| Screen | What to try |
| --- | --- |
| [Today's Bills](http://localhost:5173/) | Filter by status, inspect risk flags, edit charges and discounts, approve bills or reject them with a reason. Select several pending bills to review and confirm a batch. |
| [AI rules](http://localhost:5173/rules) | Check confidence, correction history and example bill IDs. Confirm a suggestion or remove a rule. |

Search looks across **all bill statuses** by patient name, bill ID or phone number. Clearing search restores the previous filter. Changing the search or filter clears the selection so hidden bills cannot be approved accidentally.

## Data and saving

- **Loading.** [ClinicProvider](src/context/ClinicProvider.tsx) keeps bills and rules above both routes. Each list uses [useList](src/hooks/useList.ts) to handle loading, errors and manual retries independently.
- **Duplicate protection.** [SaveProvider](src/context/SaveProvider.tsx) records IDs in a `Set` held in a React ref before starting a save. This blocks a second click immediately. React state disables the relevant controls, and `finally` releases the IDs after success or failure.
- **Individual saves.** The UI updates from the returned bill after the save succeeds. Editing leaves the bill pending. A failed edit keeps the draft available for correction or retry.
- **Bulk approvals.** The mock API returns one result per bill. [Bulk result helpers](src/features/bills/bulkResults.ts) keep the latest outcome for each bill until dismissal. **Retry failed** sends only retryable failures that are still pending. Editing a failed bill removes it from the retry list so the manager reviews the new amount.
- **Rules.** Failed rule actions remain visible when switching screens. Confirming or removing a rule leaves existing bill notes and warnings unchanged.

The mock API simulates delays and failures with asynchronous functions. Billing actions do not make HTTP requests. **Refreshing resets the mock data, drafts and failure counters.**

## Manual verification

Open each example in a fresh tab. The mock API reads the query parameters when the page loads. These links use Vite's default local port. The same paths work on a deployment.

| Example | Expected result |
| --- | --- |
| [Empty bills](http://localhost:5173/?mock=empty) | The bills screen shows an empty state. Rules are still available. |
| [Slow loading](http://localhost:5173/?mock=slow) | Loading indicators remain visible while requests take 3–5 seconds. |
| [Load errors](http://localhost:5173/?mock=load-error) | Each screen fails its first load. Retry each independently. |
| [Slow load errors](http://localhost:5173/rules?mock=slow,load-error) | The rules screen shows loading, then an error, then recovers on retry. |
| [Save counter](http://localhost:5173/?mock=review) | The bottom-right counter tracks save attempts, planned failures and duplicate requests. |

### Reproduce a partial approval failure

1. Open [slow requests with the counter](http://localhost:5173/?mock=slow,review). Select `B-1003`, `B-1004` and `B-1017`.
2. Choose **Approve selected** and confirm. One bill succeeds and two fail.
3. Choose **Retry failed** three times, waiting for each result. The retry batches contain two bills, then one, then one.
4. Check that all three bills are approved. The counter should report **7 saves sent, 4 failed on purpose, 0 sent twice**.

For an individual failure, open [AI rules in review mode](http://localhost:5173/rules?mock=review) and confirm `R-04`. The first attempt fails. Retry once to confirm it.

## Code guide

| Location | Responsibility |
| --- | --- |
| [src/app](src/app) and [src/components](src/components) | React Router routes, providers, navigation and shared UI |
| [src/context](src/context) and [src/hooks](src/hooks) | Shared data, save protection and list loading |
| [src/features/bills](src/features/bills) | Bill review, React Hook Form editor, validation, search and bulk approvals |
| [src/features/rules](src/features/rules) | Rule cards, evidence, confirmation and removal |
| [src/theme](src/theme) | Material UI theme and shared styles. Feature styles live alongside each feature. |
| [src/i18n](src/i18n) and [src/utils](src/utils) | Translation resources and locale-aware date and currency formatting |

## Checks and deployment

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check source code with ESLint |
| `npm run typecheck` | Run TypeScript checks without generating files |
| `npm run build` | Type-check and build the production app into `dist/` |
| `npm run preview` | Serve an existing production build locally |

For Vercel, import the repository as a Vite project with the repository root as the project directory. Use `npm run build` and the `dist` output directory. The [Vercel rewrite](vercel.json) serves the app for direct visits to `/rules`. After deployment, open and refresh both `/` and `/rules`.

## Localization and future improvements

The interface uses react-i18next with [English translations](src/i18n/locales/en.json) as the fallback. Gujarati translations are not included. To add them, create `gu.json` with matching keys and register it in [the i18n configuration](src/i18n/index.ts). AI summaries, rule descriptions and bill item text come from the API and would need localized content separately.

With more time, I would validate Gujarati wording with clinic staff, check the workflows on physical phones and screen readers, and add automated regression coverage for duplicate saves and partial retries. The submitted project includes manual verification steps only.

## AI assistance

I used OpenAI Codex for implementation, code refactoring, debugging and documentation. During code review, I identified an issue in the AI-generated bulk approval logic where starting a new batch could overwrite unresolved failures from a previous batch. I corrected this by merging approval results using bill IDs and verified that previous failures remained available for retry without resubmitting successful bills.
