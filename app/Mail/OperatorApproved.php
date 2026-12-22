<?php

namespace App\Mail;

use App\Models\Operator;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class OperatorApproved extends Mailable
{
    public function __construct(public Operator $operator) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'You are approved on '.config('app.name'));
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.operator-approved');
    }
}
