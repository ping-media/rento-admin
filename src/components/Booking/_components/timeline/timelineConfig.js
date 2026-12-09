export const HIDDEN_EVENT_TITLES = ["Payment Initiated"];

export const isHiddenEvent = (title = "") =>
  HIDDEN_EVENT_TITLES.some((hidden) => title.includes(hidden));
