# Component guidelines

Shared pieces are in `src/ui.tsx` (Icon, Spark, Tick, PageHead, WeightChart, Drawer), `src/Book.tsx` (Book, Cloth), `src/Mascot.tsx` (Mascot, Desk, Perch, Waiting, Sparks) and `src/forms.tsx`.

- **Sidebar:** 240 px, icon and label. Below it, the category tree from the database. Each category has a small spine in its cloth. The current item has a white fill, plum bold text and `aria-current`. Folded, it is a 64 px rail of icons with names for screen readers and on hover.
- **Tree:** real buttons with `aria-expanded`. Expanding never navigates. Open branches are remembered.
- **PageHead:** title, one line under it, and what can be done here. Every page uses it except lessons and guides.
- **Panel:** white, thin edge, 12 px radius. Holds a list or one main action. Never inside another panel.
- **Reordering:** Move up and Move down buttons, and a category list for moving elsewhere. No dragging.
- **Book:** code, full title, bands, and how far you are. The whole book is one link. It sits in a list with the class `shelf`, which makes it stand or lie flat by the room there is.
- **Spine (WeightChart):** the book being read, lying flat, with the parts of the exam under it. Always has a text equivalent, for example "Output evaluation, 20%, 2 of 4 lessons done".
- **Desk:** the top of a page where Pip stands on a board: title, Pip's line, one action.
- **Stamp:** the day a lesson was due back, in Revision only.
- **Tick:** empty ring, plum ring for current, teal with a check for done. Decorative; the words beside it say the same.
- **Spark:** gold, on a finished book and when something is celebrated.
- **Buttons:** plum for the main action, one per region. Others are white with a plum edge and plum words. At least 44 px high, 8 px radius.
- **Fields:** visible label above, full edge, plum when focused.
- **Lesson quotes:** a plain quote is the rule to remember, in lamplight. `[!TIP]`, `[!WARNING]`, `[!EXAMPLE]` and `[!IMPORTANT]` add an icon and a label.
- **Quiz:** a right answer shows a tick and "Correct", a wrong one a cross and "Your answer", then the explanation, then a line from Pip.
- **Errors:** message beside the field. A failed save is explained next to its button. Input is never cleared.
- **Delete:** moves and removals happen at once with Undo. Permanently deleting names the item and what goes with it.
- **Focus:** 2 px plum outline, 2 px offset, on every control.
- **Empty states:** Pip, one sentence and one action.
- **Finished:** a lesson gets Pip in the corner for two seconds, a module Pip with sparks, a course one dialog that Escape, Close or a click outside ends.
