<?php

use App\Enums\DocumentType;
use App\Enums\OperatorStatus;
use App\Jobs\SendSms;
use App\Mail\Notice;
use App\Models\Journey;
use App\Models\Operator;
use App\Models\Quote;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    config(['services.google.maps_key' => null]);
    Storage::fake('local');
    Mail::fake();
    Queue::fake();
});

function newOperator(string $email = 'alex@example.com', array $extra = []): Operator
{
    return Operator::create([
        'company_name' => 'Northway Coaches', 'contact_name' => 'Alex Reed', 'email' => $email,
        'phone' => '020 7946 0000', 'fleet_size' => 6, 'base_postcode' => 'B1 1AA', ...$extra,
    ]);
}

function newJourney(array $extra = []): Journey
{
    return Journey::create([
        'trip_type' => 'one_way', 'pickup_address' => '10 High Street', 'pickup_postcode' => 'SW1A 1AA',
        'destination_address' => '1 Marine Parade', 'destination_postcode' => 'BN2 1TL',
        'departs_at' => now()->addWeek(), 'passengers' => 30, 'hand_luggage' => 0, 'medium_cases' => 0,
        'large_cases' => 0, 'reason' => 'education', 'name' => 'Sam Carter', 'email' => 'sam@example.com',
        'phone' => '07700 900123', 'notes' => 'Wheelchair space. Call 07700 900123 or sam@example.com', ...$extra,
    ]);
}

function newQuote(Journey $journey, Operator $operator, array $extra = []): Quote
{
    return $journey->quotes()->create(['operator_id' => $operator->id, 'price' => 450, ...$extra]);
}

function upload(Operator $operator, DocumentType $type, string $name = 'paper.pdf')
{
    return test()->post(
        route('operators.documents.store', [$operator->token, $type]),
        ['file' => UploadedFile::fake()->create($name, 50, 'application/pdf')],
    );
}

test('signing up emails the operator the documents link and tells the admin', function () {
    $this->post(route('operators.store'), [
        'company_name' => 'Northway Coaches', 'contact_name' => 'Alex Reed', 'email' => 'alex@example.com',
        'phone' => '020 7946 0000', 'fleet_size' => 6, 'base_postcode' => 'B1 1AA',
    ])->assertRedirect(route('operators.received'));

    $link = route('operators.documents', Operator::sole()->token);

    Mail::assertQueuedCount(2);
    Mail::assertQueued(Notice::class, fn (Notice $mail) => $mail->hasTo('alex@example.com')
        && $mail->url === $link && count($mail->items) === 6);
    Mail::assertQueued(Notice::class, fn (Notice $mail) => $mail->hasTo('info@coachhirehub.co.uk')
        && $mail->title === 'New operator has signed up');
    Queue::assertNothingPushed();
});

test('documents are sent once every required one is there', function () {
    $operator = newOperator();
    $send = route('operators.documents.send', $operator->token);

    foreach ([DocumentType::Company, DocumentType::Bank, DocumentType::Licence, DocumentType::Liability] as $type) {
        upload($operator, $type)->assertSessionHasNoErrors();
    }

    $this->post($send)->assertSessionHasErrors('send');
    Mail::assertNothingQueued();

    upload($operator, DocumentType::FleetInsurance);
    $this->post($send)->assertSessionHasNoErrors();
    $this->post($send);

    expect($operator->refresh()->documents_sent_at)->not->toBeNull();
    Mail::assertQueuedCount(2);
    Mail::assertQueued(Notice::class, fn (Notice $mail) => $mail->hasTo('info@coachhirehub.co.uk'));
    Mail::assertQueued(Notice::class, fn (Notice $mail) => $mail->hasTo('alex@example.com')
        && $mail->title === 'Thank you for submitting your documents');
});

test('a replaced document removes the old file and has to be sent again', function () {
    $operator = newOperator(extra: ['documents_sent_at' => now()]);

    upload($operator, DocumentType::Bank, 'old.pdf');
    $old = $operator->documents()->sole()->path;
    upload($operator, DocumentType::Bank, 'new.pdf');
    $document = $operator->documents()->sole();

    expect($document->name)->toBe('new.pdf')
        ->and($operator->refresh()->documents_sent_at)->toBeNull();
    Storage::disk('local')->assertMissing($old)->assertExists($document->path);
});

test('unsafe files, wrong links and decided operators are refused', function () {
    $operator = newOperator();

    $this->post(
        route('operators.documents.store', [$operator->token, DocumentType::Bank]),
        ['file' => UploadedFile::fake()->create('shell.php', 1, 'application/x-php')],
    )->assertSessionHasErrors('file');
    // A real PDF inside, but the admin would download it as a program.
    $this->post(
        route('operators.documents.store', [$operator->token, DocumentType::Bank]),
        ['file' => UploadedFile::fake()->createWithContent('paper.exe', "%PDF-1.4\n")],
    )->assertSessionHasErrors('file');
    $this->get(route('operators.documents', $operator->id))->assertNotFound();
    $this->post("/operator-documents/{$operator->token}/passport")->assertNotFound();

    $operator->update(['status' => OperatorStatus::Approved]);
    upload($operator, DocumentType::Bank)->assertForbidden();
    $this->get(route('operators.documents', $operator->token))->assertOk();
});

