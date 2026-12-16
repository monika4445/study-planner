# REST API contract

Any server used with `VITE_API_URL` must behave like this. The included json-server (`npm run api`) does.

## Records

Subject:

```json
{ "id": "calculus", "name": "Calculus II", "teacher": "M. Petrosyan", "credits": 5, "color": "#0f766e", "version": 1 }
```

Assignment:

```json
{
  "id": "integrals-set",
  "subjectId": "calculus",
  "title": "Problem set 7",
  "deadline": "2026-12-14",
  "status": "todo",
  "priority": "high",
  "estimatedHours": 4,
  "notes": "",
  "statusBeforeDone": null,
  "version": 1
}
```

- `status` is `todo`, `in-progress` or `done`. `priority` is `low`, `medium` or `high`.
- `deadline` is a date in the form `YYYY-MM-DD`.
- `version` is a whole number that grows by 1 on every change. Records without it count as version 0.
- The app checks every record it loads. A response that does not match is shown as an error, never as a broken page.

## Endpoints

| Method | Path                                   | Body                                                      | Answer                                                                                   |
| ------ | -------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| GET    | `/subjects`, `/assignments`            |                                                           | A list of records                                                                        |
| GET    | `/assignments?subjectId=:id`           |                                                           | The assignments of one subject                                                           |
| GET    | `/subjects/:id`, `/assignments/:id`    |                                                           | One record, or 404                                                                       |
| POST   | `/subjects`, `/assignments`            | The new record, with `id` and `version: 1`                | The saved record                                                                         |
| PATCH  | `/subjects/:id`, `/assignments/:id`    | The changed fields, with the header `If-Match: <version>` | The whole saved record with `version` + 1, `412` if the version is old, `404` if deleted |
| DELETE | `/subjects/:id?_dependent=assignments` |                                                           | Deletes the subject and all its assignments                                              |
| DELETE | `/assignments/:id`                     |                                                           | Deletes one assignment                                                                   |

## Rules

- **Deleting a subject must delete its assignments.** If a server ignores `_dependent`, the app deletes any assignments still left, one by one.
- **Deleting something already deleted is not an error.** A 404 on DELETE counts as done.
- **Edits must not overwrite newer changes.** The app sends the version the user started from in `If-Match`. The server compares it with the stored version and saves in the same step, so two saves at the same moment cannot both win. On `412` (or `409`) the app shows "Load the latest version" and does not save. A PATCH without `If-Match` gets `428`.
