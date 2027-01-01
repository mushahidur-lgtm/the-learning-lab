# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
React, TypeScript and Vite, with Supabase for sign-in and Postgres. Chosen by the owner. GitHub Pages hosts the site. Creating any paid resource needs the owner's approval first.

## Users
One person: the owner, studying for professional AI certifications on a computer, tablet and phone. There is one account, with no public sign-up, roles or sharing.

## Product Purpose
The Learning Lab is a private, expandable library of courses. It keeps study guides, lessons, practice, revision and progress together. It succeeds when the owner can open it, resume the right lesson at once, and add a new category or course without touching application code.

## Positioning
Every course is an independent, portable package that can bring its own interactive `index.html`, while the library around it stays the same.

## Operating Context
- Study sessions move between reading a lesson, practising and following links to outside sources such as Udemy.
- CCAO-F (21 skills, 60 questions, a daily five, 4 sorting drills, 2 mock exam lengths with 60 questions of their own) is the one interactive course. The others are standard.

## Capabilities and Constraints
- Global navigation: Dashboard, Course Library, Learning Paths, Revision, Tutor, Settings, Help.
- Study plan: sessions in a calendar file the owner imports. No calendar account access.
- Category, subcategory and course hierarchy is stored in the database. Each level can be added, renamed, edited, sorted, moved and deleted.
- Two course types: standard (Markdown lessons in the shared shell) and interactive (own HTML, CSS and JavaScript, rendered in isolation, unable to load or send anything over the web).
- Library: ten certification courses with 193 lessons, all with text, and one package of Udemy courses. 172 of the lessons were added on 30 December 2026, to the nine courses other than CCAO-F.
  - Certifications / Claude Cert: CCAO-F, CCDV-F, CCAR-F, CCDV-P, CCAR-P
  - Certifications / Microsoft Cert: AI-901, AI-103, AI-200, AI-300, AB-100
  - Certifications / Udemy Courses: Udemy Picks, 23 courses and practice exam sets for the certifications above
- Study tools: objectives for the day, a revision queue, topics that need more work, and past study sessions. They use only what the owner did or said. No streaks, scores or targets.
- Importing a course again shows what changes first, keeps progress, and keeps the version before it.
- Backup is a file the owner downloads and can restore. It never overwrites what is already there. A password on it is optional. It isn't automatic, and leaves out earlier versions of courses.
- Offline, an open page goes on saving. Opening the site needs a connection.
- Sign-in: password, recovery by email, and optional codes from an authenticator app.
- No demonstration courses.
- Udemy: store the course link, title, instructor, thumbnail and personal completion. It can be linked to a course, a module or a lesson. Never scrape protected content or bypass access controls. Open on Udemy when embedding isn't authorised.
- Existing CCAO-F questions, scoring and saved progress must be preserved.

## Brand Commitments
- Name: The Learning Lab.
- Binding visual direction from the owner, 29 December 2026: Premium Learning Platform. Minimalist, professional, calm and focused, with an identity of its own. It replaces the earlier Swiss style.
- Binding palette: #FAFAF7, #FFFFFF, #252A2B, #66716E, #245C48, #DCE9DF, #F0F1ED, #E4E7E2, #D9B96E. Gold only for finished courses. No gradients.
- Inter for the interface, JetBrains Mono for code.

## Evidence on Hand
- CCAO-F content: `courses/certifications/claude-cert/ccao-f/`.
- Outlines for the other nine courses come from public official exam pages, each with its source link and the date it was checked. All ten certifications have one.
- There are no testimonials, usage figures or course thumbnails. Do not invent any.

## Product Principles
1. Resuming study comes before reporting on it.
2. Structure is the owner's to change, without code.
3. A course package works on its own.
4. Show a number only when it helps decide what to do next.
5. Never present unverified exam facts as official.

## Accessibility & Inclusion
WCAG AA contrast, full keyboard use, visible focus and respect for reduced motion. Tested at 1440, 1280, 1024, 768, 390 and 360 px.
