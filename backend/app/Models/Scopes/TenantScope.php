<?php

namespace App\Models\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Auth;

class TenantScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        $user = Auth::user();

        if (! $user) {
            return;
        }

        // Platform members sit above every tenant, so their queries are not
        // filtered — they manage all workspaces from the platform console.
        if (method_exists($user, 'isPlatformMember') && $user->isPlatformMember()) {
            return;
        }

        $builder->where($model->getTable().'.tenant_id', $user->tenant_id);
    }
}