<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OperatorStatus;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Journey;
use App\Models\Operator;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('admin/dashboard', [
            'stats' => [
                'users' => User::count(),
                'admins' => User::where('role', Role::Admin)->count(),
                'verified' => User::whereNotNull('email_verified_at')->count(),
                'newThisWeek' => User::where('created_at', '>=', now()->subWeek())->count(),
                'newLastWeek' => User::where('created_at', '>=', now()->subWeeks(2))
                    ->where('created_at', '<', now()->subWeek())
                    ->count(),
            ],
            'marketplace' => [
                'pendingOperators' => Operator::where('status', OperatorStatus::Pending)->count(),
                'approvedOperators' => Operator::where('status', OperatorStatus::Approved)->count(),
                'journeys' => Journey::count(),
                'journeysThisWeek' => Journey::where('created_at', '>=', now()->subWeek())->count(),
            ],
            'signups' => $this->signups(14),
            'recentUsers' => User::latest()->latest('id')->limit(5)->get(['id', 'name', 'email', 'role']),
        ]);
    }

    /** @return list<array{date: string, total: int}> */
    private function signups(int $days): array
    {
        $start = today()->subDays($days - 1);

        $totals = User::query()
            ->where('created_at', '>=', $start)
            ->selectRaw('date(created_at) as day, count(*) as total')
            ->groupBy('day')
            ->pluck('total', 'day');

        return array_map(function (int $offset) use ($start, $totals): array {
            $date = $start->copy()->addDays($offset)->toDateString();

            return ['date' => $date, 'total' => (int) ($totals[$date] ?? 0)];
        }, range(0, $days - 1));
    }
}
