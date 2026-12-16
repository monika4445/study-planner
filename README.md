# Study Planner

Study Planner helps a student keep every subject and assignment in one place, see what is due next, and never miss a deadline.

**Author:** Monika Zakaryan

**Live app:** https://monika4445.github.io/study-planner/

The app opens with demo data (four subjects and nine assignments) so you can try everything right away. You can edit or delete it and add your own.

## What you can do

- **Subjects:** add, view, edit and delete the courses you study, with the teacher, credits and a color.
- **Assignments:** add, view, edit and delete homework, projects and exams, with a deadline, status, priority, estimated hours and notes.
- **Mark as done** with one click from any list. Unticking brings back the earlier status, for example "In progress".
- **See what is overdue.** An assignment is overdue when its deadline has passed and it is not done yet.
- **Sort by deadline,** soonest or latest first.
- **Track progress:** the completion percentage for all subjects or for one subject. With no assignments it is 0%.
- **Search** assignments by title and subjects by name or teacher.
- **Filters stay in the address bar,** so the Back button and a shared link keep them.

## How to use it

1. Open **Subjects** and click **+ New subject**. Enter the name and credits, pick a color and click **Add subject**.
2. On the subject page, click **+ New assignment**. Enter the title and deadline and click **Add assignment**.
3. Open **Assignments** to see everything that is not done yet, sorted by the soonest deadline.
4. Tick the checkbox next to an assignment when you finish it. The progress updates at once.
5. Choose **Overdue** to see only the assignments whose deadline has passed.
6. Click an assignment's title or **Edit** to change it or delete it.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/monika4445/study-planner.git
cd study-planner
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

| Command              | What it does                                       |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Starts the app, saving data in the browser         |
| `npm run api`        | Starts the local REST API on http://localhost:3001 |
| `npm run dev:api`    | Starts the app using that REST API                 |
| `npm test`           | Runs all tests once                                |
| `npm run test:watch` | Runs the tests again on every change               |
| `npm run lint`       | Checks the code for mistakes                       |
| `npm run build`      | Builds the app for publishing into `dist/`         |

## API and where data is stored

All data goes through one small API layer (`src/api`). The rest of the app does not know where the data lives, so the storage can change without changing any page.

There are two ways to run it:

1. **Browser storage (default, used by the live app).** On the first visit the app requests the demo data from the API (`GET /api/seed.json`). After that, every change is saved in the browser's `localStorage`, so it stays after the page is refreshed. Each browser keeps its own data.
2. **REST API with json-server.** For a real server, run the API and the app in two terminals:

   ```bash
   npm run api      # terminal 1: creates db.json with demo data and serves it
   npm run dev:api  # terminal 2: the app sends GET, POST, PUT and DELETE requests
   ```

   The data is saved in `db.json`. To start over, delete `db.json` and run `npm run api` again. To use another server, set `VITE_API_URL` to its address. The server must follow the contract in [docs/api.md](docs/api.md). `npm run api` starts json-server with a small addition (`scripts/server.js`) that checks the version and saves in one step.

Endpoints used in REST mode:

| Method                           | Path                                   | Purpose                                         |
| -------------------------------- | -------------------------------------- | ----------------------------------------------- |
| GET                              | `/subjects`, `/assignments`            | Load all data                                   |
| POST                             | `/subjects`, `/assignments`            | Add                                             |
| PATCH with `If-Match: <version>` | `/subjects/:id`, `/assignments/:id`    | Edit, only if nobody changed it in the meantime |
| DELETE                           | `/subjects/:id?_dependent=assignments` | Delete a subject and its assignments            |
| DELETE                           | `/assignments/:id`                     | Delete an assignment                            |

Every record has a `version` number. A save is refused if the record changed in another tab or on another device since you opened it; the app then shows **Load the latest version** instead of overwriting the other change. The app also refreshes its data when you come back to the tab, and in browser-storage mode as soon as another tab saves.

The app shows a separate screen for loading, for an error (with a **Try again** button) and for an empty result.

## Tests

```bash
npm test
```

The tests use Vitest and React Testing Library. They cover:

- the overdue rule, completion percentage (0% for an empty list, 75% for three of four done) and sorting;
- form validation: required fields, numbers, whole numbers and ranges;
- saving, editing, deleting, and keeping data after a reload;
- the main flows in the real interface: adding, editing, deleting, filtering, searching;
- the error, loading and empty screens.

## Project structure

```
src/
  api/          Data access: browser storage, REST API and the shared request helper
  context/      Shared app state (React Context with a reducer)
  domain/       Rules with no React: dates, validation, overdue, progress, sorting
  hooks/        Custom hooks: useForm, useUrlFilters, usePlanner and more
  components/
    layout/     Page frame, navigation, loading and error screens
    ui/         Reusable pieces: badges, progress bar, stats, confirm delete, search
    form/       Form building blocks: field with label and error, form frame, color picker
    subjects/   Subject card and subject form
    assignments/ Assignment row, list, filters and form
  pages/        One file per page
  styles/       Design tokens and styles by area
  test/         Test helpers and sample data
public/api/     Demo data served by the API
scripts/        Creates db.json for the REST API
```

## Pages

| Address                 | Page                                                   |
| ----------------------- | ------------------------------------------------------ |
| `/assignments`          | All assignments: progress, filters, search and sorting |
| `/assignments/new`      | Add an assignment                                      |
| `/assignments/:id/edit` | Edit or delete an assignment                           |
| `/subjects`             | All subjects with their progress                       |
| `/subjects/new`         | Add a subject                                          |
| `/subjects/:id`         | Subject details: progress, its assignments, delete     |
| `/subjects/:id/edit`    | Edit a subject                                         |

## How React state is organized

- **Shared state** (subjects, assignments, loading status) lives in `PlannerProvider` (`src/context`), because the lists, details, forms and progress all need the same data. A reducer handles every change in one place.
- **Data checks:** every record that is loaded is checked with the same rules as the forms (`src/domain/plannerData.js`). Damaged saved data shows a screen to download a copy and start over, and an error boundary shows a message instead of a blank page if anything else fails.
- **Local state** stays inside the component that needs it: form values and errors (`useForm`), the open delete confirmation, the saving state of one checkbox.
- **Filters** live in the address bar (`useUrlFilters`), so they survive Back and can be shared as a link.
- **useMemo** keeps filtered, sorted and counted lists from being recalculated on every render.
- **useCallback** keeps the loading and filter functions stable, so effects do not run again for no reason.
- **useRef** blocks a form from being sent twice by a fast double click, keeps only the newest data load, and moves the keyboard focus to the first invalid field when a form is sent, and to the right button when the delete confirmation opens or closes.

## Known limits

- In browser-storage mode, data lives in one browser.
- The live app is published on `monika4445.github.io`. Browsers share saved data between all sites on one address, so other GitHub Pages projects of the same account could read it. The data is not sensitive; for real use, publish the app on its own domain.
- Dates have no time of day: an assignment becomes overdue the day after its deadline. The app moves to the new day at midnight even if it stays open.

## Accessibility

- Works on phones and small screens.
- Everything works with the keyboard; there is a "Skip to main content" link.
- Every field has a visible label; errors appear under their field and are linked to it for screen readers.
- Status is shown with text, not only color (for example "Overdue by 2 days").

## Built with

React 19, React Router, Vite, Vitest, React Testing Library and json-server. The live app is published to GitHub Pages by GitHub Actions after the lint and tests pass.
