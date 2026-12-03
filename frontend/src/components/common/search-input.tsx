"use client";

import { useEffect, useRef, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

type SearchInputProps = {
  /** Nilai yang sudah diterapkan (mis. dari URL). */
  value: string;
  /** Dipanggil setelah pengguna berhenti mengetik (debounce). */
  onSearch: (value: string) => void;
  placeholder?: string;
  className?: string;
  delay?: number;
  maxLength?: number;
};

/** Input pencarian dengan debounce dan tombol hapus. */
export function SearchInput({
  value,
  onSearch,
  placeholder = "Cari...",
  className,
  delay = 400,
  maxLength = 100,
}: SearchInputProps) {
  const [text, setText] = useState(value);
  const debounced = useDebouncedValue(text, delay);
  const lastAppliedRef = useRef(value);

  // Sinkron bila nilai dari luar berubah (mis. tombol Reset / navigasi Back).
  useEffect(() => {
    if (value !== lastAppliedRef.current) {
      lastAppliedRef.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    const next = debounced.trim();
    if (next !== lastAppliedRef.current) {
      lastAppliedRef.current = next;
      onSearch(next);
    }
  }, [debounced, onSearch]);

  return (
    <InputGroup className={cn("w-full sm:w-72", className)}>
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={maxLength}
      />
      {text && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Hapus pencarian"
            onClick={() => setText("")}
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
