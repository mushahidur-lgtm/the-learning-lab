/** Everything Pip says. Warm, short, and always from real data. At most one owl joke on a screen, and most screens have none. */
export const PIP = {
  /** Dashboard, beside the next lesson */
  next: (lesson: number, done: number, total: number, code: string) =>
    done
      ? `Lesson ${lesson} is next. You're ${done} of ${total} through ${code}.`
      : `Lesson ${lesson} is next, the first of ${total} you'll finish in ${code}.`,
  /** Dashboard, with courses but none in progress */
  idle: "Nothing in progress. Pick a book, and its next lesson will be waiting here.",
  /** Dashboard, before the first course */
  empty: "Your shelf is empty. Add a course, and its next lesson will be waiting here.",
  /** The library, paths, tutor and study plan, when there is nothing in them yet */
  noCourses: "Your shelf is empty. Your first course gets a place of its own here.",
  noPaths: "No paths yet. Name one, then put your courses in the order you want to study them.",
  noTutor: "The tutor needs a course with lessons. Add one, and I'll have your questions ready.",
  noPlan: "There is nothing to plan yet. Add a course, and we can find time for it.",
  /** Revision */
  due: (n: number) =>
    n === 1
      ? "One lesson is due back. Try to recall it before you open it, then say how it went."
      : `${n} lessons are due back. Try to recall each one before you open it, then say how it went.`,
  notDue:
    "Nothing is due back today. A lesson returns three days after you finish it, then at longer gaps each time you know it.",
  /** After a wrong answer, under the explanation */
  wrong: ["Better here than in the exam.", "Now you know what it was testing.", "That's how it sticks."],
  /** A finished lesson, in turn. Each comes after "Lesson 9 done." */
  lesson: ["Nicely done.", "That one's yours now.", "Good work."],
  module: "That's a whole module. Nicely done.",
  /** A finished course, once */
  course: (total: number) => `All ${total} lessons, cover to cover. That book is gold now, and you did that.`,
  /** When a practice set, a drill or a mock exam is over */
  results: {
    all: "Every one right. Nicely done.",
    most: "More right than not, and now you know what to revisit.",
    few: "A tough one. The explanations are the useful part, so take another look at them.",
  },
  /** Sign-in */
  welcome: "Good to see you. Your courses and progress are private to your account.",
  /** Page not found */
  lost: "This address doesn't match a page. Even owls take a wrong turn.",
};
