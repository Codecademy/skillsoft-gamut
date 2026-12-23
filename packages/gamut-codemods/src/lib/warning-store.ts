import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/*
  Warnings are written one JSON line per warning, into a file named after a
  hash of the source file's path. Paths can be long enough that an encoded
  name overflows the filesystem's 255-byte limit, so the path travels inside
  each record instead.
*/

export interface RecordedWarning {
  file: string;
  migration: string;
  line?: number;
  message: string;
}

const storeFile = (dir: string, file: string) =>
  path.join(dir, crypto.createHash('sha1').update(file).digest('hex'));

export const appendWarning = (dir: string, warning: RecordedWarning) => {
  fs.appendFileSync(
    storeFile(dir, warning.file),
    `${JSON.stringify(warning)}\n`
  );
};

export const readWarnings = (dir: string): RecordedWarning[] =>
  fs.readdirSync(dir).flatMap((key) =>
    fs
      .readFileSync(path.join(dir, key), 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line) as RecordedWarning)
  );
