<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Patient;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->input('search');

        $appointments = Appointment::with('patient')
            ->when($search, function ($query) use ($search) {
                $query->whereHas('patient', function ($patientQuery) use ($search) {
                    $patientQuery->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->orderBy('start_at')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Appointments/Index', [
            'appointments' => $appointments,
            'patients' => Patient::query()
                ->select('id', 'first_name', 'last_name', 'phone')
                ->orderBy('first_name')
                ->get(),
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Appointments/Create', [
            'patients' => Patient::query()
                ->select('id', 'first_name', 'last_name', 'phone')
                ->orderBy('first_name')
                ->get(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validateAppointment($request);

        $this->ensureNoOverlap($data);

        Appointment::create($data);

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Appointment created successfully.');
    }

    public function show(Appointment $appointment)
    {
        $appointment->load('patient');

        return Inertia::render('Appointments/Show', [
            'appointment' => $appointment,
        ]);
    }

    public function edit(Appointment $appointment)
    {
        $appointment->load('patient');

        return Inertia::render('Appointments/Edit', [
            'appointment' => $appointment,
            'patients' => Patient::query()
                ->select('id', 'first_name', 'last_name', 'phone')
                ->orderBy('first_name')
                ->get(),
        ]);
    }

    public function update(Request $request, Appointment $appointment)
    {
        $data = $this->validateAppointment($request);

        $this->ensureNoOverlap($data, $appointment);

        $appointment->update($data);

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Appointment updated successfully.');
    }

    public function destroy(Appointment $appointment)
    {
        $appointment->delete();

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Appointment deleted successfully.');
    }

    private function validateAppointment(Request $request): array
    {
        return $request->validate([
            'patient_id' => ['required', 'integer', Rule::exists('patients', 'id')->whereNull('deleted_at') ],
            'start_at' => ['required','date'],
            'end_at' => ['required','date','after:start_at'],
            'status' => ['required',Rule::in(['scheduled','completed','cancelled','no_show'])],
            'notes' => ['nullable','string'],
        ]);
    }

    private function ensureNoOverlap(array $data, ?Appointment $appointment = null): void 
    {
        // Cancelled appointments do not block a time slot.
        if ($data['status'] === 'cancelled') {
            return;
        }

        $query = Appointment::query()
            ->where('status', '!=', 'cancelled')
            ->where('start_at', '<', $data['end_at'])
            ->where('end_at', '>', $data['start_at']);

        // When updating, don't compare the appointment with itself.
        if ($appointment) {
            $query->where('id', '!=', $appointment->id);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'start_at' => 'This time slot is already occupied by another appointment.',
            ]);
        }
    }
}