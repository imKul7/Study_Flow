<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class StudyFlowApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_and_api_fallback_return_json(): void
    {
        $this->get('/api/health')
            ->assertOk()
            ->assertJson(['status' => 'ok']);

        $this->get('/api/tidak-ada')
            ->assertNotFound()
            ->assertHeader('content-type', 'application/json')
            ->assertJson(['message' => 'Endpoint API tidak ditemukan.']);
    }

    public function test_auth_register_login_profile_and_logout_flow(): void
    {
        $registerResponse = $this->postJson('/api/register', [
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'university' => 'Universitas Contoh',
            'major' => 'Teknik Informatika',
            'semester' => 4,
        ]);

        $registerResponse->assertCreated()
            ->assertJsonStructure(['message', 'user' => ['id', 'name', 'email'], 'token']);

        $token = $registerResponse->json('token');

        $this->withToken($token)
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('email', 'budi@example.com');

        // Empty string semester should normalize to null cleanly
        $this->withToken($token)
            ->putJson('/api/user/profile', [
                'name' => 'Budi Update',
                'university' => 'Institut Contoh',
                'major' => 'Sistem Informasi',
                'semester' => '',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Budi Update')
            ->assertJsonPath('data.semester', null);

        // Invalid semester should fail validation with 422
        $this->withToken($token)
            ->putJson('/api/user/profile', [
                'name' => 'Budi Update',
                'semester' => 'bukan-angka',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['semester']);

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();
    }

    public function test_user_crud_across_subjects_tasks_notes_agendas_and_study_sessions(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $otherUser = User::factory()->create(['role' => 'user']);
        $token = $user->createToken('test')->plainTextToken;
        $otherToken = $otherUser->createToken('test')->plainTextToken;

        // Subjects CRUD + show + ownership
        $subject = $this->withToken($token)
            ->postJson('/api/subjects', ['name' => 'Algoritma', 'progress' => 30])
            ->assertCreated()
            ->json();

        $this->withToken($token)
            ->getJson("/api/subjects/{$subject['id']}")
            ->assertOk()
            ->assertJsonPath('name', 'Algoritma');

        auth()->forgetGuards();
        $this->withToken($otherToken)
            ->getJson("/api/subjects/{$subject['id']}")
            ->assertForbidden();

        auth()->forgetGuards();
        $this->withToken($token)
            ->putJson("/api/subjects/{$subject['id']}", ['progress' => 75])
            ->assertOk()
            ->assertJsonPath('progress', 75)
            ->assertJsonPath('name', 'Algoritma');

        // Tasks CRUD
        $task = $this->withToken($token)
            ->postJson('/api/tasks', [
                'title' => 'Kerjakan Modul 1',
                'priority' => 'high',
                'dueDate' => '2026-12-20',
            ])
            ->assertCreated()
            ->assertJsonPath('completed', false)
            ->json();

        $this->withToken($token)
            ->putJson("/api/tasks/{$task['id']}", ['completed' => true])
            ->assertOk()
            ->assertJsonPath('status', 'done')
            ->assertJsonPath('completed', true);

        // Notes CRUD + show + partial update
        $note = $this->withToken($token)
            ->postJson('/api/notes', [
                'title' => 'Ringkasan Graph',
                'content' => 'BFS dan DFS',
            ])
            ->assertCreated()
            ->json();

        $this->withToken($token)
            ->getJson("/api/notes/{$note['id']}")
            ->assertOk()
            ->assertJsonPath('title', 'Ringkasan Graph');

        $this->withToken($token)
            ->putJson("/api/notes/{$note['id']}", ['title' => 'Ringkasan Graph Revisi'])
            ->assertOk()
            ->assertJsonPath('title', 'Ringkasan Graph Revisi')
            ->assertJsonPath('content', 'BFS dan DFS');

        // Agendas CRUD including H:i:s normalization on update
        $agenda = $this->withToken($token)
            ->postJson('/api/agendas', [
                'title' => 'Kuliah Basis Data',
                'category' => 'Kuliah',
                'date' => '2026-12-15',
                'start_time' => '09:00',
                'end_time' => '11:00',
            ])
            ->assertCreated()
            ->json('data');

        $this->withToken($token)
            ->putJson("/api/agendas/{$agenda['id']}", [
                'title' => 'Kuliah Basis Data',
                'category' => 'Kuliah',
                'date' => '2026-12-15',
                'start_time' => '09:00:00',
                'end_time' => '11:00:00',
                'is_completed' => true,
            ])
            ->assertOk()
            ->assertJsonPath('data.is_completed', true);

        // Study Sessions CRUD including started_at + status normalization
        $session = $this->withToken($token)
            ->postJson('/api/study-sessions', [
                'subject_id' => $subject['id'],
                'title' => 'Pomodoro Algoritma',
                'focus_time' => 25,
                'break_time' => 5,
                'duration' => 25,
                'status' => 'running',
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'active')
            ->json('data');

        // Deleting subject should detach study session cleanly
        $this->withToken($token)
            ->deleteJson("/api/subjects/{$subject['id']}")
            ->assertOk();

        $this->withToken($token)
            ->getJson("/api/study-sessions/{$session['id']}")
            ->assertOk()
            ->assertJsonPath('subject_id', null);
    }

    public function test_admin_routes_enforce_role_and_manage_master_data(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'password' => Hash::make('admin12345'),
        ]);
        $regular = User::factory()->create([
            'role' => 'user',
            'password' => Hash::make('user12345'),
        ]);

        $adminToken = $admin->createToken('admin')->plainTextToken;
        $userToken = $regular->createToken('user')->plainTextToken;

        // Regular user blocked from admin API
        $this->withToken($userToken)
            ->getJson('/api/admin/dashboard')
            ->assertForbidden();

        // Public reset-password cannot reset admin account
        $this->postJson('/api/reset-password', [
            'email' => $admin->email,
            'token' => 'any-token',
            'password' => 'hacked12345',
            'password_confirmation' => 'hacked12345',
        ])->assertForbidden();

        // Admin dashboard and users list work
        auth()->forgetGuards();
        $this->withToken($adminToken)
            ->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.total_users', 2)
            ->assertJsonPath('data.total_admins', 1);

        $this->withToken($adminToken)
            ->getJson('/api/admin/users')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        // Admin cannot demote or delete self
        $this->withToken($adminToken)
            ->patchJson("/api/admin/users/{$admin->id}/role", ['role' => 'user'])
            ->assertUnprocessable();

        $this->withToken($adminToken)
            ->deleteJson("/api/admin/users/{$admin->id}")
            ->assertUnprocessable();

        // Admin can promote and delete other user
        $this->withToken($adminToken)
            ->patchJson("/api/admin/users/{$regular->id}/role", ['role' => 'admin'])
            ->assertOk()
            ->assertJsonPath('data.role', 'admin');

        $this->withToken($adminToken)
            ->deleteJson("/api/admin/users/{$regular->id}")
            ->assertOk();
    }
}
