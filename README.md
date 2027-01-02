# The Learning Lab

A private study library for certification courses. It keeps lessons, practice and progress in one place, on a computer, tablet or phone.

**Site:** https://mushahidur-lgtm.github.io/the-learning-lab/

The site is for one owner. It has no public sign-up, so you need an account in the project's Supabase database to use it.

## What it does

- **Course library:** courses sit in categories and subcategories that you can add, rename, sort and remove in the app.
- **Lessons:** Markdown text that you can read and edit, with a done mark for each one.
- **Course map:** each course shows its lessons as stops on a path: done, next, and due for revision.
- **Practice:** a course can bring its own interactive page. It runs in a sandbox that can't load or send anything over the web, away from the rest of the app and your sign-in. CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100 have questions, a daily set of five, drills and a mock exam with questions of its own.
- **Revision:** finished lessons come back at growing gaps. The same page lists topics that need more work and your past study sessions.
- **Study plan:** choose days and times, see each session, then download one calendar file for Google Calendar, Outlook or Apple Calendar. The site has no access to your calendar.
- **Tutor:** copies instructions that make Claude quiz you on a course until you know it. The site itself has no AI in it.
- **Today:** a short list of what you want to get done, on the dashboard.
- **Learning paths:** put courses in the order you want to study them.
- **Udemy links:** link a Udemy course to a course, a module or a lesson. Lessons open on Udemy.
- **Your data:** download a backup from Settings, with a password if you like, and restore it there. It never overwrites what you have. See [Backup and restore](docs/BACKUP-AND-RESTORE.md).
- **Sign-in:** password recovery by email, and optional two-step sign-in with an authenticator app.

## Courses in this repo

Ten certification courses with 193 lessons, and one package of Udemy courses. CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100 have their own practice page.

| Folder | Courses |
|---|---|
| [Claude Cert](courses/certifications/claude-cert) | CCAO-F, CCDV-F, CCAR-F, CCDV-P, CCAR-P |
| [Microsoft Cert](courses/certifications/microsoft-cert) | AI-901, AI-103, AI-200, AI-300, AB-100 |
| [Udemy Courses](courses/certifications/udemy-courses) | Udemy Picks: 23 courses and practice exam sets for the certs above |

These are study notes, not official exam material. Each course names the source of its outline and the date it was checked. This project isn't affiliated with Anthropic, Microsoft or Udemy.

The site doesn't read this folder. To put the courses in your library, or update them after a change, open **Add course**, choose the `courses` folder and import it. You see what would change before anything does, and can leave courses out. Importing a course again replaces its text and outline, including lesson edits made in the app. Progress stays, and **Edit course** can bring the version before back.

## Run it on your computer

You need Node.js 24, the version the site is built with.

```sh
npm ci
npm run dev
```

> **Note:** the local app uses the live database, so anything you change while signed in is a real change. To use another project, put `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` (its publishable key) in a file called `.env.local`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app on your computer |
| `npm test` | Runs the unit tests, with a real Postgres in memory for the database rules |
| `npm run test:e2e` | Builds the site and tests it in browsers. Needs `npx playwright install` once |
| `npm run lint` | Looks for likely mistakes with ESLint |
| `npm run format` | Lays out the code with Prettier. `npm run format:check` only checks it |
| `npm run course:build -- <course folder>` | Makes a course's practice page from `tools/practice.html` and its `practice.json` |
| `npm run course:check` | Checks `library.json` and every course, as GitHub does before publishing. Name a course folder after `--` to see what could be better in it |
| `npm run typecheck` | Checks the types of the app and the tests |
| `npm run build` | Checks the types and builds the site into `dist` |
| `npm run preview` | Serves the built site |
| `npm run docs` | Takes the pictures for the user guide with made-up data, and writes the course catalogue, the question bank and the PDFs |

## Use your own database

1. Create a [Supabase](https://supabase.com/) project.
2. Run each SQL file in [`supabase/migrations`](supabase/migrations), in order of their names. They create the tables, the access rules and a private storage bucket for course files.
3. Turn off public sign-ups, then add your user in the Supabase dashboard.
4. Under Authentication, URL Configuration, add your site's address to the redirect URLs. Password links need it.
5. Put your project's address and publishable key in [`src/project.ts`](src/project.ts).

Only ever use the publishable key there. It is meant to be public: row level security lets each signed-in user reach only their own rows and files. Never put a secret or service-role key in this repo.

### Updating a database that is already in use

Run only the files you haven't run yet. `20261231200000_course_file_types.sql` limits what the file store takes, and is optional. `20261231043611_recovery_and_study.sql` came with backups, imports with versions, revision and two-step sign-in. It adds to the database and changes nothing that is there. Run it **before** you publish the app that needs it. Until then those features say the database needs its update, and studying goes on as before.

## Publishing

Every push to `main` checks the layout, the code, every course and the types, builds the site and runs the unit and browser tests. Only when all of that passes is it published to GitHub Pages. Pull requests run the same checks and publish nothing. The steps are in [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

## Add a course

The easiest way is Claude Code. Open this folder in it and type `/add-course AZ-900`, with your own exam code. It researches the official outline, writes the lessons, questions and mock exam, checks them, and tells you how to import the folder. **Add course** in the app has the same instructions as a prompt you can copy.

You can also start a course by hand in the app, or make a package yourself: a folder with a `course.json` and its lessons.

```text
my-course/
  course.json
  lessons/
    first-lesson.md
```

```json
{
  "format": 1,
  "id": "my-course",
  "code": "MY-101",
  "title": "My course",
  "description": "What it covers.",
  "type": "standard",
  "modules": [
    {
      "id": "m1",
      "title": "First module",
      "weight": [20, 25],
      "lessons": [
        { "id": "first-lesson", "title": "First lesson", "file": "lessons/first-lesson.md" }
      ]
    }
  ]
}
```

- `weight` is optional: the module's share of the exam, from and to, in percent.
- Every module and lesson needs its own `id`. Keep ids the same when you update a course, because progress is saved against them.
- For a course with its own practice page, set `type` to `interactive` and `entry` to its HTML file. It has to hold everything it needs, because it can't load anything else. Don't write that page by hand: put the questions in `practice.json` and run `npm run course:build`. [CCDV-F](courses/certifications/claude-cert/ccdv-f) is an example that passes every check.
- `mock` is optional: the name and minutes of each mock exam, so a study plan can make time for it.
- `review` is optional: `{ "on": "2026-12-30", "note": "..." }`, when you last checked the text and what you found.
- To choose where courses go, add them to [`courses/library.json`](courses/library.json). Courses listed there under `older` were made before the present rules, so the check only remarks on what they lack.

## Where things are

| Path | What it holds |
|---|---|
| `src/` | The app: React, TypeScript and Vite. `src/store/` keeps and saves the data, `src/course/` holds the course pages |
| `courses/` | Course packages |
| `supabase/migrations/` | Database tables, access rules and storage |
| `tests/` | Unit tests, and browser tests in `tests/e2e/` |
| [`docs/`](docs/README.md) | All documents, starting with the [user guide](docs/user-guide/USER_GUIDE.md) |
| `tools/` | Builds and checks courses, and makes the pictures and PDFs in `docs` |
| `.claude/skills/` | Skills for Claude Code: add a course, and the tutor |
| `docs/design/` | Design system and decisions |
| [`docs/reviews/KNOWN-ISSUES.md`](docs/reviews/KNOWN-ISSUES.md) | What the owner still has to do, and known limits |
| `CHANGELOG.md` | What changed |
| `PRODUCT.md` | What the product is for, and its limits |
