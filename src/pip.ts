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
  /** Sign-in */
  welcome: "Good to see you. Your courses and progress are private to your account.",
  /** Page not found */
  lost: "This address doesn't match a page. Even owls take a wrong turn.",
};
