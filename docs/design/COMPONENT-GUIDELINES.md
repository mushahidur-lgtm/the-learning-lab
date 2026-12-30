# Component guidelines

Shared pieces are in `src/ui.tsx` (Icon, Tick, PageHead, WeightRule, WeightChart, Drawer) and `src/forms.tsx`.

- **Sidebar:** 240 px, icon and label. Below it, the category tree from the database. The current item has a sage fill, green bold text and `aria-current`. Folded, it is a 64 px rail of icons with names for screen readers and on hover.
- **Tree:** real buttons with `aria-expanded`. Expanding never navigates. Open branches are remembered.
- **PageHead:** title, one line under it, and what can be done here. Every page uses it except lessons and guides.
- **Panel:** white, thin edge, 10 px radius. Holds a list or one main action. Never inside another panel.
- **Reordering:** Move up and Move down buttons, and a category list for moving elsewhere. No dragging.
- **Course row:** code, title, description, weight rule, status. The whole row is one link.
- **Weight rule:** always has a text equivalent, for example "Output evaluation, 20%, 2 of 4 lessons done".
- **Tick:** empty ring, green ring for current, filled with a check for done. Decorative; the words beside it say the same.
- **Medal:** gold, for a finished course only.
- **Buttons:** green for the main action, one per region. Others are white with a control edge. At least 44 px high, 8 px radius.
- **Fields:** visible label above, full edge, green when focused.
- **Lesson quotes:** a plain quote is the rule to remember, on sage. `[!TIP]`, `[!WARNING]`, `[!EXAMPLE]` and `[!IMPORTANT]` add an icon and a label.
- **Quiz:** a right answer shows a tick and "Correct", a wrong one a cross and "Your answer", then the explanation.
- **Errors:** message beside the field. A failed save is explained next to its button. Input is never cleared.
- **Delete:** moves and removals happen at once with Undo. Permanently deleting names the item and what goes with it.
- **Focus:** 2 px green outline, 2 px offset, on every control.
- **Empty states:** one sentence and one action. No illustration.
