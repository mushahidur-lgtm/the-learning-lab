# Component guidelines

- **Sidebar:** 272 px, black right rule. Global links, then the category tree from the database. The current item is bold and red-text, with a red mark and `aria-current`.
- **Tree:** real buttons with `aria-expanded`. Expanding never navigates. Open branches are remembered. Edit opens the Organise library page, which renames, moves, sorts, adds and removes.
- **Reordering:** Move up and Move down buttons, and a category list for moving elsewhere. No dragging: the lists are short, and buttons work with every input.
- **Course row:** code, title, short description, weight rule, status, last studied. Group headings read category / subcategory; sorted lists put that before the description. The whole row is one link.
- **Weight rule:** always has a text equivalent, for example "Output evaluation, 20%, 2 of 4 lessons done".
- **Primary button:** ink with white text, one per region. Secondary: 1.5 px ink outline. No pill shapes.
- **Fields:** visible label above, grey underline, ink when focused.
- **Errors:** message beside the field. A failed save is explained next to its button. Input is never cleared.
- **Delete:** moves and removals happen at once with Undo. Permanently deleting a category or course names the item and what goes with it, and focuses Keep.
- **Focus:** 3 px red outline, 2 px offset, on every control.
- **Empty states:** one sentence and one action. No illustration.
- **Udemy item:** title, instructor, linked lessons, own completion mark, and "Open on Udemy".
