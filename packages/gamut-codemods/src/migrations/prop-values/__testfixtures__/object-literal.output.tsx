import { DataTable, GridForm } from '@skillsoft/gamut';

const columns = [
  { key: 'name', header: 'Name', size: 'lg' },
  { key: 'role', header: 'Role', /* prop-values: DataTable column justify 'right' is now 'end'. It is inside an object literal, so it was not converted. Update it by hand. */ justify: 'right' },
  { key: 'id', header: 'Id', /* prop-values: DataTable column justify 'left' is now 'start'. It is inside an object literal, so it was not converted. Update it by hand. */ justify: 'left' },
];

export const Table = () => (
  <>
    <DataTable columns={columns} rows={[]} />
    <GridForm fields={[]} submit={{ /* prop-values: GridForm submit position 'right' is now 'end'. It is inside an object literal, so it was not converted. Update it by hand. */ position: 'right', contents: 'Go' }} />
  </>
);
