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
        $validated = $request->validate([
    'title' => 'required|string|max:255',
    'category' => 'required|string|max:100',
    'date' => 'required|date',
    'start_time' => 'nullable|date_format:H:i',
    'end_time' => 'nullable|date_format:H:i',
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

        $agenda->update($validated);

        return response()->json([
            'message' => 'Agenda berhasil diupdate',
            'data' => $agenda,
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
}