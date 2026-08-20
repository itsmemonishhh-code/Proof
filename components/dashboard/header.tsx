"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, LogOut, User as UserIcon, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { initials, formatRelativeTime } from "@/lib/utils/format";
import { logoutAction } from "@/lib/actions/auth";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/testimonials": "Testimonials",
  "/dashboard/campaigns": "Campaigns",
  "/dashboard/insights": "Insights",
  "/dashboard/widgets": "Widgets",
  "/dashboard/settings": "Settings",
  "/dashboard/billing": "Billing",
};

function getTitle(pathname: string): { title: string; parent?: string } {
  if (PAGE_TITLES[pathname]) return { title: PAGE_TITLES[pathname] };
  const segments = pathname.split("/").filter(Boolean);
  const parentPath = `/${segments.slice(0, 2).join("/")}`;
  const parentTitle = PAGE_TITLES[parentPath] ?? "Dashboard";
  const last = segments[segments.length - 1];
  const title = last === "new" ? "New" : last?.replace(/-/g, " ") ?? "";
  return { title: title.charAt(0).toUpperCase() + title.slice(1), parent: parentTitle };
}

interface PendingTestimonial {
  id: string;
  customerName: string;
  createdAt: Date;
  campaign: { name: string };
}

export function DashboardHeader({
  user,
  pendingTestimonials,
  subscriptionStatus,
  onOpenMobileNav,
}: {
  user: { name: string | null; email: string };
  pendingTestimonials: PendingTestimonial[];
  subscriptionStatus: string;
  onOpenMobileNav: () => void;
}) {
  const pathname = usePathname();
  const { title, parent } = getTitle(pathname);
  const hasNotifications = pendingTestimonials.length > 0 || subscriptionStatus !== "active";

  return (
    <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onOpenMobileNav}>
          <Menu className="h-5 w-5" />
        </Button>
        <div>
          {parent && <p className="text-xs text-muted-foreground">{parent}</p>}
          <h1 className="text-lg font-semibold leading-tight text-foreground">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {hasNotifications && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {subscriptionStatus === "past_due" && (
              <DropdownMenuItem asChild className="items-start gap-2">
                <Link href="/dashboard/billing">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <div>
                    <p className="text-sm font-medium">Payment past due</p>
                    <p className="text-xs text-muted-foreground">Update your billing details</p>
                  </div>
                </Link>
              </DropdownMenuItem>
            )}
            {pendingTestimonials.length === 0 && subscriptionStatus === "active" ? (
              <p className="px-2 py-4 text-center text-sm text-muted-foreground">You&apos;re all caught up</p>
            ) : (
              pendingTestimonials.map((t) => (
                <DropdownMenuItem key={t.id} asChild className="items-start gap-2">
                  <Link href="/dashboard/testimonials?status=pending">
                    <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm font-medium">
                        New testimonial from {t.customerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t.campaign.name} · {formatRelativeTime(t.createdAt)}
                      </p>
                    </div>
                  </Link>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarFallback>{initials(user.name || user.email)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium text-foreground">{user.name || "Your account"}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">
                <UserIcon className="h-4 w-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild destructive>
              <form action={logoutAction} className="w-full">
                <button type="submit" className="flex w-full items-center gap-2">
                  <LogOut className="h-4 w-4" /> Log out
                </button>
              </form>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
