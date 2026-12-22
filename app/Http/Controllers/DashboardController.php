<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/** Sends each signed-in user to the dashboard of their role. */
class DashboardController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        return to_route($request->user()->role->dashboardRoute());
    }
}
