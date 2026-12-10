<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class AuthController extends Controller
{
    /**
     * Register User
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8|confirmed',

            'university' => 'nullable|string|max:255',
            'major' => 'nullable|string|max:255',
            'semester' => 'nullable|integer|min:1|max:14',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'university' => $validated['university'] ?? null,
            'major' => $validated['major'] ?? null,
            'semester' => $validated['semester'] ?? null,
        ]);

        $token = $user->createToken('studyflow')->plainTextToken;

        return response()->json([
            'message' => 'Register berhasil',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    /**
     * Login User
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password salah.'],
            ]);
        }

        $token = $user->createToken('studyflow')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil',
            'user' => $user,
            'token' => $token,
        ]);
    }

    /**
     * Logout User
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil'
        ]);
    }

    /**
     * Get User
     */
    public function user(Request $request)
    {
        return response()->json($request->user());
    }

    /**
     * Request Password Reset Link (Stage 1)
     */
    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $genericMessage = 'Jika email terdaftar, tautan reset password telah dikirim ke email Anda.';
        $user = User::where('email', $validated['email'])->first();

        if (!$user || $user->role === 'admin') {
            return response()->json([
                'message' => $genericMessage,
            ]);
        }

        try {
            $status = Password::broker()->sendResetLink([
                'email' => $validated['email'],
            ]);

            if ($status === Password::RESET_THROTTLED) {
                return response()->json([
                    'message' => 'Permintaan reset password terlalu sering. Silakan tunggu beberapa saat sebelum mencoba lagi.',
                ], 429);
            }
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'message' => 'Layanan pengiriman email reset password sedang tidak tersedia. Silakan coba lagi nanti.',
            ], 503);
        }

        return response()->json([
            'message' => $genericMessage,
        ]);
    }

    /**
     * Reset Password with Valid Token (Stage 2)
     */
    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if ($user && $user->role === 'admin') {
            return response()->json([
                'message' => 'Reset password akun admin tidak diizinkan melalui halaman publik.',
            ], 403);
        }

        $status = Password::broker()->reset(
            [
                'email' => $validated['email'],
                'token' => $validated['token'],
                'password' => $validated['password'],
                'password_confirmation' => $request->input('password_confirmation'),
            ],
            function (User $account, string $password): void {
                $account->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                $account->tokens()->delete();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'Token reset password tidak valid atau sudah kedaluwarsa.',
                'errors' => [
                    'token' => ['Token reset password tidak valid atau sudah kedaluwarsa.'],
                ],
            ], 422);
        }

        return response()->json([
            'message' => 'Password berhasil diperbarui. Silakan login dengan password baru.',
        ]);
    }
}