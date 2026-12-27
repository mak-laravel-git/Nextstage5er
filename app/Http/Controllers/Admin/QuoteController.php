<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OperatorStatus;
use App\Http\Controllers\Controller;
use App\Models\Journey;
use App\Models\Operator;
use App\Models\Quote;
use App\Services\Alerts;
use App\Services\JobInvites;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

/** Lets the admin send a job to one more operator, or enter a price given by phone. */
class QuoteController extends Controller
{
    public function store(Request $request, Journey $journey, JobInvites $invites, Alerts $alerts): RedirectResponse
    {
        $data = $request->validate([
            'operator_id' => [
                'required',
                'integer',
                Rule::exists('operators', 'id')->where('status', OperatorStatus::Approved->value),
                Rule::unique('quotes')->where('journey_id', $journey->id),
            ],
            'price' => ['nullable', 'numeric', 'decimal:0,2', 'min:1', 'max:999999'],
            'vehicle' => ['nullable', 'string', 'max:60'],
            'seats' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'note' => ['nullable', 'string', 'max:1000'],
        ], ['operator_id.unique' => 'This operator already has this job. Remove it first to change it.'], ['operator_id' => 'operator']);

        if (blank($data['price'] ?? null)) {
            $invites->send($journey, Operator::query()->findOrFail($request->integer('operator_id')));
            $message = 'The job link is on its way to the operator.';
        } else {
            $alerts->quoteReceived($journey->quotes()->create($data));
            $message = 'Quote added. The customer gets a link to it.';
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return back();
    }

    public function destroy(Quote $quote): RedirectResponse
    {
        $quote->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Quote removed.']);

        return back();
    }
}
