<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;

use App\Models\User;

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

Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);

Route::post('/forgot-password', function (Request $request) {
    $validated = $request->validate([
        'email' => ['required', 'email'],
        'password' => ['required', 'string', 'min:6', 'confirmed'],
    ]);

    $user = User::where('email', $validated['email'])->first();

    if (!$user) {
        throw ValidationException::withMessages([
            'email' => ['Email tidak ditemukan.'],
        ]);
    }

    $user->forceFill([
        'password' => Hash::make($validated['password']),
    ])->save();

    return response()->json([
        'message' => 'Password berhasil diperbarui. Silakan login dengan password baru.',
    ]);
});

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
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'university' => ['nullable', 'string', 'max:255'],
            'major' => ['nullable', 'string', 'max:255'],
            'semester' => ['nullable'],
        ]);

        $user = $request->user();

        $semester = $validated['semester'] ?? null;

        if (is_string($semester)) {
            $semester = trim($semester);
        }

        $user->name = $validated['name'];
        $user->university = $validated['university'] ?? null;
        $user->major = $validated['major'] ?? null;
        $user->semester = $semester;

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