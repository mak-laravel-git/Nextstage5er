<?php

namespace App\Http\Controllers;

use App\Enums\OperatorStatus;
use App\Models\Journey;
use App\Models\Quote;
use App\Services\Alerts;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** The customer's booking page and the operator's job page, both opened by a secret link. */
class BookingController extends Controller
{
    public function show(Journey $journey): Response
    {
        return Inertia::render('public/booking', [
            'token' => $journey->token,
            'journey' => $journey->summary(),
            'past' => $journey->departs_at->isPast(),
            // Operators stay unnamed until the contact details are released.
            'quotes' => $journey->quotes()->whereNotNull('price')->orderBy('price')->get()->map(fn (Quote $quote) => [
                'id' => $quote->id,
                'price' => $quote->price,
                'vehicle' => self::hideContacts($quote->vehicle),
                'seats' => $quote->seats,
                'note' => self::hideContacts($quote->note),
                'accepted' => $quote->accepted_at !== null,
                'confirmed' => $quote->confirmed_at !== null,
            ]),
        ]);
    }

    public function accept(Journey $journey, Quote $quote, Alerts $alerts): RedirectResponse
    {
        abort_if($quote->price === null, 404);

        if ($journey->departs_at->isPast()) {
            throw ValidationException::withMessages(['quote' => 'The date of this journey has passed.']);
        }

        // The lock stops two clicks from accepting two quotes.
        DB::transaction(function () use ($journey, $quote) {
            Journey::query()->whereKey($journey->id)->lockForUpdate()->first();

            if ($journey->quotes()->whereNotNull('accepted_at')->exists()) {
                throw ValidationException::withMessages(['quote' => 'You have already accepted a quote for this journey.']);
            }

            $quote->update(['accepted_at' => now()]);
        });

        $alerts->quoteAccepted($quote);

        return back();
    }

    public function job(Quote $quote): Response
    {
        return Inertia::render('public/job', [
            'token' => $quote->token,
            'open' => $this->canQuote($quote),
            'journey' => $quote->journey->summary(),
            'notes' => self::hideContacts($quote->journey->notes),
            'quote' => $quote->only(['price', 'vehicle', 'seats', 'note']),
            'accepted' => $quote->accepted_at !== null,
            'confirmed' => $quote->confirmed_at !== null,
        ]);
    }

    /** The operator sends a price, or changes it while the customer has not chosen yet. */
    public function quote(Request $request, Quote $quote, Alerts $alerts): RedirectResponse
    {
        abort_unless($this->canQuote($quote), 403);

        $data = $request->validate([
            'price' => ['required', 'numeric', 'decimal:0,2', 'min:1', 'max:999999'],
            'vehicle' => ['required', 'string', 'max:60'],
            'seats' => ['required', 'integer', 'min:1', 'max:1000'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        $first = $quote->price === null;
        $quote->update($data);

        if ($first) {
            $alerts->quoteReceived($quote);
        }

        return back();
    }

    public function confirm(Quote $quote, Alerts $alerts): RedirectResponse
    {
        abort_if($quote->accepted_at === null, 403);

        // Only the click that makes the change tells the customer.
        $changed = Quote::query()->whereKey($quote->id)->whereNull('confirmed_at')->update(['confirmed_at' => now()]);

        if ($changed === 1) {
            $alerts->bookingConfirmed($quote);
        }

        return back();
    }

    private function canQuote(Quote $quote): bool
    {
        return $quote->operator->status === OperatorStatus::Approved
            && $quote->journey->departs_at->isFuture()
            && $quote->journey->quotes()->whereNotNull('accepted_at')->doesntExist();
    }

    /** Contact details stay private until the admin releases them, so they are taken out of free text. */
    private static function hideContacts(?string $text): ?string
    {
        return $text === null ? null : preg_replace(['/\S+@\S+/', '/\+?\d[\d ()-]{8,}\d/'], '[hidden]', $text);
    }
}
