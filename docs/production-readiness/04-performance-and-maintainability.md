# Performance and maintainability

31 December 2026, the built site in Chromium on the owner's computer, with a local test database. The live site has compression and a network in between, so only compare these numbers with each other.

## Measured

Taken before the notes and bookmarks screens were removed. The two note rows are kept as a record.

| | Your kind of library | 2,000 notes and 3,000 sessions |
|---|---|---|
| Dashboard ready | 0.9 s | 1.1 s |
| The same, processor slowed 4 times | 1.3 s | 1.9 s |
| One key typed in a note, usual | 9 ms | 13 ms |
| One key, slowed 4 times, usual and worst | 33 and 62 ms | 38 and 120 ms |
| My Notes opens | 0.4 s | 1.2 s |
| The same, slowed 4 times | 1.4 s | 4.9 s |
| Memory | 11 MB | 20 MB |

On a slow phone line (1.6 Mbit/s, no compression) with a slowed processor, the first paint took 2.6 s and the dashboard 4.4 s.

| Download | Size | Compressed |
|---|---|---|
| Main file | 529 kB | 156 kB |
| Lesson page, loaded when needed | 191 kB | 57 kB |
| Styles | 42 kB | 12 kB |

## Decision: change nothing

Typing stays quick with a library far larger than yours. Vite warns about the main file because it is over 500 kB before compression. It holds React, the router and Supabase's library, which every page needs, so splitting it would add requests and save nothing.

## The database

The three indexes reported as unused belong to foreign keys of new tables. Without them, deleting a course gets slower as records grow. Keep them.

## Maintainability

- Tests now have their types checked too. That found one mistake in 24 files.
- Files that decide what is kept or lost are pure and tested by themselves: `sync.ts`, `backup.ts`, `lock.ts`, `model.ts`.
- `store.ts` is about 430 lines and does reading, saving, files and sign-in. It still reads from top to bottom, so it stays whole.
- Several lines are long and dense. Reformatting everything would hide real changes in the history, so it wasn't done.
