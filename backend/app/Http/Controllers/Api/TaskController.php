<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->tasks()->latest()->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'priority' => 'nullable|string|max:20',
            'dueDate' => 'nullable|string|max:20',
            'completed' => 'nullable|boolean',
        ]);

        $task = $request->user()->tasks()->create([
            'title' => $data['title'],
            'priority' => $data['priority'] ?? 'medium',
            'deadline' => $data['dueDate'] ? now()->parse($data['dueDate']) : null,
            'status' => !empty($data['completed']) ? 'done' : 'todo',
        ]);

        return response()->json($task, 201);
    }

    public function update(Request $request, Task $task)
    {
        abort_unless($task->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'title' => 'nullable|string|max:255',
            'priority' => 'nullable|string|max:20',
            'dueDate' => 'nullable|string|max:20',
            'completed' => 'nullable|boolean',
        ]);

        $task->update([
            'title' => $data['title'] ?? $task->title,
            'priority' => $data['priority'] ?? $task->priority,
            'deadline' => isset($data['dueDate']) && $data['dueDate'] ? now()->parse($data['dueDate']) : $task->deadline,
            'status' => !empty($data['completed']) ? 'done' : 'todo',
        ]);

        return response()->json($task);
    }

    public function destroy(Request $request, Task $task)
    {
        abort_unless($task->user_id === $request->user()->id, 403);

        $task->delete();

        return response()->json(['message' => 'Task deleted']);
    }
}
