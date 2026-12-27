<?php

namespace App\Http\Controllers\Admin;

use App\Enums\JourneyReason;
use App\Enums\OperatorStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\JourneyRules;
use App\Models\Journey;
use App\Models\Operator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JourneyController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();

        return Inertia::render('admin/journeys/index', [
            'journeys' => Journey::query()
                ->when($search !== '', fn (Builder $query) => $query->where(function (Builder $query) use ($search) {
                    foreach (['name', 'email', 'pickup_postcode', 'destination_postcode'] as $column) {
                        $query->orWhereLike($column, "%{$search}%");
                    }
                }))
                ->latest()->latest('id')
                ->paginate(15)
                ->withQueryString(),
            'search' => $search,
        ]);
    }

    public function edit(Journey $journey): Response
    {
        return Inertia::render('admin/journeys/edit', [
            'journey' => [
                ...$journey->toArray(),
                'stops' => $journey->stops ?? [],
                'departs_date' => $journey->departs_at->format('Y-m-d'),
                'departs_time' => $journey->departs_at->format('H:i'),
                'returns_date' => $journey->returns_at?->format('Y-m-d'),
                'returns_time' => $journey->returns_at?->format('H:i'),
            ],
            'reasons' => JourneyReason::options(),
            'quotes' => $journey->quotes()->with('operator:id,company_name')->orderBy('price')->get(),
            'operators' => Operator::query()->where('status', OperatorStatus::Approved)
                ->orderBy('company_name')->get(['id', 'company_name']),
            'bookingUrl' => route('bookings.show', $journey->token),
        ]);
    }

    public function update(Request $request, Journey $journey): RedirectResponse
    {
        $data = $request->validate(
            [...JourneyRules::journey($request, mustBeFuture: false), ...JourneyRules::contact()],
            [],
            JourneyRules::attributeNames(),
        );

        $journey->update(JourneyRules::attributes($data));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Journey saved.']);

        return back();
    }

    public function destroy(Journey $journey): RedirectResponse
    {
        $journey->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Journey removed.']);

        return to_route('admin.journeys.index');
    }
}
