<x-mail::message>
Hello,

{{ $text }}

@foreach ($items as $item)
- {{ $item }}
@endforeach

@if ($url)
<x-mail::button :url="$url">
{{ $button }}
</x-mail::button>

If the button does not work, open this link: [{{ $url }}]({{ $url }})
@endif

Thank you,<br>
{{ config('app.name') }}
</x-mail::message>
