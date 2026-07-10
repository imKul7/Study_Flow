<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $tasks = Task::where('user_id', $request->user()->id)
            ->latest()
            ->get()
            ->map(function ($task) {
                return $this->formatTask($task);
            });

        return response()->json($tasks);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'priority' => ['nullable', 'string', 'max:50'],
            'deadline' => ['nullable', 'date'],
            'dueDate' => ['nullable', 'date'],
            'status' => ['nullable', 'string', 'max:50'],
            'completed' => ['nullable', 'boolean'],
        ]);

        $deadline = $validated['deadline'] ?? $validated['dueDate'] ?? null;

        $task = Task::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'priority' => $this->normalizePriority($validated['priority'] ?? 'medium'),
            'deadline' => $deadline,
            'status' => $this->normalizeStatus(
                $validated['status'] ?? null,
                $request->has('completed') ? $request->boolean('completed') : null
            ),
        ]);

        return response()->json($this->formatTask($task), 201);
    }

    public function show(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Data tugas tidak ditemukan.',
            ], 404);
        }

        return response()->json($this->formatTask($task));
    }

    public function update(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Data tugas tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'priority' => ['nullable', 'string', 'max:50'],
            'deadline' => ['nullable', 'date'],
            'dueDate' => ['nullable', 'date'],
            'status' => ['nullable', 'string', 'max:50'],
            'completed' => ['nullable', 'boolean'],
        ]);

        if (array_key_exists('title', $validated)) {
            $task->title = $validated['title'];
        }

        if (array_key_exists('priority', $validated)) {
            $task->priority = $this->normalizePriority($validated['priority']);
        }

        if (array_key_exists('deadline', $validated)) {
            $task->deadline = $validated['deadline'];
        }

        if (array_key_exists('dueDate', $validated)) {
            $task->deadline = $validated['dueDate'];
        }

        if (array_key_exists('status', $validated) || $request->has('completed')) {
            $task->status = $this->normalizeStatus(
                $validated['status'] ?? $task->status,
                $request->has('completed') ? $request->boolean('completed') : null
            );
        }

        $task->save();

        return response()->json($this->formatTask($task));
    }

    public function destroy(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Data tugas tidak ditemukan.',
            ], 404);
        }

        $task->delete();

        return response()->json([
            'message' => 'Tugas berhasil dihapus.',
        ]);
    }

    private function normalizePriority(?string $priority): string
    {
        $priority = strtolower((string) $priority);

        if (in_array($priority, ['high', 'tinggi'])) {
            return 'high';
        }

        if (in_array($priority, ['low', 'rendah'])) {
            return 'low';
        }

        return 'medium';
    }

    private function normalizeStatus(?string $status, ?bool $completed = null): string
{
    if ($completed !== null) {
        return $completed ? 'done' : 'todo';
    }

    $status = strtolower((string) $status);

    if (in_array($status, ['done', 'completed', 'selesai'])) {
        return 'done';
    }

    if (in_array($status, ['doing', 'progress', 'proses'])) {
        return 'doing';
    }

    return 'todo';
}

    private function formatTask(Task $task): array
    {
        $deadline = $task->deadline
            ? date('Y-m-d', strtotime((string) $task->deadline))
            : null;

        return [
            'id' => $task->id,
            'user_id' => $task->user_id,
            'title' => $task->title,
            'priority' => $task->priority,
            'deadline' => $deadline,
            'dueDate' => $deadline,
            'status' => $task->status,
            'completed' => $task->status === 'done',
            'created_at' => $task->created_at,
            'updated_at' => $task->updated_at,
        ];
    }
}