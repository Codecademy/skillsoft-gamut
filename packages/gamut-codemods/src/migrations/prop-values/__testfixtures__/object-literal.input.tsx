import { DataTable, GridForm } from '@skillsoft/gamut';

const columns = [
  { key: 'name', header: 'Name', size: 'lg' },
  { key: 'role', header: 'Role', justify: 'right' },
  { key: 'id', header: 'Id', justify: 'left' },
];

export const Table = () => (
  <>
    <DataTable columns={columns} rows={[]} />
    <GridForm fields={[]} submit={{ position: 'right', contents: 'Go' }} />
  </>
);
