<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApplyAppSettings
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($name = Setting::get('app_name')) {
            config(['app.name' => $name, 'mail.from.name' => $name]);
        }

        return $next($request);
    }
}
