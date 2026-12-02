<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class PatientController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request) : Response
    {
        $patients = Patient::query()
        ->with([
            'appointments',
            'dentalCases.toothTreatments.treatmentType',
            'dentalCases.extraCharges',
            'dentalCases.payments.refunds',
        ])
        ->when($request->search, function ($query, $search) {
            $query->where(function ($query) use ($search) {
                $query->where('first_name' , "like" , "%{$search}%")
                        ->orWhere('last_name' , 'like' , "%{$search}%")
                        ->orWhere('phone' , 'like' , "%{$search}%");
            });
        })
        ->latest()
        ->paginate(10)
        ->withQueryString();

        return Inertia ::render('Patients/Index' , [
            "patients" => $patients,
            'filters' => [
                'search' => $request->search,
            ],
        ]);

    }

    /**
     * Show the form for creating a new resource.
     */
    public function create() : Response
    {
        return Inertia :: render('Patients/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'nullable|string|max:255',
            'gender' => 'nullable|string|max:20',
            'date_of_birth' => 'nullable|date|before_or_equal:today',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
        ]);

        Patient :: create($validated);


        return redirect()->route('patients.index')->with('success' , 'Patient registered successfully.');
    }   

    /**
     * Display the specified resource.
     */
    public function show(Patient $patient): Response
    {
        $patient->load([
            'appointments' => fn ($query) => $query->orderByDesc('start_at'),
            'dentalCases.toothTreatments.treatmentType',
            'dentalCases.extraCharges',
            'dentalCases.payments.refunds',
        ]);

        return Inertia :: render('Patients/Show' , [
            'patient' => $patient
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Patient $patient)
    {
        return Inertia :: render('Patients/Edit' , [
            'patient' => $patient
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Patient $patient)
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'nullable|string|max:255',
            'gender' => 'nullable|string|max:20',
            'date_of_birth' => 'nullable|date|before_or_equal:today',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
        ]);

        $patient->update($validated);

        return redirect()->route('patients.index')
        ->with('success', 'Patient information updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Patient $patient)
    {
        $patient -> delete();
        return redirect()->route('patients.index')
        ->with('success', 'Patient deleted successfully.');
    }
}
