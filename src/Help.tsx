import type { ReactNode } from "react";
import { Link } from "react-router";
import { PageHead } from "./ui.tsx";
import { useTitle } from "./App.tsx";

const Part = ({ title, to, go, children }: { title: string; to: string; go: string; children: ReactNode }) => (
  <section>
    <header className="group">
      <h2>{title}</h2>
      <Link to={to}>{go}</Link>
    </header>
    <div className="help">{children}</div>
  </section>
);
export function Help() {
  useTitle("Help");
  return (
    <div className="page">
      <PageHead title="Help">The main things you can do here, and where to find them.</PageHead>
      <Part title="Add a course" to="/add" go="Add a course">
        <p>
          Claude Code can write one for you: name the exam, copy the prompt and paste it there, in your Learning Lab
          folder. When the folder is ready, import it. You can also import a folder you already have, or start by hand.
        </p>
        <p>
          An import shows what would change before anything does. Importing a course again keeps your progress and
          replaces its text, also what you edited yourself. The version before stays under <b>Edit course</b>.
        </p>
      </Part>
      <Part title="Study" to="/library" go="Course Library">
        <p>
          Open a course and choose its next lesson. At the end, <b>Mark done</b> takes you on. The dashboard remembers
          where you were.
        </p>
        <p>A course is in progress once you have finished a lesson or answered a practice question in it.</p>
      </Part>
      <Part title="Practise" to="/tutor" go="Tutor">
        <p>
          Some courses have a <b>Practice</b> page with questions, drills and a mock exam. Your results are saved. Short
          of time? <b>Daily five</b> there gives you five questions a day, the ones you missed first. Questions inside a
          lesson show the answer at once and aren't scored.
        </p>
        <p>
          For any course, <b>Tutor</b> gives you instructions to paste into Claude, which then asks you questions.
        </p>
      </Part>
      <Part title="Revise" to="/revision" go="Revision">
        <p>
          A finished lesson comes back when it is time to look at it again. Say <b>Knew it</b> or <b>Need more work</b>,
          and that sets the next date.
        </p>
      </Part>
      <Part title="Plan in a calendar" to="/plan" go="Plan study time">
        <p>
          Choose your days and times, and see each session with its lessons before anything is made. Add your exam date,
          and the plan says whether it all fits.
        </p>
        <p>
          Then download one file for Google Calendar, Outlook or Apple Calendar, or add single sessions to Google
          Calendar. The page explains how to import the file.
        </p>
      </Part>
      <Part title="Back up" to="/settings" go="Settings">
        <p>
          In Settings, under <b>Your data</b>, choose <b>Download a backup</b> now and then. The free database plan
          keeps no backups of its own.
        </p>
        <p>
          <b>Restore a backup</b> only adds what is missing. It never replaces what you have.
        </p>
      </Part>
    </div>
  );
}
