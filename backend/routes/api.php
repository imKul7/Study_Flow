<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SubjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\NoteController;

use App\Http\Controllers\AgendaController;
use App\Http\Controllers\StudySessionController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return response()->json($request->user());
    });

    Route::put('/user/profile', function (Request $request) {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'university' => ['nullable', 'string', 'max:255'],
            'major' => ['nullable', 'string', 'max:255'],
            'semester' => ['nullable', 'integer', 'min:1', 'max:14'],
        ]);

        $user = $request->user();

        $user->name = $validated['name'];
        $user->university = $validated['university'] ?? null;
        $user->major = $validated['major'] ?? null;
        $user->semester = $validated['semester'] ?? null;

        $user->save();

        return response()->json($user->fresh());
    });

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('subjects', SubjectController::class);
    Route::apiResource('tasks', TaskController::class);
    Route::apiResource('notes', NoteController::class);
    Route::apiResource('agendas', AgendaController::class);
    Route::apiResource('study-sessions', StudySessionController::class);
});