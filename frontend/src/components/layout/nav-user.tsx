"use client";

import { useState } from "react";
import { ChevronDownIcon, LogOutIcon } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getErrorMessage } from "@/lib/api";
import { initials } from "@/lib/format";
import { logout } from "@/lib/logout";

function UserIdentity({ name, detail }: { name: string; detail: string }) {
  return (
    <>
      <Avatar className="size-8 rounded-md">
        <AvatarFallback className="rounded-md text-xs">{initials(name)}</AvatarFallback>
      </Avatar>
      <span className="grid flex-1 text-left text-sm leading-tight">
        <span className="font-medium break-words">{name}</span>
        <span className="text-xs break-all text-muted-foreground">{detail}</span>
      </span>
    </>
  );
}

/** Menu akun di navbar atas (kanan): identitas user + logout. */
export function NavUser() {
  const { user } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoggingOut(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" className="h-10 gap-2 px-2" aria-label="Menu akun" />
        }
      >
        <Avatar className="size-8 rounded-md">
          <AvatarFallback className="rounded-md text-xs">{initials(user.name)}</AvatarFallback>
        </Avatar>
        <span className="hidden flex-col text-left text-sm leading-tight sm:flex">
          <span className="max-w-48 truncate font-medium">{user.name}</span>
          <span className="text-xs text-muted-foreground">{user.role.label}</span>
        </span>
        <ChevronDownIcon className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2 p-1.5 font-normal text-foreground">
            <UserIdentity name={user.name} detail={user.email} />
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={loggingOut} onClick={handleLogout}>
          <LogOutIcon />
          {loggingOut ? "Keluar..." : "Keluar"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
