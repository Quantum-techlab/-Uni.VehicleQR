"use client";

import { useAuth } from "@/lib/hooks/use-auth";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { usePathname, useRouter } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon } from "lucide-react";
import { SidebarTrigger } from "../ui/sidebar";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function Header() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const getInitials = (email: string | null | undefined) => {
    if (!email) return "U";
    return email[0].toUpperCase();
  };

  const segments = pathname?.split("/").filter(Boolean).slice(1); // drop leading "(protected)" segment

  const breadcrumbBase = [{ href: "/dashboard", label: "Dashboard" }];
  const dynamicCrumbs = (segments || []).map((seg, idx) => {
    const href = "/" + (segments || []).slice(0, idx + 1).join("/");
    const isId = seg.match(/^\[?.*\]?$/) || seg.length > 24; // crude id check
    return {
      href,
      label: isId
        ? "Details"
        : seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    };
  });
  const crumbs = [...breadcrumbBase, ...dynamicCrumbs];

  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-border/40 bg-background/95 px-4 backdrop-blur-lg supports-[backdrop-filter]:bg-background/80 md:px-6 transition-all duration-300">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div className="hidden md:flex flex-col group">
        <nav className="flex items-center text-sm text-muted-foreground transition-colors">
          {crumbs.map((c, i) => (
            <div key={c.href} className="flex items-center">
              {i > 0 && <span className="mx-2 opacity-50">/</span>}
              <Link
                href={c.href}
                className={`${
                  i === crumbs.length - 1
                    ? "text-foreground font-semibold"
                    : "hover:text-foreground transition-colors"
                } relative`}
              >
                {c.label}
                {i === crumbs.length - 1 && (
                  <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-gradient-to-r from-primary via-accent to-chart-3 rounded-full opacity-80" />
                )}
              </Link>
            </div>
          ))}
        </nav>
        <div className="text-xl font-headline font-bold leading-tight bg-gradient-to-r from-chart-1 via-primary to-accent bg-clip-text text-transparent">
          {crumbs[crumbs.length - 1]?.label || "Dashboard"}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-10 w-10 rounded-full ring-2 ring-transparent hover:ring-accent/50 transition-all duration-300"
            >
              <Avatar className="h-9 w-9 ring-2 ring-primary/20">
                <AvatarImage src="" alt="User avatar" />
                <AvatarFallback className="bg-gradient-to-br from-primary via-accent to-chart-3 text-primary-foreground font-semibold">
                  {getInitials(user?.email)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 shadow-2xl"
            align="end"
            forceMount
          >
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-semibold leading-none">Admin</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer hover:bg-destructive/10 focus:bg-destructive/10"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
