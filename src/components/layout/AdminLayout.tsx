import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ChevronsUpDown,
  Factory,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Package,
  Ruler,
  Tags,
} from "lucide-react";
import { copy } from "@/lib/copy";
import { useAuth } from "@/lib/auth";
import { ChangePasswordDialog } from "@/components/admin/ChangePasswordDialog";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const NAV = [
  { to: "/admin", end: true, label: copy.admin.dashboard, icon: LayoutDashboard },
  { to: "/admin/materials", end: false, label: copy.admin.materials, icon: Package },
  { to: "/admin/suppliers", end: false, label: copy.admin.suppliers, icon: Factory },
  { to: "/admin/categories", end: false, label: copy.admin.categories, icon: Tags },
  { to: "/admin/units", end: false, label: copy.admin.units, icon: Ruler },
] as const;

function isRouteActive(pathname: string, to: string, end: boolean) {
  return end ? pathname === to : pathname.startsWith(to);
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const currentPage =
    NAV.find((item) => isRouteActive(pathname, item.to, item.end))?.label ??
    copy.admin.title;
  const avatarLabel = user?.email?.slice(0, 2).toUpperCase() ?? "AD";

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  tooltip={copy.app.name}
                  render={<Link to="/admin" />}
                >
                  <BrandLogo className="size-8 rounded-lg" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-semibold">{copy.app.name}</span>
                    <span className="truncate text-xs text-sidebar-foreground/70">
                      {copy.admin.title}
                    </span>
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>{copy.admin.navigation}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV.map(({ to, end, label, icon: Icon }) => {
                    const active = isRouteActive(pathname, to, end);
                    return (
                      <SidebarMenuItem key={to}>
                        <SidebarMenuButton
                          tooltip={label}
                          isActive={active}
                          render={<Link to={to} />}
                        >
                          <Icon />
                          <span>{label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip={copy.admin.backToCatalog}
                  render={<Link to="/" />}
                >
                  <ArrowLeft />
                  <span>{copy.admin.backToCatalog}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarTrigger title={copy.admin.toggleNavigation} />
              <Separator orientation="vertical" className="h-5" />
              <div className="min-w-0">
                <p className="truncate text-xs text-muted-foreground">
                  {copy.admin.title}
                </p>
                <h1 className="truncate text-sm font-semibold sm:text-base">
                  {currentPage}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button type="button" variant="ghost" className="max-w-64" />}
                >
                  <Avatar size="sm">
                    <AvatarFallback>{avatarLabel}</AvatarFallback>
                  </Avatar>
                  <span className="hidden truncate text-sm sm:inline">
                    {user?.email ?? copy.admin.title}
                  </span>
                  <ChevronsUpDown data-icon="inline-end" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>
                      <span className="flex flex-col gap-0.5">
                        <span>{copy.admin.account}</span>
                        <span className="truncate font-normal text-foreground">
                          {user?.email}
                        </span>
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuItem render={<Link to="/" />}>
                      <ArrowLeft />
                      {copy.admin.backToCatalog}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setPasswordOpen(true)}>
                      <KeyRound />
                      {copy.auth.changePassword}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => void logout()}>
                      <LogOut />
                      {copy.admin.logout}
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <div className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
      <ChangePasswordDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
      />
    </TooltipProvider>
  );
}
