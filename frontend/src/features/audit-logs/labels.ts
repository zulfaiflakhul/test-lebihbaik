const FIELD_LABELS: Record<string, string> = {
  code: "Kode",
  name: "Nama",
  description: "Deskripsi",
  location: "Lokasi",
  status: "Status",
  category_id: "Kategori",
  division_id: "Divisi",
  created_by: "Dibuat oleh",
  email: "Email",
  password: "Kata sandi",
  role: "Peran",
  is_active: "Aktif",
  loan_number: "No. peminjaman",
  asset_id: "Aset",
  borrower_id: "Peminjam",
  borrower_name: "Nama peminjam",
  division_name: "Nama divisi",
  requested_by: "Dicatat oleh",
  reviewed_by: "Disetujui oleh",
  reviewed_at: "Waktu persetujuan",
  loan_date: "Tanggal pinjam",
  due_date: "Jatuh tempo",
  purpose: "Keperluan",
  returned_at: "Waktu pengembalian",
  return_verified_by: "Pengembalian dicatat oleh",
  return_condition: "Kondisi saat dikembalikan",
  return_notes: "Catatan pengembalian",
  handover_condition: "Kondisi saat diserahkan",
};

const VALUE_LABELS: Record<string, string> = {
  available: "Tersedia",
  borrowed: "Dipinjam",
  damaged: "Rusak",
  returned: "Dikembalikan",
  good: "Baik",
  admin: "Admin",
  asset_manager: "Manajer Aset",
  employee: "Karyawan",
  true: "Ya",
  false: "Tidak",
};

export function fieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field;
}

export function formatAuditValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return VALUE_LABELS[String(value)];
  if (typeof value === "object") return JSON.stringify(value);

  const text = String(value);
  if (field.endsWith("_id") || field.endsWith("_by")) return `…${text.slice(-8)}`;
  return VALUE_LABELS[text] ?? text;
}
