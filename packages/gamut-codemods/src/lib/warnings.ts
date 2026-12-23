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

/* The name inside its quotes or backticks. */
const inner = (match: string) => match.slice(1, -1);

/*
  Groups warnings by migration and rule text, so `'navy' is an old palette
  color …` and `'yellow' is an old palette color …` print as one rule with
  each place's names beside its location. A name that differs between places
  is a place detail and becomes …; one that is the same in every place (a
  rule's own `"dom"`, `"dark"`, or a role in `keep`) is part of the rule's
  text and stays in the template.
*/
export const groupWarnings = (
  warnings: Located[],
  keep: ReadonlySet<string> = new Set()
): WarningGroup[] => {
  const isName = (name: string) => !keep.has(inner(name));
  const groups = new Map<
    string,
    {
      migration: string;
      members: { file: string; line?: number; text: string; names: string[] }[];
    }
  >();
  for (const w of warnings) {
    const text = withoutFile(w.file, w.message);
    const names = [...text.matchAll(NAME)].map((m) => m[0]).filter(isName);
    const key = `${w.migration}\u0000${text.replace(NAME, (name) =>
      isName(name) ? '…' : name
    )}`;
    let group = groups.get(key);
    if (!group) {
      group = { migration: w.migration, members: [] };
      groups.set(key, group);
    }
    group.members.push({ file: w.file, line: w.line, text, names });
  }
  return [...groups.values()]
    .map(({ migration, members }) => {
      /* One place has nothing to vary against, so its whole message is the template. */
      const shared = (i: number) =>
        members.length === 1 ||
        members.every((m) => m.names[i] === members[0].names[i]);
      let index = 0;
      const template = members[0].text.replace(NAME, (name) => {
        if (!isName(name)) return name;
        const i = index++;
        return shared(i) ? name : '…';
      });
      const files = new Map<string, { line?: number; names: string }[]>();
      for (const m of members) {
        const names = m.names.filter((_, i) => !shared(i)).join(', ');
        const places = files.get(m.file) ?? [];
        places.push({ line: m.line, names });
        files.set(m.file, places);
      }
      return {
        migration,
        template,
        count: members.length,
        files: [...files]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([file, places]) => ({
            file,
            places: places.sort((a, b) => (a.line ?? 0) - (b.line ?? 0)),
          })),
      };
    })
    .sort(
      (a, b) => b.count - a.count || a.migration.localeCompare(b.migration)
    );
};
