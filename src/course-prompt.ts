/** What the owner pastes into Claude Code: the add-course skill without its header, then the topic. The skill is the only copy of the rules. */
export const coursePrompt = (
  skill: string,
  topic: string,
  link: string,
) => `${skill.replace(/^---\r?\n[^]*?\n---\s*/, "").trim()}

---

Make the course for: ${topic.trim()}
Official outline: ${link.trim() || "none given, so look for it yourself"}
`;
