/** A course's study guide. */
import { useState } from "react";
import { type Course } from "../model.ts";
import { useTitle } from "../App.tsx";
import { LoadState, Prose, Toc, useText } from "./CourseText.tsx";
import { EditText } from "./EditText.tsx";

export function Guide({ course }: { course: Course }) {
  useTitle(`${course.code} study guide`);
  const t = useText(course, "README.md"),
    [editing, edit] = useState(false);
  return (
    <div className="reader">
      <div className="page read">
        <article>
          <h1 className="ltitle">{course.code} study guide</h1>
          {editing ? (
            <EditText
              course={course}
              path="README.md"
              text={t.text}
              onDone={() => {
                edit(false);
                t.retry();
              }}
            />
          ) : t.missing ? (
            <p className="prose">
              There is no study guide yet.{" "}
              <button className="btn two" onClick={() => edit(true)}>
                Write one
              </button>
            </p>
          ) : t.text === undefined ? (
            <LoadState {...t} />
          ) : (
            <>
              <Prose text={t.text} course={course} />
              <p className="drill">
                <button className="btn two" onClick={() => edit(true)}>
                  Edit text
                </button>
              </p>
            </>
          )}
        </article>
        <Toc text={t.text} />
      </div>
    </div>
  );
}
