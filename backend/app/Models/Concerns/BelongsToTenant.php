<?php

namespace App\Models\Concerns;

use App\Models\Scopes\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/**
 * @mixin Model
 *
 * @method static void addGlobalScope(\Illuminate\Database\Eloquent\Scope|string|\Closure $scope, ?\Closure $implementation = null)
 * @method static void creating(\Closure $callback)
 */
trait BelongsToTenant
{
    protected static function bootBelongsToTenant(): void
    {
        // Every query on this model is filtered by the logged-in user's tenant
        static::addGlobalScope(new TenantScope);

        // Every new row automatically gets the logged-in user's tenant
        static::creating(function ($model) {
            if (! $model->tenant_id && Auth::check()) {
                $model->tenant_id = Auth::user()->tenant_id;
            }
        });
    }
}