<?php

namespace App\Http\Controllers\Admin;

use App\Enums\DocumentType;
use App\Enums\OperatorStatus;
use App\Http\Controllers\Controller;
use App\Mail\OperatorApproved;
use App\Models\Operator;
use App\Rules\UkPostcode;
use App\Services\Alerts;
use App\Services\JobInvites;
use App\Services\PostcodeLookup;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OperatorController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->enum('status', OperatorStatus::class);
        $search = $request->string('search')->trim()->value();

        $counts = Operator::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('admin/operators/index', [
            'operators' => Operator::query()
                ->when($status, fn (Builder $query) => $query->where('status', $status))
                ->when($search !== '', fn (Builder $query) => $query->where(
                    fn (Builder $query) => $query->whereLike('company_name', "%{$search}%")
                        ->orWhereLike('email', "%{$search}%")
                ))
                ->latest()->latest('id')
                ->paginate(15)
                ->withQueryString(),
            'status' => $status?->value,
            'search' => $search,
            'counts' => [
                'all' => (int) $counts->sum(),
                ...collect(OperatorStatus::cases())->mapWithKeys(fn (OperatorStatus $case) => [$case->value => (int) ($counts[$case->value] ?? 0)])->all(),
            ],
        ]);
    }

    public function edit(Operator $operator): Response
    {
        return Inertia::render('admin/operators/edit', [
            'operator' => $operator,
            'documents' => $operator->documentList(),
        ]);
    }

    public function update(Request $request, Operator $operator, JobInvites $invites): RedirectResponse
    {
        $data = $request->validate([
            'company_name' => ['required', 'string', 'max:150'],
            'contact_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', Rule::unique('operators')->ignore($operator)],
            'phone' => ['required', 'string', 'max:30'],
            'fleet_size' => ['required', 'integer', 'min:1', 'max:2000'],
            'about' => ['nullable', 'string', 'max:2000'],
            'base_postcode' => ['nullable', 'string', 'max:10', new UkPostcode],
            'admin_notes' => ['nullable', 'string', 'max:5000'],
        ]);

        if (filled($data['base_postcode'] ?? null)) {
            $data['base_postcode'] = PostcodeLookup::normalise($data['base_postcode']);
            $data = [...$data, ...$invites->position($data['base_postcode'])];
        }

        $operator->update($data);

        return $this->done('Operator saved.');
    }

    /** Emails the operator the link to their documents page again. */
    public function requestDocuments(Operator $operator, Alerts $alerts): RedirectResponse
    {
        $alerts->documentsLink($operator);

        return $this->done('The documents link is on its way to the operator.');
    }

    public function document(Operator $operator, DocumentType $type): StreamedResponse
    {
        $document = $operator->documents()->where('type', $type)->firstOrFail();

        return Storage::disk('local')->download($document->path, $document->name);
    }

    /** Approves the operator and emails them once, on the change to approved. */
    public function approve(Operator $operator): RedirectResponse
    {
        if ($operator->status === OperatorStatus::Approved) {
            return $this->done('This operator is already approved.');
        }

        $operator->update(['status' => OperatorStatus::Approved, 'approved_at' => now()]);

        $sent = rescue(function () use ($operator): bool {
            Mail::to($operator->email)->send(new OperatorApproved($operator));

            return true;
        }, false);

        return $sent
            ? $this->done('Operator approved and emailed.')
            : $this->done('Approved, but the email could not be sent. Check the mail settings.', 'error');
    }

    public function reject(Operator $operator): RedirectResponse
    {
        $operator->update(['status' => OperatorStatus::Rejected, 'approved_at' => null]);

        return $this->done('Operator rejected.');
    }

    public function destroy(Operator $operator): RedirectResponse
    {
        if ($operator->quotes()->whereNotNull('accepted_at')->exists()) {
            return $this->done('This operator has an accepted booking, so it cannot be removed.', 'error');
        }

        $operator->delete();
        Storage::disk('local')->deleteDirectory("operator-documents/{$operator->id}");

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Operator removed.']);

        return to_route('admin.operators.index');
    }

    private function done(string $message, string $type = 'success'): RedirectResponse
    {
        Inertia::flash('toast', ['type' => $type, 'message' => $message]);

        return back();
    }
}
