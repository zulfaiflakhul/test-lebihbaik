export type AuditLog = {
  id: string;
  event: { value: string; label: string };
  description: string;
  actor: { id: string; name: string } | null;
  subject: { type: string; id: string };
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string | null;
};
