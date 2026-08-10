// AutoPilot terminal design language.
//
// Presentation-only constants that define the visual system for the TUI
// surface: the spacing rhythm, the message gutter, and the divider style.
// These are the terminal-side "design tokens"; they will be unified with the
// web OC-2 tokens once the shared token bridge lands (P3).

// Spacing scale — a single rhythm used across header, messages, prompt, and panels.
export const SPACE_1 = 1
export const SPACE_2 = 2
export const SPACE_3 = 3

// Message gutter — left indent for assistant, reasoning, and tool content.
export const MESSAGE_GUTTER = SPACE_3

// Minimal horizontal rule used to separate the header from the conversation
// and the conversation from the prompt (minimal chrome: borders only where
// they add structure).
export const HorizontalDivider = {
  topLeft: "",
  bottomLeft: "",
  vertical: " ",
  topRight: "",
  bottomRight: "",
  horizontal: "─",
  bottomT: "",
  topT: "",
  cross: "",
  leftT: "",
  rightT: "",
}

// Rounded card with no visible outline: only the corner glyphs remain (painted
// in the app background color so they read as a rounded-corner cut, not a
// border), while the edge lines are blank spaces that let the card fill show.
export const RoundedCardBorder = {
  topLeft: "╭",
  topRight: "╮",
  bottomLeft: "╰",
  bottomRight: "╯",
  horizontal: " ",
  vertical: " ",
  bottomT: "",
  topT: "",
  cross: "",
  leftT: "",
  rightT: "",
}
