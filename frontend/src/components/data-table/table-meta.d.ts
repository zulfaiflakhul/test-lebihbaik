import "@tanstack/react-table";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    /** Class untuk <th> dan <td> kolom ini (lebar, alignment, dll). */
    className?: string;
  }
}
