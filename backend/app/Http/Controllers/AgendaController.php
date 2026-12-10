<?php

namespace App\Http\Controllers;

use App\Models\Agenda;
use Illuminate\Http\Request;

class AgendaController extends Controller
{
    // GET semua agenda milik user yang sedang login
    public function index(Request $request)
    {
        $agendas = Agenda::where('user_id', $request->user()->id)
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();

        return response()->json($agendas);
    }

    // CREATE agenda baru
    public function store(Request $request)
    {
        $this->normalizeTimeInputs($request);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'date' => 'required|date',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i|after_or_equal:start_time',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:50',
            'is_completed' => 'boolean',
        ]);

        $agenda = Agenda::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'date' => $validated['date'],
            'start_time' => $validated['start_time'] ?? null,
            'end_time' => $validated['end_time'] ?? null,
            'location' => $validated['location'] ?? null,
            'description' => $validated['description'] ?? null,
            'priority' => $validated['priority'] ?? 'medium',
            'color' => $validated['color'] ?? '#3b82f6',
            'is_completed' => $validated['is_completed'] ?? false,
        ]);

        return response()->json([
            'message' => 'Agenda berhasil dibuat',
            'data' => $agenda,
        ], 201);
    }

    // SHOW detail agenda
    public function show(Request $request, Agenda $agenda)
    {
        abort_unless($agenda->user_id === $request->user()->id, 403);

        return response()->json($agenda);
    }

    // UPDATE agenda
    public function update(Request $request, Agenda $agenda)
    {
        abort_unless($agenda->user_id === $request->user()->id, 403);

        $this->normalizeTimeInputs($request);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'category' => 'sometimes|required|string|max:100',
            'date' => 'sometimes|required|date',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|string|max:50',
            'color' => 'nullable|string|max:50',
            'is_completed' => 'boolean',
        ]);

        $startTime = array_key_exists('start_time', $validated)
            ? $validated['start_time']
            : ($agenda->start_time ? substr((string) $agenda->start_time, 0, 5) : null);
        $endTime = array_key_exists('end_time', $validated)
            ? $validated['end_time']
            : ($agenda->end_time ? substr((string) $agenda->end_time, 0, 5) : null);

        if ($startTime && $endTime && $endTime < $startTime) {
            return response()->json([
                'message' => 'Jam selesai harus sama dengan atau setelah jam mulai.',
                'errors' => [
                    'end_time' => ['Jam selesai harus sama dengan atau setelah jam mulai.'],
                ],
            ], 422);
        }

        $agenda->update($validated);

        return response()->json([
            'message' => 'Agenda berhasil diupdate',
            'data' => $agenda->fresh(),
        ]);
    }

    // DELETE agenda
    public function destroy(Request $request, Agenda $agenda)
    {
        abort_unless($agenda->user_id === $request->user()->id, 403);

        $agenda->delete();

        return response()->json([
            'message' => 'Agenda berhasil dihapus',
        ]);
    }

    private function normalizeTimeInputs(Request $request): void
    {
        foreach (['start_time', 'end_time'] as $field) {
            if ($request->has($field) && is_string($request->input($field))) {
                $value = trim($request->input($field));
                if ($value === '') {
                    $request->merge([$field => null]);
                } elseif (preg_match('/^\d{2}:\d{2}:\d{2}$/', $value)) {
                    $request->merge([$field => substr($value, 0, 5)]);
                }
            }
        }
    }
}