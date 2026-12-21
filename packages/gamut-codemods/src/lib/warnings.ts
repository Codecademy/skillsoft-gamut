export interface Located {
  file: string;
  migration: string;
  line?: number;
  message: string;
}

export interface WarningGroup {
  migration: string;
  /* The rule's text, with each name or prop replaced by …. */
  template: string;
  /* Occurrences the group covers. */
  count: number;
  files: {
    file: string;
    places: { line?: number; names: string }[];
  }[];
}

/*
  The names a message is about: a color name, a prop, or a CSS variable, in
  quotes or backticks. Prose apostrophes (can't) don't match, since a name has
  no spaces.
*/
const NAME = /'[\w./-]+'|`[^`\s]+`|"[\w./-]+"/g;

/* Stylesheet warnings start with the file they're about. */
const withoutFile = (file: string, message: string) =>
  message.startsWith(`${file} `) ? message.slice(file.length + 1) : message;

/*
  Groups warnings by migration and rule text, so `'navy' is an old palette
  color …` and `'yellow' is an old palette color …` print as one rule with
  each place's name beside its location.
*/
export const groupWarnings = (warnings: Located[]): WarningGroup[] => {
  const groups = new Map<
    string,
    {
      migration: string;
      template: string;
      count: number;
      files: Map<string, { line?: number; names: string }[]>;
    }
  >();
  for (const w of warnings) {
    const text = withoutFile(w.file, w.message);
    /*
      Only the subject, the first name, varies by place. The rest of the
      message stays, so a rule's own role names (`border-subtle`) still read.
    */
    const subject = new RegExp(NAME.source).exec(text);
    const template = subject
      ? `${text.slice(0, subject.index)}…${text.slice(
          subject.index + subject[0].length
        )}`
      : text;
    const names = subject ? subject[0] : '';
    const key = `${w.migration}\u0000${template}`;
    let group = groups.get(key);
    if (!group) {
      group = { migration: w.migration, template, count: 0, files: new Map() };
      groups.set(key, group);
    }
    group.count += 1;
    const places = group.files.get(w.file) ?? [];
    places.push({ line: w.line, names });
    group.files.set(w.file, places);
  }
  return [...groups.values()]
    .sort((a, b) => b.count - a.count || a.migration.localeCompare(b.migration))
    .map((group) => ({
      migration: group.migration,
      template: group.template,
      count: group.count,
      files: [...group.files]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([file, places]) => ({
          file,
          places: places.sort((a, b) => (a.line ?? 0) - (b.line ?? 0)),
        })),
    }));
};
