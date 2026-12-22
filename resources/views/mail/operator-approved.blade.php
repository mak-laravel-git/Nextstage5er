<x-mail::message>
# You are approved

Hello {{ $operator->contact_name }},

{{ $operator->company_name }} is now approved on {{ config('app.name') }}. We will send you journey requests as they come in.

Thank you,<br>
{{ config('app.name') }}
</x-mail::message>
