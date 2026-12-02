<?php

namespace App\Http\Controllers;

use App\Models\DentalCase;
use App\Models\Patient;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DentalCaseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request):Response
    {
        $search = trim((string) $request->input('search', ''));
        $dentalCases = DentalCase::query()
            ->with([
                'patient:id,first_name,last_name,gender,date_of_birth,phone,address',
                'toothTreatments.treatmentType:id,name',
                'extraCharges',
                'payments.refunds',
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query
                        ->where('problem_description', 'like', "%{$search}%")
                        ->orWhere('diagnosis', 'like', "%{$search}%")
                        ->orWhereHas('patient', function ($patientQuery) use ($search) {
                            $patientQuery
                                ->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%");
                        });
                });
            })
            ->orderByDesc('case_date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

            return Inertia ::render('DentalCases/Index',[
                'dentalCases' => $dentalCases,
                'patients' => Patient::query()
                    ->orderBy('first_name')
                    ->get(['id', 'first_name', 'last_name', 'phone']),
                'filters' => [
                    'search' => $search,
                ]
            ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create():Response
    {
        $patinets = Patient :: query()
                    ->orderBy('first_name')
                    ->get([
                        'id', 'first_name' , 'last_name' , 'phone'
                    ]);
        return Inertia :: render('DentalCases/Create' , [
            'patients' => $patinets,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request):RedirectResponse
    {
        $validated = $request->validate([
            'patient_id' => [ 'required','integer', Rule::exists('patients', 'id')->whereNull('deleted_at')],
            'problem_description' => [ 'nullable', 'string'],
            'diagnosis' => [ 'nullable', 'string'],
            'case_date' => ['required' , 'date'],
            'notes' => [ 'nullable', 'string'],
        ]);
        $dentalCase = DentalCase :: create($validated);

        return redirect()
            ->route('dental-cases.index')
            ->with('success', 'Dental case created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(DentalCase  $dentalCase):Response
    {

        $dentalCase->load([
            'patient:id,first_name,last_name,gender,date_of_birth,phone,address',
            'toothTreatments.treatmentType:id,name',
            'extraCharges',
            'payments.refunds',
        ]);
        return Inertia ::render('DentalCases/Show',[
            'dentalCase' => $dentalCase
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(DentalCase $dentalCase):Response
    {
        $dentalCase->load('patient:id,first_name,last_name,phone');
        $patients = Patient::query()
            ->orderBy('first_name')
            ->get(['id', 'first_name', 'last_name', 'phone']);

        return Inertia::render('DentalCases/Edit', [
            'dentalCase' => $dentalCase,
            'patients' => $patients,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, DentalCase $dentalCase):RedirectResponse
    {
        $validated = $request->validate([
            'patient_id' => [ 'required','integer', Rule::exists('patients', 'id')->whereNull('deleted_at')],
            'problem_description' => [ 'nullable', 'string'],
            'diagnosis' => [ 'nullable', 'string'],
            'case_date' => ['required' , 'date'],
            'notes' => [ 'nullable', 'string'],
        ]);
        $dentalCase ->update($validated);

        return redirect()
            ->route('dental-cases.index')
            ->with('success', 'Dental case updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(DentalCase $dentalCase):RedirectResponse
    {
        $dentalCase->delete();

        return redirect()
            ->route('dental-cases.index')
            ->with('success', 'Dental case deleted successfully.');
    }
}
