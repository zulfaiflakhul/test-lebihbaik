"use client";

import { useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UsersIcon } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { FormDialog } from "@/components/form/form-dialog";
import { FormInput } from "@/components/form/form-input";
import { FormSelect } from "@/components/form/form-select";
import { FormSwitch } from "@/components/form/form-switch";
import { FieldGroup, FieldSeparator } from "@/components/ui/field";
import { useDivisionOptions } from "@/features/divisions/hooks";
import { handleFormError } from "@/lib/form";
import { useCreateUser, useUpdateUser } from "../hooks";
import {
  createUserSchema,
  EMPTY_USER_FORM,
  toUserPayload,
  USER_FORM_FIELDS,
  userToFormValues,
  type UserFormValues,
} from "../schema";
import { ROLE_OPTIONS, type User } from "../types";

type UserFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Kosong = mode tambah. */
  user?: User | null;
  /** Prefill divisi saat menambah dari halaman detail divisi. */
  defaultDivisionId?: string;
};

const createSchema = createUserSchema("create");
const editSchema = createUserSchema("edit");

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  defaultDivisionId,
}: UserFormDialogProps) {
  const formId = useId();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const isEdit = Boolean(user);
  const isSelf = user?.id === currentUser.id;

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const divisions = useDivisionOptions(open);

  const form = useForm<UserFormValues>({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: EMPTY_USER_FORM,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      user
        ? userToFormValues(user)
        : { ...EMPTY_USER_FORM, division_id: defaultDivisionId ?? "" },
    );
  }, [open, user, defaultDivisionId, form]);

  const role = useWatch({ control: form.control, name: "role" });
  const isAdminRole = role === "admin";

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = toUserPayload(values);
    try {
      const res = user
        ? await updateMutation.mutateAsync({ id: user.id, payload })
        : await createMutation.mutateAsync(payload);
      toast.success(res.message);
      onOpenChange(false);
      // Data diri berubah → muat ulang data user di layout (sidebar, dsb).
      if (isSelf) router.refresh();
    } catch (error) {
      handleFormError(error, form.setError, USER_FORM_FIELDS);
    }
  });

  const isSubmitting = form.formState.isSubmitting;

  return (
    <FormDialog
      icon={UsersIcon}
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? "Ubah pengguna" : "Tambah pengguna"}
      description={
        isEdit ? "Perbarui data dan hak akses pengguna." : "Buat akun untuk pengguna baru."
      }
      formId={formId}
      isSubmitting={isSubmitting}
      submitLabel={isEdit ? "Simpan perubahan" : "Tambah"}
    >
      <form id={formId} onSubmit={onSubmit} noValidate>
        <FieldGroup>
          <FormInput
            control={form.control}
            name="name"
            label="Nama"
            placeholder="Nama lengkap"
            autoComplete="off"
            maxLength={100}
            disabled={isSubmitting}
          />
          <FormInput
            control={form.control}
            name="email"
            label="Email"
            type="email"
            placeholder="nama@perusahaan.com"
            autoComplete="off"
            maxLength={255}
            disabled={isSubmitting}
          />
          <FormInput
            control={form.control}
            name="password"
            label={isEdit ? "Kata sandi baru" : "Kata sandi"}
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            description={
              isEdit
                ? "Kosongkan bila tidak ingin mengganti. Mengganti kata sandi akan mengeluarkan pengguna dari semua sesi."
                : "Minimal 8 karakter, mengandung huruf dan angka."
            }
            disabled={isSubmitting}
          />

          <FieldSeparator />

          <FormSelect
            control={form.control}
            name="role"
            label="Peran"
            options={ROLE_OPTIONS}
            disabled={isSubmitting || isSelf}
            description={isSelf ? "Anda tidak dapat mengubah peran akun sendiri." : undefined}
          />
          <FormSelect
            control={form.control}
            name="division_id"
            label="Divisi"
            options={divisions.data ?? []}
            placeholder={divisions.isLoading ? "Memuat divisi..." : "Pilih divisi"}
            emptyOption={isAdminRole ? "Tanpa divisi" : undefined}
            description={isAdminRole ? "Opsional untuk admin." : undefined}
            disabled={isSubmitting || divisions.isLoading}
          />
          <FormSwitch
            control={form.control}
            name="is_active"
            label="Akun aktif"
            description={
              isSelf
                ? "Anda tidak dapat menonaktifkan akun sendiri."
                : "Pengguna nonaktif tidak bisa login dan langsung dikeluarkan dari sesinya."
            }
            disabled={isSubmitting || isSelf}
          />
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
