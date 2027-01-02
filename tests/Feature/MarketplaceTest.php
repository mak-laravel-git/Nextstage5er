<?php

use App\Enums\JourneyReason;
use App\Enums\OperatorStatus;
use App\Mail\OperatorApproved;
use App\Models\Journey;
use App\Models\Operator;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    config(['services.google.maps_key' => null]);
    // Removing an operator deletes files, so never touch the real disk.
    Storage::fake('local');
});

function journeyInput(array $overrides = []): array
{
    return [
        'trip_type' => 'return',
        'pickup_address' => '10 High Street',
        'pickup_postcode' => 'sw1a1aa',
        'destination_address' => '1 Marine Parade',
        'destination_postcode' => 'BN2 1TL',
        'stops' => [['address' => 'Station Road', 'postcode' => 'CR0 2RD']],
        'departs_date' => now()->addWeek()->format('Y-m-d'),
        'departs_time' => '09:00',
        'returns_date' => now()->addWeek()->format('Y-m-d'),
        'returns_time' => '18:00',
        'passengers' => 30,
        'reason' => 'education',
        'name' => 'Sam Carter',
        'email' => 'sam@example.com',
        ...$overrides,
    ];
}

function operatorInput(): array
{
    return [
        'company_name' => 'Northway Coaches',
        'contact_name' => 'Alex Reed',
        'email' => 'alex@example.com',
        'phone' => '020 7946 0000',
        'fleet_size' => 6,
        'base_postcode' => 'b11aa',
    ];
}

test('a customer can send a journey without an account', function () {
    $this->post(route('quotes.store'), journeyInput())
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('quotes.received'));

    $journey = Journey::sole();

    expect($journey->pickup_postcode)->toBe('SW1A 1AA')
        ->and($journey->stops)->toHaveCount(1)
        ->and($journey->returns_at->format('H:i'))->toBe('18:00')
        ->and($journey->hand_luggage)->toBe(0)
        ->and($journey->phone)->toBeNull();
});

test('journey mistakes are reported', function (array $input, string $field) {
    $this->post(route('quotes.store'), journeyInput($input))->assertSessionHasErrors($field);

    expect(Journey::count())->toBe(0);
})->with([
    'bad postcode' => [['pickup_postcode' => 'NOPE'], 'pickup_postcode'],
    'bad stop postcode' => [['stops' => [['address' => 'x', 'postcode' => '123']]], 'stops.0.postcode'],
    'past date' => [['departs_date' => '2020-01-01'], 'departs_date'],
    'return before outward' => [['returns_time' => '08:00'], 'returns_time'],
    'no email' => [['email' => ''], 'email'],
]);

test('the customer can say no to marketing emails', function () {
    $this->post(route('quotes.store'), journeyInput());
    $this->post(route('quotes.store'), journeyInput(['no_marketing' => true]));
    [$yes, $no] = Journey::orderBy('id')->get();

    expect($yes->no_marketing)->toBeFalse()->and($no->no_marketing)->toBeTrue();

    // Saving the journey as admin leaves the choice alone.
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.journeys.update', $no), journeyInput())->assertSessionHasNoErrors();
    expect($no->refresh()->no_marketing)->toBeTrue();
});

test('each step is checked on its own', function () {
    $this->post(route('quotes.check', ['step' => 'journey']), journeyInput(['name' => '', 'email' => '']))
        ->assertSessionHasNoErrors();
    $this->post(route('quotes.check', ['step' => 'contact']), ['name' => ''])
        ->assertSessionHasErrors(['name', 'email']);
});

test('the postcode check returns the town from google maps', function () {
    config(['services.google.maps_key' => 'test-key']);
    Http::fake(['maps.googleapis.com/*' => Http::response([
        'status' => 'OK',
        'results' => [[
            'types' => ['postal_code'],
            'address_components' => [['long_name' => 'London', 'types' => ['postal_town']]],
            'geometry' => ['location' => ['lat' => 51.5, 'lng' => -0.14]],
        ]],
    ])]);

    $this->getJson(route('postcode.check', ['postcode' => 'sw1a 1aa']))
        ->assertExactJson(['valid' => true, 'postcode' => 'SW1A 1AA', 'town' => 'London', 'message' => null]);
});

