<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OperatorStatus;
use App\Http\Controllers\Controller;
use App\Models\Journey;
use App\Models\Quote;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

/** Lets the admin enter an operator's price until operators can do it themselves. */
class QuoteController extends Controller
{
    public function store(Request $request, Journey $journey): RedirectResponse
    {
        $data = $request->validate([
            'operator_id' => [
                'required',
                Rule::exists('operators', 'id')->where('status', OperatorStatus::Approved->value),
                Rule::unique('quotes')->where('journey_id', $journey->id),
            ],
            'price' => ['required', 'numeric', 'decimal:0,2', 'min:1', 'max:999999'],
            'note' => ['nullable', 'string', 'max:1000'],
        ], ['operator_id.unique' => 'This operator already has a quote here. Remove it first to change it.'], ['operator_id' => 'operator']);

        $journey->quotes()->create($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Quote added.']);

        return back();
    }

    public function destroy(Quote $quote): RedirectResponse
    {
        $quote->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Quote removed.']);

        return back();
    }
}
