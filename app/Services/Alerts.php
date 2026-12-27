<?php

namespace App\Services;

use App\Enums\DocumentType;
use App\Jobs\SendSms;
use App\Mail\Notice;
use App\Models\Operator;
use App\Models\Quote;
use Illuminate\Support\Facades\Mail;

/** Every automatic email and text message, with its wording. */
class Alerts
{
    public function operatorSignedUp(Operator $operator): void
    {
        $this->documentsLink($operator);

        $this->email(config('mail.admin_address'), new Notice(
            'New operator has signed up',
            'A new operator has just filled in the sign-up form on Coach Hire Hub.',
            'See the operator',
            route('admin.operators.edit', $operator),
        ));
    }

    public function documentsLink(Operator $operator): void
    {
        $this->email($operator->email, new Notice(
            'Please upload your documents',
            'Thank you for signing up with Coach Hire Hub. Please use the link below to upload these documents:',
            'Upload documents',
            route('operators.documents', $operator->token),
            array_map(
                fn (DocumentType $type) => $type->label().($type->isOptional() ? ' (optional)' : ''),
                DocumentType::cases(),
            ),
        ));
    }

    public function documentsSent(Operator $operator): void
    {
        $this->email(config('mail.admin_address'), new Notice(
            'Operator has sent their documents',
            'An operator has uploaded their documents. Please check the documents.',
            'Check the documents',
            route('admin.operators.edit', $operator),
        ));

        $this->email($operator->email, new Notice(
            'Thank you for submitting your documents',
            "Thank you for submitting your documents. Our team is reviewing them and we'll get back to you as soon as possible.",
        ));
    }

    public function jobOffered(Quote $quote): void
    {
        $url = route('jobs.show', $quote->token);

        $this->email($quote->operator->email, new Notice(
            'New job near you',
            'A customer needs a coach or minibus near you. Please open the link to see the job and send your quote.',
            'See the job',
            $url,
        ));
        $this->text($quote->operator->phone, "Coach Hire Hub: New job near you. See the job and send your quote here: {$url}");
    }

    /** Every quote is emailed. Only the first is also texted, as the link stays the same. */
    public function quoteReceived(Quote $quote): void
    {
        $url = route('bookings.show', $quote->journey->token);

        $this->email($quote->journey->email, new Notice(
            'You have a new quote',
            'An operator has sent you a quote. Please open the link to compare your quotes and accept the one that suits you.',
            'See your quotes',
            $url,
        ));

        if ($quote->journey->quotes()->whereNotNull('price')->count() === 1) {
            $this->text($quote->journey->phone, "Coach Hire Hub: You have a new quote. See and compare your quotes here: {$url}");
        }
    }

    /** Only the operator whose quote was accepted hears about it, and the admin. */
    public function quoteAccepted(Quote $quote): void
    {
        $url = route('jobs.show', $quote->token);

        $this->email($quote->operator->email, new Notice(
            'Your quote has been accepted',
            'Good news! The customer has accepted your quote. Please open the link to see the job and confirm the booking.',
            'Confirm the booking',
            $url,
        ));
        $this->text($quote->operator->phone, "Coach Hire Hub: Your quote has been accepted. Please confirm the booking here: {$url}");

        $this->email(config('mail.admin_address'), new Notice(
            'A customer has accepted a quote',
            'A customer has accepted a quote. The operator has been asked to confirm the booking.',
            'See the journey',
            route('admin.journeys.edit', $quote->journey_id),
        ));
    }

    public function bookingConfirmed(Quote $quote): void
    {
        $url = route('bookings.show', $quote->journey->token);

        $this->email($quote->journey->email, new Notice(
            'Your booking is confirmed',
            'Good news! The operator has confirmed your booking. Please open the link to see your booking.',
            'See your booking',
            $url,
        ));
        // Plain characters only: a long dash would double the price of the text.
        $this->text($quote->journey->phone, "Coach Hire Hub: Good news - your booking is confirmed. You can see your booking here: {$url}");
    }

    /** A mail or SMS problem is reported but never stops the visitor. */
    private function email(string $address, Notice $notice): void
    {
        rescue(fn () => Mail::to($address)->queue($notice));
    }

    private function text(?string $phone, string $text): void
    {
        if (filled($phone)) {
            rescue(fn () => dispatch(new SendSms($phone, $text)));
        }
    }
}
