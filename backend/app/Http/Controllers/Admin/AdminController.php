<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use App\Models\Note;
use App\Models\StudySession;
use App\Models\Subject;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function dashboard()
    {
        return response()->json([
            'message' => 'Dashboard admin berhasil dimuat.',
            'data' => [
                'total_users' => User::count(),
                'total_admins' => User::where('role', 'admin')->count(),
                'total_regular_users' => User::where('role', 'user')->count(),
                'total_subjects' => Subject::count(),
                'total_tasks' => Task::count(),
                'total_notes' => Note::count(),
                'total_agendas' => Agenda::count(),
                'total_study_sessions' => StudySession::count(),
                'recent_users' => User::select(
                        'id',
                        'name',
                        'email',
                        'role',
                        'university',
                        'major',
                        'semester',
                        'created_at'
                    )
                    ->latest()
                    ->limit(5)
                    ->get(),
            ],
        ]);
    }

    public function users()
    {
        $users = User::select(
                'id',
                'name',
                'email',
                'role',
                'university',
                'major',
                'semester',
                'created_at',
                'updated_at'
            )
            ->withCount(['subjects', 'tasks', 'notes', 'agendas', 'studySessions'])
            ->latest()
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role ?? 'user',
                    'university' => $user->university,
                    'major' => $user->major,
                    'semester' => $user->semester,
                    'subjects_count' => $user->subjects_count,
                    'tasks_count' => $user->tasks_count,
                    'notes_count' => $user->notes_count,
                    'agendas_count' => $user->agendas_count,
                    'study_sessions_count' => $user->study_sessions_count,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at,
                ];
            });

        return response()->json([
            'message' => 'Master data pengguna berhasil dimuat.',
            'data' => $users,
        ]);
    }

    public function updateUserRole(Request $request, User $user)
    {
        $validated = $request->validate([
            'role' => ['required', 'string', 'in:admin,user'],
        ]);

        if ($request->user()->id === $user->id && $validated['role'] !== 'admin') {
            return response()->json([
                'message' => 'Admin tidak dapat menurunkan role akun sendiri.',
            ], 422);
        }

        $user->role = $validated['role'];
        $user->save();

        return response()->json([
            'message' => 'Role pengguna berhasil diperbarui.',
            'data' => $user->fresh(),
        ]);
    }

    public function deleteUser(Request $request, User $user)
    {
        if ($request->user()->id === $user->id) {
            return response()->json([
                'message' => 'Admin tidak dapat menghapus akun sendiri.',
            ], 422);
        }

        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            StudySession::where('user_id', $user->id)->delete();
            Agenda::where('user_id', $user->id)->delete();
            Note::where('user_id', $user->id)->delete();
            Task::where('user_id', $user->id)->delete();
            Subject::where('user_id', $user->id)->delete();

            $user->delete();
        });

        return response()->json([
            'message' => 'Pengguna dan seluruh data miliknya berhasil dihapus.',
        ]);
    }

    public function subjects()
    {
        return response()->json([
            'message' => 'Master data mata kuliah berhasil dimuat.',
            'data' => $this->getMasterData(new Subject()),
        ]);
    }

    public function tasks()
    {
        return response()->json([
            'message' => 'Master data tugas berhasil dimuat.',
            'data' => $this->getMasterData(new Task()),
        ]);
    }

    public function notes()
    {
        return response()->json([
            'message' => 'Master data catatan berhasil dimuat.',
            'data' => $this->getMasterData(new Note()),
        ]);
    }

    public function agendas()
    {
        return response()->json([
            'message' => 'Master data jadwal harian berhasil dimuat.',
            'data' => $this->getMasterData(new Agenda()),
        ]);
    }

    public function studySessions()
    {
        return response()->json([
            'message' => 'Master data sesi belajar berhasil dimuat.',
            'data' => $this->getMasterData(new StudySession()),
        ]);
    }

    public function deleteSubject(int $id)
    {
        $subject = Subject::findOrFail($id);

        DB::transaction(function () use ($subject) {
            StudySession::where('subject_id', $subject->id)->update([
                'subject_id' => null,
            ]);

            $subject->delete();
        });

        return response()->json([
            'message' => 'Data mata kuliah berhasil dihapus.',
        ]);
    }

    public function deleteTask(int $id)
    {
        Task::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Data tugas berhasil dihapus.',
        ]);
    }

    public function deleteNote(int $id)
    {
        Note::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Data catatan berhasil dihapus.',
        ]);
    }

    public function deleteAgenda(int $id)
    {
        Agenda::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Data jadwal harian berhasil dihapus.',
        ]);
    }

    public function deleteStudySession(int $id)
    {
        StudySession::findOrFail($id)->delete();

        return response()->json([
            'message' => 'Data sesi belajar berhasil dihapus.',
        ]);
    }

    private function getMasterData($model)
    {
        $table = $model->getTable();

        return DB::table($table)
            ->leftJoin('users', $table . '.user_id', '=', 'users.id')
            ->select(
                $table . '.*',
                'users.name as user_name',
                'users.email as user_email'
            )
            ->orderByDesc($table . '.created_at')
            ->get();
    }
}