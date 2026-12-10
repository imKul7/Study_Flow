<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_forgot_password_returns_generic_message_without_changing_password_or_revoking_session(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'mahasiswa.reset@example.com',
            'password' => Hash::make('oldpassword123'),
            'role' => 'user',
        ]);

        $activeToken = $user->createToken('active-session')->plainTextToken;

        $registeredResponse = $this->postJson('/api/forgot-password', [
            'email' => $user->email,
        ]);

        $unregisteredResponse = $this->postJson('/api/forgot-password', [
            'email' => 'tidak.terdaftar@example.com',
        ]);

        $registeredResponse->assertOk();
        $unregisteredResponse->assertOk();

        // Pesan untuk email terdaftar dan tidak terdaftar harus sama persis
        $this->assertSame(
            $registeredResponse->json('message'),
            $unregisteredResponse->json('message')
        );

        // Token reset tidak boleh bocor di respons API
        $this->assertArrayNotHasKey('token', $registeredResponse->json());

        // Notifikasi hanya dikirim ke pengguna terdaftar
        Notification::assertSentTo($user, ResetPassword::class);
        Notification::assertCount(1);

        // Password lama tetap berlaku dan sesi Sanctum aktif tetap berfungsi
        $this->assertTrue(Hash::check('oldpassword123', $user->fresh()->password));
        $this->withToken($activeToken)
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('email', $user->email);
    }

    public function test_forgot_password_does_not_issue_token_for_admin_and_admin_reset_is_blocked(): void
    {
        Notification::fake();

        $admin = User::factory()->create([
            'email' => 'admin.reset@example.com',
            'password' => Hash::make('adminpass123'),
            'role' => 'admin',
        ]);

        $response = $this->postJson('/api/forgot-password', [
            'email' => $admin->email,
        ]);

        $response->assertOk();
        Notification::assertNothingSent();

        $this->postJson('/api/reset-password', [
            'email' => $admin->email,
            'token' => 'fake-token',
            'password' => 'newadminpass123',
            'password_confirmation' => 'newadminpass123',
        ])->assertForbidden();

        $this->assertTrue(Hash::check('adminpass123', $admin->fresh()->password));
    }

    public function test_valid_reset_token_works_once_revokes_old_sessions_and_allows_new_login(): void
    {
        Notification::fake();

        $user = User::factory()->create([
            'email' => 'student.flow@example.com',
            'password' => Hash::make('oldpassword123'),
            'role' => 'user',
        ]);

        $oldSanctumToken = $user->createToken('old-device')->plainTextToken;

        $this->postJson('/api/forgot-password', [
            'email' => $user->email,
        ])->assertOk();

        $capturedToken = null;
        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use (&$capturedToken) {
            $capturedToken = $notification->token;
            return true;
        });

        $this->assertNotNull($capturedToken);

        // Reset pertama dengan token valid harus berhasil
        $this->postJson('/api/reset-password', [
            'email' => $user->email,
            'token' => $capturedToken,
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertOk();

        // Sesi Sanctum lama harus dicabut
        $this->assertDatabaseCount('personal_access_tokens', 0);
        auth()->forgetGuards();
        $this->withToken($oldSanctumToken)
            ->getJson('/api/user')
            ->assertUnauthorized();

        // Token reset tidak boleh dipakai ulang (single-use)
        $this->postJson('/api/reset-password', [
            'email' => $user->email,
            'token' => $capturedToken,
            'password' => 'anotherpassword123',
            'password_confirmation' => 'anotherpassword123',
        ])->assertUnprocessable();

        // Login dengan password baru berhasil
        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'newpassword123',
        ])->assertOk()
            ->assertJsonStructure(['token', 'user']);
    }

    public function test_expired_or_mismatched_reset_token_is_rejected(): void
    {
        $user = User::factory()->create([
            'email' => 'expired.user@example.com',
            'password' => Hash::make('oldpassword123'),
            'role' => 'user',
        ]);

        $otherUser = User::factory()->create([
            'email' => 'other.user@example.com',
            'password' => Hash::make('oldpassword123'),
            'role' => 'user',
        ]);

        $token = Password::broker()->createToken($user);

        // Token milik $user tidak boleh dipakai untuk $otherUser
        $this->postJson('/api/reset-password', [
            'email' => $otherUser->email,
            'token' => $token,
            'password' => 'newpassword123',
            'password_confirmation' => 'newpassword123',
        ])->assertUnprocessable();

        // Token kedaluwarsa (> 60 menit) harus ditolak
        Carbon::setTestNow(now()->addMinutes(65));
        try {
            $this->postJson('/api/reset-password', [
                'email' => $user->email,
                'token' => $token,
                'password' => 'newpassword123',
                'password_confirmation' => 'newpassword123',
            ])->assertUnprocessable();
        } finally {
            Carbon::setTestNow();
        }

        $this->assertTrue(Hash::check('oldpassword123', $user->fresh()->password));
    }

    public function test_legacy_account_with_short_password_can_still_login(): void
    {
        $legacy = User::factory()->create([
            'email' => 'legacy@example.com',
            'password' => Hash::make('123456'),
            'role' => 'user',
        ]);

        $this->postJson('/api/login', [
            'email' => $legacy->email,
            'password' => '123456',
        ])->assertOk()
            ->assertJsonStructure(['token', 'user']);
    }
}
