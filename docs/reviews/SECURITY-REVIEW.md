# Security review

30 December 2026. Covers the code on the `engineering-review` branch and a read-only look at the live Supabase project. The new migration had not been run there at the time.

## Who can do what

| | Can | Can't |
|---|---|---|
| A visitor | Load the site's code and the public key | Read or write any table or file, or create an account |
| The signed-in owner | Read and change their own rows and files | Reach another account's |
| Signed in with a password only, while two-step sign-in is on | Enter the code | Read or write anything, in tables or files. The database refuses, not only the app |
| A course's own page | Run its code inside its frame, and send practice results | See the app, the sign-in, notes, other courses or the browser's storage, or load or send anything over the web, with the exceptions under What remains |

## Interactive courses

**Before:** the page ran in a sandbox, but could load any address and send its frame to another site. The app saved whatever it sent.

**Now:**

1. **The frame.** `public/frame.html` is the only page a course runs in. It has `sandbox="allow-scripts"` and a policy of its own: inline code and styles, pictures, sound and fonts held in the page itself, and nothing else. The policy keeps applying after the course's page is written into it.
   It does nothing unless it is in that sandbox, so another website can't use it. This was missing until 31 December 2026: the review had tested what a course page can do, but not who else could load the frame.
2. **Where it can go.** The app's policy has `frame-src 'self'`, so the frame can't be sent to another site.
3. **Messages.** `src/practice.ts` checks each one: it must come from that frame, have a known type, name a lesson the course has, and hold results in the expected form. A save can be up to 500,000 bytes, and the database has its own limit of 1,000,000. Finished times must be real dates. A refused message changes nothing and shows a notice.
4. **Clearing results.** A page can still ask to clear its own course, because its reset button does that. The app now offers Undo, which brings back lessons and results.
5. **Fonts.** Links to web fonts are taken out, and the app's own copy of Inter goes in, so the page looks the same.

A test page tries 20 or so ways out in Chromium and WebKit, against a server that records every request. None arrived. The site was built and served under `/the-learning-lab/`, as on GitHub Pages.

## The app

- **Content security policy** on the published site: own scripts and styles only, connections only to this project's Supabase address, no plugins, no form targets. Pictures may come from any `https` address, because lessons and Udemy courses use them.
- **Password recovery** gives the same answer whether or not the address has an account. If two-step sign-in is on, the code is asked for before the new password.
- **Two-step sign-in** is optional, with an authenticator app. It is enforced by a restrictive policy on every table and on course files.
- **No public registration.** There is no sign-up form, and sign-ups are off in Supabase.

## Database and files

- Row level security is on for all 14 tables: the owner only, for signed-in users only. Anonymous visitors have no rights on any table or function.
- The three new functions run as the signed-in user, so the same rules apply inside them.
- One helper, `private.second_step_done`, runs with higher rights, because it reads the list of authenticator apps. It takes no input, answers yes or no about the caller only, and isn't reachable through the API.
- The file bucket is private. Each user reaches only their own folder.

These rules are tested in `tests/schema.test.ts` with the real migrations, two users and an anonymous visitor.

## What remains

| Risk | Size | Note |
|---|---|---|
| WebRTC and connection hints in a course page | Low | Browsers don't let a content policy block it reliably. The same goes for hints that only look up or connect to an address, such as `preconnect`, which the test server wouldn't notice. A hostile course could use it to send out its own practice results, but nothing else, since it sees nothing else. Import only courses you trust |
| The frame can be sent to another page of this site | Low | It stays in the sandbox and has nothing to send there |
| Lesson pictures from other sites | Low | That site sees that a picture was loaded |
| Losing every authenticator app | Medium | There are no recovery codes. Add two apps. Otherwise the factor has to be deleted in the Supabase dashboard |
| Leaked password protection is off | Low | A Supabase setting. It needs the Pro plan |
| Firefox | Low | Since 31 December 2026 the frame tests also pass in Firefox, on GitHub's computers. It can't start on the owner's |
| A backup without a password can be read by anyone who has it | Low | Tick the password box, or keep it somewhere private |
| Two other sites share this app's address and browser storage | Medium | A fault in one could reach this app's sign-in. An address of its own solves it |
