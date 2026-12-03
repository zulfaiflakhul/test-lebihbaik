import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type LoadingButtonProps = React.ComponentProps<typeof Button> & {
  loading?: boolean;
  /** Teks pengganti saat loading, mis. "Menyimpan...". */
  loadingText?: React.ReactNode;
};

/** Button yang menampilkan spinner dan otomatis disabled saat loading. */
export function LoadingButton({
  loading = false,
  loadingText,
  disabled,
  children,
  ...props
}: LoadingButtonProps) {
  return (
    <Button disabled={disabled || loading} aria-busy={loading} {...props}>
      {loading && <Spinner data-icon="inline-start" />}
      {loading && loadingText ? loadingText : children}
    </Button>
  );
}
