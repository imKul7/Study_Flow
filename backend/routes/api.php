<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SubjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\NoteController;
use App\Http\Controllers\AgendaController;
use App\Http\Controllers\StudySessionController;
use App\Http\Middleware\AdminMiddleware;

/*
|--------------------------------------------------------------------------
| API Health Check
|--------------------------------------------------------------------------
| Route ini hanya untuk memastikan backend Laravel API hidup.
|--------------------------------------------------------------------------
*/

Route::get('/health', function () {
    return response()->json([
        'message' => 'StudyFlow API is running.',
        'status' => 'ok',
    ]);
});

/*
|--------------------------------------------------------------------------
| Login Route Name Fallback
|--------------------------------------------------------------------------
| Route ini penting untuk mencegah error:
| Route [login] not defined.
|
| Saat user membuka route yang butuh token lewat browser biasa,
| Laravel mencari route bernama "login". Karena aplikasi ini API,
| maka kita kembalikan response JSON unauthenticated.
|--------------------------------------------------------------------------
*/

Route::get('/login', function () {
    return response()->json([
        'message' => 'Unauthenticated.',
    ], 401);
})->name('login');

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
| Route di bawah ini bisa diakses tanpa login.
| Dipakai untuk register, login, dan lupa password.
|--------------------------------------------------------------------------
*/

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');

Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');

/*
|--------------------------------------------------------------------------
| Protected Routes
|--------------------------------------------------------------------------
| Route di bawah ini hanya bisa diakses setelah user login
| dan mengirim token Sanctum.
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {
    /*
    |--------------------------------------------------------------------------
    | Authenticated User
    |--------------------------------------------------------------------------
    */

    Route::get('/user', function (Request $request) {
        return response()->json($request->user());
    });

    Route::put('/user/profile', function (Request $request) {
        if ($request->has('semester') && is_string($request->input('semester'))) {
            $trimmedSemester = trim($request->input('semester'));
            $request->merge([
                'semester' => $trimmedSemester === '' ? null : $trimmedSemester,
            ]);
        }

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

        return response()->json([
            'message' => 'Profil berhasil diperbarui.',
            'data' => $user->fresh(),
        ]);
    });

    Route::post('/logout', [AuthController::class, 'logout']);

    /*
    |--------------------------------------------------------------------------
    | User Routes
    |--------------------------------------------------------------------------
    | Route utama untuk pengguna biasa.
    |--------------------------------------------------------------------------
    */

    Route::apiResource('subjects', SubjectController::class);
    Route::apiResource('tasks', TaskController::class);
    Route::apiResource('notes', NoteController::class);
    Route::apiResource('agendas', AgendaController::class);
    Route::apiResource('study-sessions', StudySessionController::class);

    /*
    |--------------------------------------------------------------------------
    | Admin Routes
    |--------------------------------------------------------------------------
    | Route khusus admin untuk dashboard dan master data.
    |--------------------------------------------------------------------------
    */

    Route::prefix('admin')->middleware(AdminMiddleware::class)->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);

        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}/role', [AdminController::class, 'updateUserRole']);
        Route::delete('/users/{user}', [AdminController::class, 'deleteUser']);

        Route::get('/subjects', [AdminController::class, 'subjects']);
        Route::delete('/subjects/{id}', [AdminController::class, 'deleteSubject']);

        Route::get('/tasks', [AdminController::class, 'tasks']);
        Route::delete('/tasks/{id}', [AdminController::class, 'deleteTask']);

        Route::get('/notes', [AdminController::class, 'notes']);
        Route::delete('/notes/{id}', [AdminController::class, 'deleteNote']);

        Route::get('/agendas', [AdminController::class, 'agendas']);
        Route::delete('/agendas/{id}', [AdminController::class, 'deleteAgenda']);

        Route::get('/study-sessions', [AdminController::class, 'studySessions']);
        Route::delete('/study-sessions/{id}', [AdminController::class, 'deleteStudySession']);
    });
});

/*
|--------------------------------------------------------------------------
| API Fallback
|--------------------------------------------------------------------------
| Jika endpoint API tidak ditemukan, tampilkan JSON 404.
|--------------------------------------------------------------------------
*/

Route::fallback(function () {
    return response()->json([
        'message' => 'Endpoint API tidak ditemukan.',
    ], 404);
});