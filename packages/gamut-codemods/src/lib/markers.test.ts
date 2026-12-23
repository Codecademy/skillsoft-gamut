import { describe, expect, it } from 'vitest';

import { markBefore, markComment, markedBefore } from './markers';

describe(markComment, () => {
  it('wraps the message in a block comment with its mark', () => {
    expect(markComment('color-roles:', 'Check this.')).toBe(
      '/* color-roles: Check this. */ '
    );
  });

  it('keeps a message that contains a block-comment close', () => {
    expect(markComment('prop-values:', 'a */ b')).toBe(
      '/* prop-values: a * / b */ '
    );
  });
});

describe(markedBefore, () => {
  const text = '/* prop-values: Check. */ <Button size="sm" />';
  const at = text.indexOf('<Button');

  it('finds a marker with the given mark right before the position', () => {
    expect(markedBefore(text, at, 'prop-values:')).toBe(true);
  });

  it('ignores a marker with a different mark', () => {
    expect(markedBefore(text, at, 'color-roles:')).toBe(false);
  });

  it('returns the comment and where it opens', () => {
    expect(markBefore(text, at, 'prop-values:')).toEqual({
      start: 0,
      text: '/* prop-values: Check. */',
    });
  });
});
