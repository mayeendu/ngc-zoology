/** Makes a visitor's search text safe inside a regular expression. */
export const escapeRegex = (value: string) => value.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
