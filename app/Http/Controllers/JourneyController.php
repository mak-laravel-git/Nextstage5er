<?php

namespace App\Http\Controllers;

use App\Enums\JourneyReason;
use App\Http\Requests\JourneyRules;
use App\Models\Journey;
use App\Services\PostcodeLookup;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JourneyController extends Controller
{
    public function create(Request $request): Response
    {
        return Inertia::render('public/journey-form', [
            'reasons' => JourneyReason::options(),
            // The occasions on the home page link here with their reason chosen.
            'reason' => JourneyReason::tryFrom((string) $request->string('reason'))->value ?? '',
            'maxStops' => JourneyRules::MAX_STOPS,
        ]);
    }

    /** Validates one step so the customer sees mistakes before moving on. */
    public function check(Request $request): RedirectResponse
    {
        $rules = $request->query('step') === 'contact' ? JourneyRules::contact() : JourneyRules::journey($request);

        $request->validate($rules, [], JourneyRules::attributeNames());

        return back();
    }

    public function postcode(Request $request, PostcodeLookup $lookup): JsonResponse
    {
        $found = $lookup->find((string) $request->string('postcode')->limit(10, ''));

        return response()->json([
            'valid' => $found['valid'],
            'postcode' => $found['postcode'],
            'town' => $found['town'],
            'message' => $found['valid'] ? null : PostcodeLookup::problem($found['postcode']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(
            [...JourneyRules::journey($request), ...JourneyRules::contact()],
            [],
            JourneyRules::attributeNames(),
        );

        Journey::create(JourneyRules::attributes($data));

        return to_route('quotes.received');
    }
}
