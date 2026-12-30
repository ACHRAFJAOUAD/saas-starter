<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'tenant_id', 'role', 'permissions', 'platform_role'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The roles a member of the platform's own team can hold. Platform members
     * are not attached to any tenant — they run the SaaS console itself.
     *
     * @var list<string>
     */
    public const PLATFORM_ROLES = ['admin', 'manager', 'staff'];

    /**
     * Every platform capability, expressed as "<module>.<action>".
     *
     * @var list<string>
     */
    public const PLATFORM_PERMISSIONS = [
        'tenants.read',
        'tenants.create',
        'tenants.update',
        'tenants.delete',
        'platform_team.read',
        'platform_team.manage',
    ];

    /**
     * What each platform role can do. The platform team is role-based only,
     * mirroring the agency team but without a per-member override list.
     *
     * @var array<string, list<string>>
     */
    public const PLATFORM_ROLE_PERMISSIONS = [
        'admin' => self::PLATFORM_PERMISSIONS,
        'manager' => [
            'tenants.read',
            'tenants.create',
            'tenants.update',
            'platform_team.read',
        ],
        'staff' => ['tenants.read'],
    ];

    /**
     * Every permission a tenant member understands, expressed as
     * "<module>.<action>".
     *
     * @var list<string>
     */
    public const ALL_PERMISSIONS = [
        'clients.read',
        'clients.create',
        'clients.update',
        'clients.delete',
        'resources.read',
        'resources.create',
        'resources.update',
        'resources.delete',
        'bookings.read',
        'bookings.create',
        'bookings.update',
        'bookings.delete',
    ];

    /**
     * Default permission set applied to a member when none is chosen
     * explicitly. Keeps the pre-permissions behaviour intact.
     *
     * @var array<string, list<string>>
     */
    public const ROLE_PERMISSIONS = [
        'admin' => self::ALL_PERMISSIONS,
        'manager' => self::ALL_PERMISSIONS,
        'staff' => [
            'clients.read',
            'clients.create',
            'resources.read',
            'bookings.read',
            'bookings.create',
        ],
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'permissions' => 'array',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    /**
     * A member of the platform's own team (the SaaS provider) rather than of a
     * tenant. Platform members sit above every workspace and bypass the tenant
     * scope.
     */
    public function isPlatformMember(): bool
    {
        return $this->platform_role !== null;
    }

    /**
     * The platform capabilities this member holds, derived from their platform
     * role.
     *
     * @return list<string>
     */
    public function platformPermissions(): array
    {
        if (! $this->isPlatformMember()) {
            return [];
        }

        return self::PLATFORM_ROLE_PERMISSIONS[$this->platform_role] ?? [];
    }

    public function hasPlatformPermission(string $permission): bool
    {
        return in_array($permission, $this->platformPermissions(), true);
    }

    /**
     * The tenant permissions this member actually holds. Administrators always
     * have full access; everyone else is limited to their stored list (falling
     * back to the role default when nothing has been stored yet). Platform
     * members hold no tenant permissions — they work through the platform
     * console instead.
     *
     * @return list<string>
     */
    public function effectivePermissions(): array
    {
        if ($this->isPlatformMember()) {
            return [];
        }

        if ($this->role === 'admin') {
            return self::ALL_PERMISSIONS;
        }

        $stored = $this->permissions;

        if (! is_array($stored)) {
            return self::ROLE_PERMISSIONS[$this->role] ?? [];
        }

        return array_values(array_intersect($stored, self::ALL_PERMISSIONS));
    }

    public function hasPermission(string $permission): bool
    {
        return in_array($permission, $this->effectivePermissions(), true);
    }
}
