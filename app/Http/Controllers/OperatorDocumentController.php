<?php

namespace App\Http\Controllers;

use App\Enums\DocumentType;
use App\Enums\OperatorStatus;
use App\Models\Operator;
use App\Services\Alerts;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** The page behind the link in the sign-up email. The token in the link is the only key. */
class OperatorDocumentController extends Controller
{
    public function show(Operator $operator): Response
    {
        return Inertia::render('public/operator-documents', [
            'token' => $operator->token,
            'company' => $operator->company_name,
            'documents' => $operator->documentList(),
            'sent' => $operator->documents_sent_at !== null,
            'open' => $operator->status === OperatorStatus::Pending,
        ]);
    }

    public function store(Request $request, Operator $operator, DocumentType $type): RedirectResponse
    {
        $this->ensureOpen($operator);

        // mimes looks at the content, extensions at the name the admin will download.
        $types = 'pdf,jpg,jpeg,png,doc,docx';
        $request->validate(
            ['file' => ['required', 'file', "mimes:{$types}", "extensions:{$types}", 'max:10240']],
            [
                'file.extensions' => 'Please choose a PDF, Word, JPG or PNG file.',
                'file.mimes' => 'Please choose a PDF, Word, JPG or PNG file.',
                'file.max' => 'This file is too big. The limit is 10 MB.',
                'file.uploaded' => 'This file could not be uploaded. The limit is 10 MB.',
            ],
        );

        $file = $request->file('file');
        $path = $file->store("operator-documents/{$operator->id}", 'local');
        abort_if($path === false, 500);

        $old = $operator->documents()->firstWhere('type', $type)?->path;
        $operator->documents()->updateOrCreate(
            ['type' => $type],
            ['name' => mb_substr($file->getClientOriginalName(), -200), 'path' => $path],
        );

        if ($old !== null) {
            Storage::disk('local')->delete($old);
        }

        // A changed file has to be sent, and checked, again.
        $operator->update(['documents_sent_at' => null]);

        return back();
    }

    public function send(Operator $operator, Alerts $alerts): RedirectResponse
    {
        $this->ensureOpen($operator);

        foreach ($operator->documentList() as $document) {
            if (! $document['optional'] && $document['file'] === null) {
                throw ValidationException::withMessages(['send' => 'Please add every document that is not optional.']);
            }
        }

        // Only the click that makes the change sends the emails.
        $changed = Operator::query()->whereKey($operator->id)->whereNull('documents_sent_at')
            ->update(['documents_sent_at' => now()]);

        if ($changed === 1) {
            $alerts->documentsSent($operator);
        }

        return back();
    }

    /** Once approved or rejected, the link can no longer change bank details or papers. */
    private function ensureOpen(Operator $operator): void
    {
        abort_unless($operator->status === OperatorStatus::Pending, 403);
    }
}
