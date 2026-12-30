# Responsive guidelines

| Width | Global sidebar | Course outline | Lesson |
|---|---|---|---|
| 1440 | Open, 272 px | Open, 272 px | 680 px column plus margin notes |
| 1024 | Open; folded to a narrow rail in lessons | Open | 680 px column, notes below |
| 768 | Drawer from Menu | Drawer from Contents | Full width up to 680 px |
| 375 | Drawer from Menu | Sheet from Contents | 16 px margins, fixed bar: Previous, Contents, Skip, Done |

- From 901 to 1200 px the sidebar is open except in lessons, until the reader chooses.
- The library row becomes stacked on phones: code and status, title, description, weight rule. Nothing scrolls sideways.
- On phones the large weight rule becomes a vertical list, with each bar's length showing its weight.
- Drawers trap focus, close on Escape and Back, and return focus to the button that opened them.
- Touch targets are at least 44 px. Sticky bars reserve scroll space so they never cover focus.

## Open sidebar
The weight chart turns into a vertical list below 760 px of content, and library rows stack below 640 px. Both use container queries, since opening the sidebar on a tablet takes 272 px from the page.
