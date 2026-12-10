<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudySession;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SubjectController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->subjects()->latest()->get()
        );
    }

    public function show(Request $request, Subject $subject)
    {
        abort_unless($subject->user_id === $request->user()->id, 403);

        return response()->json($subject);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50',
            'lecturer' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:50',
            'progress' => 'nullable|integer|min:0|max:100',
        ]);

        $subject = $request->user()->subjects()->create([
            'name' => $data['name'],
            'code' => $data['code'] ?? null,
            'lecturer' => $data['lecturer'] ?? null,
            'color' => $data['color'] ?? null,
            'progress' => $data['progress'] ?? 0,
        ]);

        return response()->json($subject, 201);
    }

    public function update(Request $request, Subject $subject)
    {
        abort_unless($subject->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'code' => 'nullable|string|max:50',
            'lecturer' => 'nullable|string|max:255',
            'color' => 'nullable|string|max:50',
            'progress' => 'sometimes|required|integer|min:0|max:100',
        ]);

        $subject->update($data);

        return response()->json($subject->fresh());
    }

    public function destroy(Request $request, Subject $subject)
    {
        abort_unless($subject->user_id === $request->user()->id, 403);

        DB::transaction(function () use ($subject) {
            StudySession::where('subject_id', $subject->id)->update([
                'subject_id' => null,
            ]);

            $subject->delete();
        });

        return response()->json(['message' => 'Subject deleted']);
    }
}
