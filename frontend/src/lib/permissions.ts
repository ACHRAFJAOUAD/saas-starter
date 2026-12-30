/**
 * Client-safe permission catalogue shared by the sidebar, module pages and the
 * team management forms. Keep this in sync with `User::ALL_PERMISSIONS` on the
 * backend so the UI and the API agree on the available permissions.
 */

export const PERMISSION_MODULES = ["clients", "resources", "bookings"] as const;
export const PERMISSION_ACTIONS = [
  "read",
  "create",
  "update",
  "delete",
] as const;

export type PermissionModule = (typeof PERMISSION_MODULES)[number];
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];
export type Permission = `${PermissionModule}.${PermissionAction}`;

export const ALL_PERMISSIONS: Permission[] = PERMISSION_MODULES.flatMap(
  (module) =>
    PERMISSION_ACTIONS.map((action) => `${module}.${action}` as Permission),
);

export type Role = "admin" | "manager" | "staff";

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: [...ALL_PERMISSIONS],
  manager: [...ALL_PERMISSIONS],
  staff: [
    "clients.read",
    "clients.create",
    "resources.read",
    "bookings.read",
    "bookings.create",
  ],
};

/**
 * Resolve the permissions actually granted to a member: administrators always
 * have full access, otherwise an explicit list wins over the role default.
 */
export function effectivePermissions(
  role: string,
  permissions?: string[] | null,
): Permission[] {
  if (role === "admin") {
    return ALL_PERMISSIONS;
  }

  if (Array.isArray(permissions)) {
    return permissions.filter((permission): permission is Permission =>
      (ALL_PERMISSIONS as string[]).includes(permission),
    );
  }

  return ROLE_PERMISSIONS[role as Role] ?? [];
}

export function hasPermission(
  permissions: readonly string[] | undefined,
  permission: Permission,
): boolean {
  return permissions?.includes(permission) ?? false;
}

/**
 * The platform's own team (the SaaS provider) rather than a tenant. Platform
 * capabilities are role-based and kept in sync with
 * `User::PLATFORM_ROLE_PERMISSIONS` on the backend.
 */
export const PLATFORM_ROLES = ["admin", "manager", "staff"] as const;

export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export const PLATFORM_PERMISSIONS = [
  "tenants.read",
  "tenants.create",
  "tenants.update",
  "tenants.delete",
  "platform_team.read",
  "platform_team.manage",
] as const;

export type PlatformPermission = (typeof PLATFORM_PERMISSIONS)[number];

export function hasPlatformPermission(
  permissions: readonly string[] | undefined,
  permission: PlatformPermission,
): boolean {
  return permissions?.includes(permission) ?? false;
}