test('a refused postcode says why', function (string $postcode, string $message) {
    $this->getJson(route('postcode.check', ['postcode' => $postcode]))
        ->assertJsonPath('valid', false)
        ->assertJsonPath('message', $message);

    $this->post(route('quotes.store'), journeyInput(['pickup_postcode' => $postcode]))
        ->assertSessionHasErrors(['pickup_postcode' => $message]);
})->with([
    'Bangladesh' => ['1212', "We don't cover this country. Please enter a UK postcode."],
    'United States' => ['90210-1234', "We don't cover this country. Please enter a UK postcode."],
    'Netherlands' => ['1012 AB', "We don't cover this country. Please enter a UK postcode."],
    'mistyped' => ['SW1A 1A', 'This is not a valid UK postcode.'],
    'too short to tell' => ['12', 'This is not a valid UK postcode.'],
]);

test('a postcode google does not know is rejected', function () {
    config(['services.google.maps_key' => 'test-key']);
    Http::fake(['maps.googleapis.com/*' => Http::response(['status' => 'ZERO_RESULTS', 'results' => []])]);

    $this->getJson(route('postcode.check', ['postcode' => 'ZZ1 1ZZ']))->assertJsonPath('valid', false);
});

test('an operator signs up as pending and cannot sign up twice', function () {
    $this->post(route('operators.store'), operatorInput())->assertRedirect(route('operators.received'));
    $this->post(route('operators.store'), operatorInput())->assertSessionHasErrors('email');

    expect(Operator::sole())
        ->status->toBe(OperatorStatus::Pending)
        ->base_postcode->toBe('B1 1AA');
});

test('an operator needs a real base postcode', function (string $postcode) {
    $this->post(route('operators.store'), [...operatorInput(), 'base_postcode' => $postcode])
        ->assertSessionHasErrors('base_postcode');

    expect(Operator::count())->toBe(0);
})->with(['missing' => '', 'not a postcode' => 'NOPE']);

test('every reason linked from the home page exists', function () {
    preg_match_all("/\\{ reason: '(\\w+)'/", file_get_contents(resource_path('js/pages/welcome.tsx')), $found);

    expect($found[1])->not->toBeEmpty()
        ->each(fn ($reason) => $reason->toBeIn(array_column(JourneyReason::cases(), 'value')));
});

test('approving an operator emails them once', function () {
    Mail::fake();
    $this->actingAs(User::factory()->admin()->create());
    $operator = Operator::create(operatorInput());

    $this->post(route('admin.operators.approve', $operator));
    $this->post(route('admin.operators.approve', $operator));

    expect($operator->refresh()->status)->toBe(OperatorStatus::Approved);
    Mail::assertSentCount(1);
    Mail::assertSent(OperatorApproved::class, fn (OperatorApproved $mail) => $mail->hasTo('alex@example.com'));
});

test('the admin can reject, annotate, edit and remove records', function () {
    Mail::fake();
    $this->actingAs(User::factory()->admin()->create());
    $operator = Operator::create(operatorInput());
    $this->post(route('quotes.store'), journeyInput());
    $journey = Journey::sole();

    $this->post(route('admin.operators.reject', $operator));
    $this->put(route('admin.operators.update', $operator), [...operatorInput(), 'admin_notes' => 'Called'])
        ->assertSessionHasNoErrors();
    $this->put(route('admin.journeys.update', $journey), journeyInput(['passengers' => 45]))
        ->assertSessionHasNoErrors();

    expect($operator->refresh()->status)->toBe(OperatorStatus::Rejected)
        ->and($operator->admin_notes)->toBe('Called')
        ->and($journey->refresh()->passengers)->toBe(45);
    Mail::assertNothingSent();

    foreach (['admin.operators.index', 'admin.journeys.index'] as $route) {
        $this->get(route($route))->assertOk();
    }
    $this->get(route('admin.operators.edit', $operator))->assertOk();
    $this->get(route('admin.journeys.edit', $journey))->assertOk();

    $this->delete(route('admin.operators.destroy', $operator));
    $this->delete(route('admin.journeys.destroy', $journey));

    expect(Operator::count() + Journey::count())->toBe(0);
});

test('only admins reach the marketplace records', function () {
    $this->get(route('admin.operators.index'))->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->get(route('admin.journeys.index'))->assertForbidden();
});

test('an occasion on the home page opens the form with its reason chosen', function (string $reason, string $chosen) {
    $this->get(route('quotes.create', ['reason' => $reason]))
        ->assertInertia(fn ($page) => $page->component('public/journey-form')->where('reason', $chosen));
})->with([
    'known' => ['wedding', 'wedding'],
    'unknown' => ['nonsense', ''],
]);
