<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use Illuminate\Http\Request;

class SubjectController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->subjects()->latest()->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'progress' => 'nullable|integer|min:0|max:100',
        ]);

        $subject = $request->user()->subjects()->create([
            'name' => $data['name'],
            'progress' => $data['progress'] ?? 0,
        ]);

        return response()->json($subject, 201);
    }

    public function update(Request $request, Subject $subject)
    {
        abort_unless($subject->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'name' => 'nullable|string|max:255',
            'progress' => 'nullable|integer|min:0|max:100',
        ]);

        $subject->update($data);

        return response()->json($subject);
    }

    public function destroy(Request $request, Subject $subject)
    {
        abort_unless($subject->user_id === $request->user()->id, 403);

        $subject->delete();

        return response()->json(['message' => 'Subject deleted']);
    }
}
