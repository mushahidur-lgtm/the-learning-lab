# Responsive guidelines

| Width | Global sidebar | Course outline | Lesson |
|---|---|---|---|
| Above 1500 | Open, 240 px | Open, 272 px | 700 px column, section list beside it |
| 1101 to 1500 | Open; icon rail in lessons | Open, 272 px | 700 px column; section list where there is room |
| 901 to 1100 | Open; icon rail in lessons | Open, 212 px | 685 px column at 1024, narrower towards 901 |
| 641 to 900 | Drawer from Menu | Drawer from Contents | Full width up to 700 px, fixed bar |
| Up to 640 | Drawer from Menu | Sheet from Contents | 16 px margins, fixed bar: Previous, Contents, Skip, Done |

- Opening or folding the sidebar by hand is remembered and beats the table.
- Rows and charts use container queries, because the sidebar changes how much room the page has. Below 720 px of content, library rows stack and the weight chart becomes a vertical list.
- The phone has no tab bar for the whole app: it would sit on top of the lesson bar and Practice's own tabs.
- Drawers trap focus, close on Escape and Back, and return focus to the button that opened them.
- Touch targets are at least 44 px, except links inside a sentence. Sticky bars reserve scroll space so they never cover focus.
- Only code and wide tables scroll sideways, inside their own box.
