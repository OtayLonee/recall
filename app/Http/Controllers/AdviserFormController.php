<?php

namespace App\Http\Controllers;

use App\Jobs\SendAdviserRequestEmail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AdviserFormController extends Controller
{
    private function disk()
    {
        return Storage::disk(config('filesystems.default'));
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages([
            'form' => $message
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | EMAIL NOTIFICATION SYSTEM
    |--------------------------------------------------------------------------
    */

    private function notifyRequest(
        int $requestId,
        string $event
    ): bool
    {
        try {

            $record = DB::table('adviser_requests as r')
                ->join(
                    'projects as p',
                    'p.id',
                    '=',
                    'r.project_id'
                )
                ->join(
                    'users as a',
                    'a.id',
                    '=',
                    'r.adviser_id'
                )
                ->join(
                    'users as s',
                    's.id',
                    '=',
                    'p.leader_id'
                )
                ->where('r.id', $requestId)
                ->select(
                    'r.id',
                    'p.title as project_title',
                    'a.name as adviser_name',
                    'a.email as adviser_email',
                    's.name as student_name',
                    's.email as student_email'
                )
                ->first();

            if (!$record) {
                return false;
            }

            if ($event === 'requested') {

                $recipientEmail = $record->adviser_email;
                $recipientName = $record->adviser_name;

            } else {

                $recipientEmail = $record->student_email;
                $recipientName = $record->student_name;

            }

            if (
                !filter_var(
                    $recipientEmail,
                    FILTER_VALIDATE_EMAIL
                ) ||
                str_ends_with(
                    strtolower($recipientEmail),
                    '.test'
                )
            ) {

                Log::warning(
                    'ReCall notification skipped: invalid or demo email.',
                    [
                        'request_id' => $requestId
                    ]
                );

                return false;
            }

            $job = new SendAdviserRequestEmail(
                $recipientEmail,
                $recipientName,
                $record->project_title,
                $record->adviser_name,
                $event,
                $requestId
            );

            Bus::dispatch(
                $job
                    ->onConnection(config('queue.default'))
                    ->onQueue('recall-mails')
            );

            return true;

        } catch (\Throwable $e) {

            report($e);

            return false;
        }
    }

    private function notificationMessage(
        string $message,
        bool $queued
    ): string
    {
        if ($queued) {
            return $message .
                ' Email notification has been queued.';
        }

        return $message .
            ' However, the email notification could not be queued.';
    }

    /*
    |--------------------------------------------------------------------------
    | ADVISER REQUEST FORMS
    |--------------------------------------------------------------------------
    */

    public function index(Request $request)
    {
        $user = $request->user();

        abort_unless(
            in_array(
                $user->role,
                ['student', 'adviser'],
                true
            ),
            403
        );

        $projects = collect();
        $advisers = collect();

        $query = DB::table('adviser_requests as r')
            ->join(
                'projects as p',
                'p.id',
                '=',
                'r.project_id'
            )
            ->join(
                'users as a',
                'a.id',
                '=',
                'r.adviser_id'
            )
            ->leftJoin(
                'adviser_request_forms as f',
                'f.adviser_request_id',
                '=',
                'r.id'
            )
            ->select(
                'r.*',
                'p.title',
                'p.leader_id',
                'a.name as adviser_name',
                'f.original_filename',
                'f.original_file_path',
                'f.manuscript_filename',
                'f.manuscript_file_path',
                'f.signed_file_path',
                'f.signer_name',
                'f.signed_at'
            );

        if ($user->role === 'student') {

            $ids = DB::table('project_members')
                ->where('user_id', $user->id)
                ->pluck('project_id');

            $projects = DB::table('projects')
                ->whereIn('id', $ids)
                ->get();

            $query->whereIn('r.project_id', $ids);

            $advisers = DB::table('users')
                ->where('role', 'adviser')
                ->orderBy('name')
                ->get(['id', 'name']);

        } else {

            $query->where(
                'r.adviser_id',
                $user->id
            );
        }

        $records = $query
            ->orderByDesc('r.id')
            ->get();

        return view(
            'adviser-forms',
            compact(
                'user',
                'projects',
                'advisers',
                'records'
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | PDF VALIDATION
    |--------------------------------------------------------------------------
    */

    private function pdfBytes(
        Request $request,
        string $field
    ): string
    {
        $labels = [

            'pdf' =>
                'Official Adviser Request Form',

            'manuscript' =>
                'Capstone Manuscript or Outline',

            'signed_pdf' =>
                'Signed Adviser Request Form'

        ];

        $label = $labels[$field] ?? 'PDF document';

        $request->validate([

            $field =>
                'required|file|mimes:pdf|max:51200'

        ], [

            $field . '.required' =>
                $label . ' is required.',

            $field . '.file' =>
                $label . ' must be a valid file.',

            $field . '.mimes' =>
                $label . ' must be a PDF file.',

            $field . '.max' =>
                $label . ' must not exceed 50 MB.'

        ]);

        $bytes = file_get_contents(
            $request->file($field)->getRealPath()
        );

        if (
            $bytes === false ||
            strpos(
                substr($bytes, 0, 1024),
                '%PDF-'
            ) === false
        ) {

            $this->fail(
                'Please upload a valid PDF file for '
                . $label
                . '.'
            );
        }

        return $bytes;
    }

    /*
    |--------------------------------------------------------------------------
    | STORE ORIGINAL ADVISER REQUEST FORM
    |--------------------------------------------------------------------------
    */

    private function checkedUpload(
        Request $request
    ): array
    {
        $bytes = $this->pdfBytes(
            $request,
            'pdf'
        );

        $file = $request->file('pdf');

        $path = 'adviser-forms/originals/'
            . Str::uuid()
            . '.pdf';

        abort_unless(
            $this->disk()->put($path, $bytes),
            500,
            'Could not store the Adviser Request Form.'
        );

        return [

            'original_filename' => Str::limit(
                basename(
                    $file->getClientOriginalName()
                ),
                240,
                ''
            ),

            'original_file_path' => $path,

            'original_sha256' => hash(
                'sha256',
                $bytes
            ),

            'created_at' => now(),

            'updated_at' => now()

        ];
    }

    /*
    |--------------------------------------------------------------------------
    | STORE CAPSTONE MANUSCRIPT OR OUTLINE
    |--------------------------------------------------------------------------
    */

    private function checkedManuscript(
        Request $request
    ): array
    {
        $bytes = $this->pdfBytes(
            $request,
            'manuscript'
        );

        $file = $request->file('manuscript');

        $path = 'adviser-forms/manuscripts/'
            . Str::uuid()
            . '.pdf';

        abort_unless(
            $this->disk()->put($path, $bytes),
            500,
            'Could not store the Capstone Manuscript or Outline.'
        );

        return [

            'manuscript_filename' => Str::limit(
                basename(
                    $file->getClientOriginalName()
                ),
                240,
                ''
            ),

            'manuscript_file_path' => $path,

            'manuscript_sha256' => hash(
                'sha256',
                $bytes
            )

        ];
    }

    /*
    |--------------------------------------------------------------------------
    | SUBMIT ADVISER REQUEST
    |--------------------------------------------------------------------------
    */

    public function store(Request $request)
    {
        $user = $request->user();

        abort_unless(
            $user->role === 'student',
            403
        );

        $data = $request->validate([

            'project_id' =>
                'required|integer',

            'adviser_id' =>
                'required|integer',

            'pdf' =>
                'required|file|mimes:pdf|max:51200',

            'manuscript' =>
                'required|file|mimes:pdf|max:51200'

        ], [

            'project_id.required' =>
                'Please select your capstone group.',

            'adviser_id.required' =>
                'Please select a faculty adviser.',

            'pdf.required' =>
                'The Official Adviser Request Form is required.',

            'pdf.mimes' =>
                'The Adviser Request Form must be a PDF file.',

            'pdf.max' =>
                'The Adviser Request Form must not exceed 50 MB.',

            'manuscript.required' =>
                'The Capstone Manuscript or Outline is required.',

            'manuscript.mimes' =>
                'The Capstone Manuscript or Outline must be a PDF file.',

            'manuscript.max' =>
                'The Capstone Manuscript or Outline must not exceed 50 MB.'

        ]);

        abort_unless(
            DB::table('projects')
                ->where('id', $data['project_id'])
                ->where('leader_id', $user->id)
                ->exists(),
            403
        );

        abort_unless(
            DB::table('users')
                ->where('id', $data['adviser_id'])
                ->where('role', 'adviser')
                ->exists(),
            422
        );

        $form = null;
        $manuscript = null;

        try {

            $form = $this->checkedUpload(
                $request
            );

            $manuscript = $this->checkedManuscript(
                $request
            );

            if (
                hash_equals(
                    $form['original_sha256'],
                    $manuscript['manuscript_sha256']
                )
            ) {

                $this->fail(
                    'Please upload two different documents: the Adviser Request Form and the Capstone Manuscript or Outline.'
                );
            }

            $requestId = DB::transaction(
                function () use (
                    $data,
                    $form,
                    $manuscript,
                    $user
                ) {

                    $project = DB::table('projects')
                        ->lockForUpdate()
                        ->find($data['project_id']);

                    abort_unless(
                        $project &&
                        $project->leader_id == $user->id,
                        403
                    );

                    $pending = DB::table('adviser_requests')
                        ->where(
                            'project_id',
                            $project->id
                        )
                        ->where('status', 'pending')
                        ->exists();

                    if ($project->adviser_id || $pending) {

                        $this->fail(
                            'This group already has an assigned adviser or pending request.'
                        );
                    }

                    $id = DB::table('adviser_requests')
                        ->insertGetId([

                            'project_id' => $project->id,

                            'adviser_id' => $data['adviser_id'],

                            'status' => 'pending',

                            'created_at' => now(),

                            'updated_at' => now()

                        ]);

                    DB::table('adviser_request_forms')
                        ->insert(
                            $form +
                            $manuscript +
                            [
                                'adviser_request_id' => $id
                            ]
                        );

                    return $id;
                }
            );

        } catch (\Throwable $e) {

            if ($form) {

                $this->disk()->delete(
                    $form['original_file_path']
                );
            }

            if ($manuscript) {

                $this->disk()->delete(
                    $manuscript['manuscript_file_path']
                );
            }

            throw $e;
        }

        /*
        | Send notification to the adviser
        | after successful request submission.
        */

        $queued = $this->notifyRequest(
            $requestId,
            'requested'
        );

        return redirect()
            ->route('adviser-forms.index')
            ->with(
                'success',
                $this->notificationMessage(
                    'Adviser request and both required documents submitted successfully.',
                    $queued
                )
            );
    }

    /*
    |--------------------------------------------------------------------------
    | AUTHORIZED DOCUMENT ACCESS
    |--------------------------------------------------------------------------
    */

    private function record(
        Request $request,
        int $id
    ) {
        $row = DB::table('adviser_requests')
            ->find($id);

        abort_unless($row, 404);

        $user = $request->user();

        $allowed =
            $user->role === 'adviser' &&
            $row->adviser_id == $user->id;

        if ($user->role === 'student') {

            $allowed = DB::table('project_members')
                ->where(
                    'project_id',
                    $row->project_id
                )
                ->where(
                    'user_id',
                    $user->id
                )
                ->exists();
        }

        abort_unless($allowed, 403);

        return $row;
    }

    /*
    |--------------------------------------------------------------------------
    | ATTACH MISSING REQUIRED DOCUMENTS
    |--------------------------------------------------------------------------
    */

    public function attach(
        Request $request,
        int $id
    ) {
        $row = $this->record($request, $id);

        $user = $request->user();

        abort_unless(
            $user->role === 'student' &&
            DB::table('projects')
                ->where('id', $row->project_id)
                ->where('leader_id', $user->id)
                ->exists(),
            403
        );

        $uploadedPaths = [];

        try {

            DB::transaction(function () use (
                $row,
                $user,
                $request,
                &$uploadedPaths
            ) {

                $project = DB::table('projects')
                    ->lockForUpdate()
                    ->find($row->project_id);

                $current = DB::table('adviser_requests')
                    ->lockForUpdate()
                    ->find($row->id);

                abort_unless(
                    $project &&
                    $project->leader_id == $user->id &&
                    !$project->adviser_id &&
                    $current &&
                    $current->status === 'pending',
                    409
                );

                $existing = DB::table('adviser_request_forms')
                    ->where(
                        'adviser_request_id',
                        $row->id
                    )
                    ->lockForUpdate()
                    ->first();

                $changes = [];

                if (!$existing?->original_file_path) {

                    $original = $this->checkedUpload(
                        $request
                    );

                    $uploadedPaths[] =
                        $original['original_file_path'];

                    $changes = array_merge(
                        $changes,
                        $original
                    );
                }

                if (!$existing?->manuscript_file_path) {

                    $manuscript = $this->checkedManuscript(
                        $request
                    );

                    $uploadedPaths[] =
                        $manuscript['manuscript_file_path'];

                    $changes = array_merge(
                        $changes,
                        $manuscript
                    );
                }

                if (empty($changes)) {

                    $this->fail(
                        'Both required documents are already attached.'
                    );
                }

                $originalHash =
                    $changes['original_sha256']
                    ?? $existing?->original_sha256;

                $manuscriptHash =
                    $changes['manuscript_sha256']
                    ?? $existing?->manuscript_sha256;

                if (
                    $originalHash &&
                    $manuscriptHash &&
                    hash_equals(
                        $originalHash,
                        $manuscriptHash
                    )
                ) {

                    $this->fail(
                        'The Adviser Request Form and Capstone Manuscript or Outline must be different documents.'
                    );
                }

                $changes['updated_at'] = now();

                if ($existing) {

                    unset($changes['created_at']);

                    DB::table('adviser_request_forms')
                        ->where('id', $existing->id)
                        ->update($changes);

                } else {

                    $changes['adviser_request_id'] =
                        $row->id;

                    $changes['created_at'] = now();

                    DB::table('adviser_request_forms')
                        ->insert($changes);
                }
            });

        } catch (\Throwable $e) {

            foreach ($uploadedPaths as $path) {

                $this->disk()->delete($path);
            }

            throw $e;
        }

        $queued = $this->notifyRequest(
            $row->id,
            'requested'
        );

        return back()->with(
            'success',
            $this->notificationMessage(
                'Required documents attached successfully.',
                $queued
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | VIEW AND DOWNLOAD PDF DOCUMENTS
    |--------------------------------------------------------------------------
    */

    public function download(
        Request $request,
        int $id,
        string $version
    ) {
        $row = $this->record($request, $id);

        abort_unless(
            in_array(
                $version,
                [
                    'original',
                    'signed',
                    'manuscript'
                ],
                true
            ),
            404
        );

        $form = DB::table('adviser_request_forms')
            ->where('adviser_request_id', $id)
            ->first();

        $path = $form?->{$version . '_file_path'};

        abort_unless(
            $path &&
            $this->disk()->exists($path),
            404
        );

        abort_if(
            $version === 'signed' &&
            $row->status !== 'accepted',
            404
        );

        $headers = [

            'Content-Type' =>
                'application/pdf',

            'Cache-Control' =>
                'private, no-store',

            'X-Content-Type-Options' =>
                'nosniff'

        ];

        $filename = 'adviser-request-'
            . $id
            . '-'
            . $version
            . '.pdf';

        if ($request->boolean('preview')) {

            return $this->disk()->response(
                $path,
                $filename,
                $headers + [

                    'Content-Disposition' =>
                        'inline; filename="'
                        . $filename
                        . '"',

                    'X-Frame-Options' =>
                        'SAMEORIGIN'

                ]
            );
        }

        return $this->disk()->download(
            $path,
            $filename,
            $headers
        );
    }

    /*
    |--------------------------------------------------------------------------
    | REVIEW ADVISER REQUEST
    |--------------------------------------------------------------------------
    */

    public function review(
        Request $request,
        int $id
    ) {
        $row = $this->record($request, $id);

        abort_unless(
            $request->user()->role === 'adviser' &&
            $row->status === 'pending',
            403
        );

        $form = DB::table('adviser_request_forms')
            ->where(
                'adviser_request_id',
                $id
            )
            ->first();

        abort_unless(
            $form,
            404,
            'The student must attach the required documents first.'
        );

        $project = DB::table('projects')
            ->find($row->project_id);

        abort_unless($project, 404);

        return view(
            'adviser-form-sign',
            compact(
                'row',
                'form',
                'project'
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | DECLINE ADVISER REQUEST
    |--------------------------------------------------------------------------
    */

    public function decline(
        Request $request,
        int $id
    ) {
        $row = $this->record($request, $id);

        abort_unless(
            $request->user()->role === 'adviser',
            403
        );

        DB::transaction(function () use (
            $row,
            $request
        ) {

            DB::table('projects')
                ->lockForUpdate()
                ->find($row->project_id);

            $current = DB::table('adviser_requests')
                ->lockForUpdate()
                ->find($row->id);

            abort_unless(
                $current &&
                $current->adviser_id ==
                    $request->user()->id &&
                $current->status === 'pending',
                409
            );

            DB::table('adviser_requests')
                ->where('id', $row->id)
                ->update([

                    'status' => 'declined',

                    'updated_at' => now()

                ]);
        });

        /*
        | Send declined notification to the student.
        */

        $queued = $this->notifyRequest(
            $row->id,
            'declined'
        );

        return redirect()
            ->route('adviser-forms.index')
            ->with(
                'success',
                $this->notificationMessage(
                    'Adviser request declined.',
                    $queued
                )
            );
    }

    /*
    |--------------------------------------------------------------------------
    | UPLOAD SIGNED PDF AND APPROVE REQUEST
    |--------------------------------------------------------------------------
    */

    public function sign(
        Request $request,
        int $id
    ) {
        $row = $this->record($request, $id);

        $user = $request->user();

        abort_unless(
            $user->role === 'adviser' &&
            $row->status === 'pending',
            403
        );

        $data = $request->validate([

            'consent' =>
                'required|accepted',

            'original_hash' => [

                'required',

                'string',

                'regex:/\A[0-9a-f]{64}\z/'

            ]

        ]);

        $bytes = $this->pdfBytes(
            $request,
            'signed_pdf'
        );

        $signedHash = hash(
            'sha256',
            $bytes
        );

        $signedPath = 'adviser-forms/signed/'
            . Str::uuid()
            . '.pdf';

        try {

            DB::transaction(function () use (
                $row,
                $user,
                $data,
                $bytes,
                $signedHash,
                $signedPath
            ) {

                $project = DB::table('projects')
                    ->lockForUpdate()
                    ->find($row->project_id);

                $current = DB::table('adviser_requests')
                    ->lockForUpdate()
                    ->find($row->id);

                abort_unless(
                    $project &&
                    !$project->adviser_id &&
                    $current &&
                    $current->adviser_id == $user->id &&
                    $current->status === 'pending',
                    409
                );

                $form = DB::table('adviser_request_forms')
                    ->where(
                        'adviser_request_id',
                        $row->id
                    )
                    ->lockForUpdate()
                    ->first();

                abort_unless(
                    $form &&
                    !$form->signed_file_path,
                    409
                );

                /*
                | Require both original student documents.
                */

                if (
                    !$form->original_file_path ||
                    !$this->disk()->exists(
                        $form->original_file_path
                    )
                ) {

                    $this->fail(
                        'The Official Adviser Request Form is missing.'
                    );
                }

                if (
                    !$form->manuscript_file_path ||
                    !$this->disk()->exists(
                        $form->manuscript_file_path
                    )
                ) {

                    $this->fail(
                        'The student must submit the Capstone Manuscript or Outline before approval.'
                    );
                }

                /*
                | Verify the original PDF integrity.
                */

                $originalBytes = $this->disk()->get(
                    $form->original_file_path
                );

                abort_unless(
                    $originalBytes !== null &&
                    hash_equals(
                        $form->original_sha256,
                        $data['original_hash']
                    ) &&
                    hash_equals(
                        $form->original_sha256,
                        hash(
                            'sha256',
                            $originalBytes
                        )
                    ),
                    409,
                    'The original PDF is missing or has changed.'
                );

                /*
                | Verify the manuscript integrity.
                */

                $manuscriptBytes = $this->disk()->get(
                    $form->manuscript_file_path
                );

                abort_unless(
                    $manuscriptBytes !== null &&
                    $form->manuscript_sha256 &&
                    hash_equals(
                        $form->manuscript_sha256,
                        hash(
                            'sha256',
                            $manuscriptBytes
                        )
                    ),
                    409,
                    'The manuscript is missing or has changed.'
                );

                /*
                | Reject unchanged original PDF.
                */

                if (
                    hash_equals(
                        $form->original_sha256,
                        $signedHash
                    )
                ) {

                    $this->fail(
                        'The uploaded PDF is identical to the original. Please upload the signed copy.'
                    );
                }

                /*
                | Reject the manuscript as a signed request form.
                */

                if (
                    hash_equals(
                        $form->manuscript_sha256,
                        $signedHash
                    )
                ) {

                    $this->fail(
                        'Please upload the signed Adviser Request Form, not the manuscript.'
                    );
                }

                /*
                | Save signed PDF.
                */

                abort_unless(
                    $this->disk()->put(
                        $signedPath,
                        $bytes
                    ),
                    500,
                    'Could not save the signed PDF.'
                );

                /*
                | Save signing information.
                */

                DB::table('adviser_request_forms')
                    ->where('id', $form->id)
                    ->update([

                        'signed_file_path' =>
                            $signedPath,

                        'signed_sha256' =>
                            $signedHash,

                        'signed_by' =>
                            $user->id,

                        'signer_name' =>
                            $user->name,

                        'signed_at' =>
                            now(),

                        'signature_consent_at' =>
                            now(),

                        'updated_at' =>
                            now()

                    ]);

                /*
                | Approve request.
                */

                DB::table('adviser_requests')
                    ->where('id', $row->id)
                    ->update([

                        'status' => 'accepted',

                        'updated_at' => now()

                    ]);

                /*
                | Assign adviser to capstone group.
                */

                DB::table('projects')
                    ->where('id', $project->id)
                    ->update([

                        'adviser_id' => $user->id,

                        'updated_at' => now()

                    ]);
            });

        } catch (\Throwable $e) {

            $this->disk()->delete($signedPath);

            throw $e;
        }

        /*
        | AUTOMATIC APPROVAL EMAIL
        |
        | Notify the student after successful approval.
        */

        $queued = $this->notifyRequest(
            $row->id,
            'accepted'
        );

        return redirect()
            ->route('adviser-forms.index')
            ->with(
                'success',
                $this->notificationMessage(
                    'Signed PDF uploaded and adviser request approved successfully.',
                    $queued
                )
            );
    }
}
