<?php

namespace App\Http\Controllers;

use App\Models\Agenda;
use Illuminate\Http\Request;

class AgendaController extends Controller
{
    // GET semua agenda user
    public function index(Request $request)
    {
        $agendas = Agenda::where('user_id', $request->user()->id)
            ->orderBy('date')
            ->orderBy('start_time')
            ->get();

        return response()->json($agendas);
    }

    // CREATE agenda
    public function store(Request $request)
{
    $request->validate([
        'title' => 'required|string|max:255',
        'category' => 'required|string',
        'date' => 'required|date',
        'start_time' => 'required',
        'end_time' => 'nullable',
        'priority' => 'required|string',
        'color' => 'required|string',
    ]);

    $user = $request->user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthorized - token tidak valid'
        ], 401);
    }

    $agenda = Agenda::create([
        'user_id' => $user->id,
        'title' => $request->title,
        'category' => $request->category,
        'date' => $request->date,
        'start_time' => $request->start_time,
        'end_time' => $request->end_time,
        'priority' => $request->priority,
        'color' => $request->color,
    ]);

    return response()->json([
        'message' => 'Agenda berhasil dibuat',
        'data' => $agenda
    ]);
}

    // SHOW detail
    public function show(Agenda $agenda)
    {
        return response()->json($agenda);
    }

    // UPDATE
    public function update(Request $request, Agenda $agenda)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string',
            'date' => 'required|date',
            'start_time' => 'required',
            'end_time' => 'nullable',
            'priority' => 'required|string',
            'color' => 'required|string',
            'is_completed' => 'boolean'
        ]);

        $agenda->update($validated);

        return response()->json([
            'message' => 'Agenda berhasil diupdate',
            'data' => $agenda
        ]);
    }

    // DELETE
    public function destroy(Agenda $agenda)
    {
        $agenda->delete();

        return response()->json([
            'message' => 'Agenda berhasil dihapus'
        ]);
    }
}