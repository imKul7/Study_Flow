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
            ->get()
            ->map(function ($session) {
                return $this->formatSession($session);
            });

        return response()->json($sessions);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'subject_id' => ['nullable', 'exists:mata_kuliah,id'],
            'title' => ['required', 'string', 'max:255'],
            'focus_time' => ['nullable', 'integer', 'min:1', 'max:240'],
            'break_time' => ['nullable', 'integer', 'min:0', 'max:120'],
            'duration' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'status' => ['nullable', 'string', 'max:50'],
        ]);

        if (!empty($validated['subject_id'])) {
            $subjectBelongsToUser = $request->user()
                ->subjects()
                ->where('id', $validated['subject_id'])
                ->exists();

            if (!$subjectBelongsToUser) {
                return response()->json([
                    'message' => 'Mata kuliah tidak ditemukan atau bukan milik pengguna ini.',
                ], 403);
            }
        }

        $focusTime = $validated['focus_time']
            ?? $validated['duration']
            ?? 25;

        $duration = $validated['duration']
            ?? $focusTime;

        $status = $this->normalizeStatus($validated['status'] ?? 'completed');
        $now = now();

        $session = StudySession::create([
            'user_id' => $request->user()->id,
            'subject_id' => $validated['subject_id'] ?? null,
            'title' => $validated['title'],
            'focus_time' => $focusTime,
            'break_time' => $validated['break_time'] ?? 5,
            'duration' => $duration,
            'status' => $status,
            'started_at' => $now,
            'ended_at' => $status === 'completed' ? $now : null,
        ]);

        return response()->json([
            'message' => 'Sesi fokus berhasil disimpan',
            'data' => $this->formatSession($session->load('subject')),
        ], 201);
    }

    public function show(Request $request, StudySession $studySession)
    {
        if ($studySession->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Sesi fokus tidak ditemukan atau bukan milik pengguna ini.',
            ], 404);
        }

        return response()->json(
            $this->formatSession($studySession->load('subject'))
        );
    }

    public function update(Request $request, StudySession $studySession)
    {
        if ($studySession->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Sesi fokus tidak ditemukan atau bukan milik pengguna ini.',
            ], 404);
        }

        $validated = $request->validate([
            'subject_id' => ['nullable', 'exists:mata_kuliah,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'focus_time' => ['nullable', 'integer', 'min:1', 'max:240'],
            'break_time' => ['nullable', 'integer', 'min:0', 'max:120'],
            'duration' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'status' => ['nullable', 'string', 'max:50'],
        ]);

        if (!empty($validated['subject_id'])) {
            $subjectBelongsToUser = $request->user()
                ->subjects()
                ->where('id', $validated['subject_id'])
                ->exists();

            if (!$subjectBelongsToUser) {
                return response()->json([
                    'message' => 'Mata kuliah tidak ditemukan atau bukan milik pengguna ini.',
                ], 403);
            }
        }

        $updateData = [];

        if (array_key_exists('subject_id', $validated)) {
            $updateData['subject_id'] = $validated['subject_id'];
        }

        if (array_key_exists('title', $validated)) {
            $updateData['title'] = $validated['title'];
        }

        if (array_key_exists('focus_time', $validated)) {
            $updateData['focus_time'] = $validated['focus_time'];
        }

        if (array_key_exists('break_time', $validated)) {
            $updateData['break_time'] = $validated['break_time'];
        }

        if (array_key_exists('duration', $validated)) {
            $updateData['duration'] = $validated['duration'];

            if (!array_key_exists('focus_time', $validated)) {
                $updateData['focus_time'] = $validated['duration'];
            }
        }

        if (array_key_exists('status', $validated)) {
            $updateData['status'] = $this->normalizeStatus($validated['status']);
        }

        $studySession->update($updateData);

        return response()->json([
            'message' => 'Sesi fokus berhasil diupdate',
            'data' => $this->formatSession($studySession->fresh()->load('subject')),
        ]);
    }

    public function destroy(Request $request, StudySession $studySession)
    {
        if ($studySession->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Sesi fokus tidak ditemukan atau bukan milik pengguna ini.',
            ], 404);
        }

        $studySession->delete();

        return response()->json([
            'message' => 'Sesi fokus berhasil dihapus',
        ]);
    }

    private function normalizeStatus(?string $status): string
    {
        $status = strtolower((string) $status);

        if (in_array($status, ['completed', 'complete', 'done', 'selesai'])) {
            return 'completed';
        }

        if (in_array($status, ['running', 'active', 'berjalan', 'proses', 'paused', 'pause', 'jeda'])) {
            return 'active';
        }

        if (in_array($status, ['cancelled', 'canceled', 'batal'])) {
            return 'cancelled';
        }

        return 'completed';
    }

    private function formatSession(StudySession $session): array
    {
        return [
            'id' => $session->id,
            'user_id' => $session->user_id,
            'subject_id' => $session->subject_id,
            'subject' => $session->subject,
            'title' => $session->title,
            'focus_time' => (int) ($session->focus_time ?? 0),
            'break_time' => (int) ($session->break_time ?? 0),
            'duration' => (int) ($session->duration ?? $session->focus_time ?? 0),
            'status' => $session->status ?? 'completed',
            'created_at' => $session->created_at,
            'updated_at' => $session->updated_at,
        ];
    }
}