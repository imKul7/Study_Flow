<?php

namespace App\Http\Controllers;

use App\Models\StudySession;
use Illuminate\Http\Request;

class StudySessionController extends Controller
{
    public function index(Request $request)
    {
        $sessions = StudySession::where('user_id', $request->user()->id)
            ->with('subject')
            ->latest()
            ->get();

        return response()->json($sessions);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'subject_id' => 'nullable|exists:subjects,id',
            'title' => 'required|string|max:255',
            'focus_time' => 'required|integer|min:1|max:240',
            'break_time' => 'nullable|integer|min:0|max:120',
            'duration' => 'required|integer|min:1|max:1000',
            'status' => 'nullable|string|max:50',
        ]);

        if (!empty($validated['subject_id'])) {
            $subjectBelongsToUser = $request->user()
                ->subjects()
                ->where('id', $validated['subject_id'])
                ->exists();

            abort_unless($subjectBelongsToUser, 403);
        }

        $session = StudySession::create([
            'user_id' => $request->user()->id,
            'subject_id' => $validated['subject_id'] ?? null,
            'title' => $validated['title'],
            'focus_time' => $validated['focus_time'],
            'break_time' => $validated['break_time'] ?? 5,
            'duration' => $validated['duration'],
            'status' => $validated['status'] ?? 'completed',
        ]);

        return response()->json([
            'message' => 'Sesi fokus berhasil disimpan',
            'data' => $session->load('subject'),
        ], 201);
    }

    public function show(Request $request, StudySession $studySession)
    {
        abort_unless($studySession->user_id === $request->user()->id, 403);

        return response()->json($studySession->load('subject'));
    }

    public function update(Request $request, StudySession $studySession)
    {
        abort_unless($studySession->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'subject_id' => 'nullable|exists:subjects,id',
            'title' => 'sometimes|required|string|max:255',
            'focus_time' => 'sometimes|required|integer|min:1|max:240',
            'break_time' => 'nullable|integer|min:0|max:120',
            'duration' => 'sometimes|required|integer|min:1|max:1000',
            'status' => 'nullable|string|max:50',
        ]);

        if (!empty($validated['subject_id'])) {
            $subjectBelongsToUser = $request->user()
                ->subjects()
                ->where('id', $validated['subject_id'])
                ->exists();

            abort_unless($subjectBelongsToUser, 403);
        }

        $studySession->update($validated);

        return response()->json([
            'message' => 'Sesi fokus berhasil diupdate',
            'data' => $studySession->load('subject'),
        ]);
    }

    public function destroy(Request $request, StudySession $studySession)
    {
        abort_unless($studySession->user_id === $request->user()->id, 403);

        $studySession->delete();

        return response()->json([
            'message' => 'Sesi fokus berhasil dihapus',
        ]);
    }
}