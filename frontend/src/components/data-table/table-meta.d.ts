import "@tanstack/react-table";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    /** Class untuk <th> dan <td> kolom ini (lebar, alignment, dll). */
    className?: string;
    /** Label kolom pada tampilan kartu (layar sempit) dan pilihan urutan. */
    label?: string;
    /**
     * Peran kolom pada tampilan kartu:
     * - "title": judul kartu (default: kolom pertama)
     * - "actions": menu aksi di pojok kanan atas kartu
     * - "full": isi memakai selebar kartu
     * - "hidden": tidak ditampilkan di kartu
     */
    card?: "title" | "actions" | "full" | "hidden";
  }
}