test('only the admin can open documents, and removing the operator deletes them', function () {
    $operator = newOperator();
    upload($operator, DocumentType::Bank, 'bank.pdf');
    $path = $operator->documents()->sole()->path;
    $url = route('admin.operators.documents.show', [$operator, DocumentType::Bank]);

    $this->get($url)->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->get($url)->assertForbidden();
    $this->actingAs(User::factory()->admin()->create())->get($url)->assertDownload('bank.pdf');
    $this->post(route('admin.operators.documents.request', $operator));
    Mail::assertQueued(Notice::class, fn (Notice $mail) => $mail->hasTo('alex@example.com'));

    $this->delete(route('admin.operators.destroy', $operator));
    Storage::disk('local')->assertMissing($path);
});

test('accepting a quote tells only that operator, and confirming tells the customer', function () {
    $journey = newJourney();
    $chosen = newQuote($journey, newOperator());
    $other = newQuote($journey, newOperator('other@example.com'));

    $this->post(route('jobs.confirm', $chosen->token))->assertForbidden();
    $this->post(route('bookings.accept', [$journey->token, $chosen->id]))->assertSessionHasNoErrors();
    $this->post(route('bookings.accept', [$journey->token, $other->id]))->assertSessionHasErrors('quote');

    $job = route('jobs.show', $chosen->token);
    Mail::assertQueuedCount(1);
    Mail::assertQueued(Notice::class, fn (Notice $mail) => $mail->hasTo('alex@example.com') && $mail->url === $job);
    Queue::assertPushed(SendSms::class, fn (SendSms $sms) => $sms->phone === '020 7946 0000' && str_contains($sms->text, $job));

    $this->post(route('jobs.confirm', $other->token))->assertForbidden();
    $this->post(route('jobs.confirm', $chosen->token));
    $this->post(route('jobs.confirm', $chosen->token));

    $booking = route('bookings.show', $journey->token);
    expect($chosen->refresh()->confirmed_at)->not->toBeNull();
    Mail::assertQueuedCount(2);
    Mail::assertQueued(Notice::class, fn (Notice $mail) => $mail->hasTo('sam@example.com') && $mail->url === $booking);
    Queue::assertPushed(SendSms::class, 2);
    Queue::assertPushed(SendSms::class, fn (SendSms $sms) => $sms->phone === '07700 900123' && strlen($sms->text) <= 160);
});

test('a customer without a phone number gets the email only', function () {
    $quote = newQuote(newJourney(['phone' => null]), newOperator(), ['accepted_at' => now()]);

    $this->post(route('jobs.confirm', $quote->token));

    Mail::assertQueuedCount(1);
    Queue::assertNothingPushed();
});

test('a quote from another journey or for a past date cannot be accepted', function () {
    $operator = newOperator();
    $quote = newQuote(newJourney(), $operator);
    $past = newJourney(['departs_at' => now()->subDay()]);

    $this->post(route('bookings.accept', [$past->token, $quote->id]))->assertNotFound();
    $this->post(route('bookings.accept', [$past->token, newQuote($past, $operator)->id]))->assertSessionHasErrors('quote');
});

test('neither page shows the other side who they are', function () {
    $journey = newJourney();
    $quote = newQuote($journey, newOperator(), ['note' => 'Ring 020 7946 0000']);

    $this->get(route('jobs.show', $quote->token))->assertOk()
        ->assertDontSee('900123')->assertDontSee('sam@example.com')->assertDontSee('Sam Carter')
        ->assertSee('Wheelchair space');
    $this->get(route('bookings.show', $journey->token))->assertOk()
        ->assertDontSee('Northway')->assertDontSee('7946');
    $this->get(route('bookings.show', $journey->id))->assertNotFound();
});

test('the admin adds quotes from approved operators only', function () {
    $this->actingAs(User::factory()->admin()->create());
    $journey = newJourney();
    $operator = newOperator();
    $url = route('admin.journeys.quotes.store', $journey);
    $input = ['operator_id' => $operator->id, 'price' => '450.50'];

    $this->post($url, $input)->assertSessionHasErrors('operator_id');
    $operator->update(['status' => OperatorStatus::Approved]);
    $this->post($url, $input)->assertSessionHasNoErrors();
    $this->post($url, $input)->assertSessionHasErrors('operator_id');

    $quote = Quote::sole();
    $this->get(route('admin.journeys.edit', $journey))->assertOk();
    $quote->update(['accepted_at' => now()]);
    $this->delete(route('admin.operators.destroy', $operator));
    expect(Operator::count())->toBe(1);

    $this->delete(route('admin.quotes.destroy', $quote));
    expect(Quote::count())->toBe(0);
});

test('a text goes to twilio in international form, and only when it is set up', function () {
    Http::fake();
    config(['services.twilio.sid' => null, 'services.twilio.token' => null]);
    (new SendSms('07700 900123', 'Hello'))->handle();
    Http::assertNothingSent();

    config(['services.twilio.sid' => 'test-sid', 'services.twilio.token' => 'test-token']);
    (new SendSms('07700 900123', 'Hello'))->handle();
    Http::assertSent(fn ($request) => $request['To'] === '+447700900123' && $request['From'] === 'CoachHire');

    expect(SendSms::international('+44 (0)20 7946 0000'))->toBe('+442079460000')
        ->and(SendSms::international('0044 20 7946 0000'))->toBe('+442079460000');
});

test('the email shows its list and link', function () {
    $html = (new Notice('Title', 'Some text', 'Open', 'https://example.com/x', ['First', 'Second']))->render();

    expect($html)->toContain('<li')->toContain('First')->toContain('https://example.com/x');
});
