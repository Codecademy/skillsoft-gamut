/*
  Comment markers. A migration leaves `/* <mark> <message> *\/` before code a
  person must check. The leftovers report finds them by their mark, and a
  later run skips a spot that already has one.
*/
export const markComment = (mark: string, message: string) =>
  `/* ${mark} ${message.replace(/\*\//g, '* /')} */ `;

/* The marker comment with `mark` right before `at`, if there is one. */
export const markBefore = (text: string, at: number, mark: string) => {
  const before = text.slice(0, at).trimEnd();
  if (!before.endsWith('*/')) return null;
  const open = before.lastIndexOf('/*');
  if (open === -1 || !before.slice(open).includes(mark)) return null;
  return { start: open, text: before.slice(open) };
};

/* Already marked by an earlier run: a `mark` comment right before `at`. */
export const markedBefore = (text: string, at: number, mark: string) =>
  markBefore(text, at, mark) !== null;
