<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** The advert page has its own address. Everything else there opens on the main website. */
class KeepLandingHostToOnePage
{
    public function handle(Request $request, Closure $next): Response
    {
        $host = config('app.landing_host');

        if (blank($host) || $request->getHost() !== $host || $request->is('/', 'up')) {
            return $next($request);
        }

        return redirect()->away(rtrim((string) config('app.url'), '/').$request->getRequestUri());
    }
}
