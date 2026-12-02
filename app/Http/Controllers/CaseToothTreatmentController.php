<?php

namespace App\Http\Controllers;

use App\Models\CaseToothTreatment;
use App\Models\DentalCase;
use App\Models\TreatmentType;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CaseToothTreatmentController extends Controller
{
    /**
     * Display all tooth treatments.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $toothTreatments = CaseToothTreatment::query()
            ->with([
                'dentalCase.patient:id,first_name,last_name,phone',
                'treatmentType:id,name',
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query
                        ->where('tooth_number', 'like', "%{$search}%")
                        ->orWhereHas('treatmentType', function ($treatmentQuery) use ($search) {
                            $treatmentQuery->where('name', 'like', "%{$search}%");
                        })
                        ->orWhereHas('dentalCase.patient', function ($patientQuery) use ($search) {
                            $patientQuery
                                ->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%");
                        });
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('CaseToothTreatments/Index', [
            'toothTreatments' => $toothTreatments,
            'dentalCases' => $this->getDentalCases(),
            'treatmentTypes' => $this->getTreatmentTypes(),
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Show the form to create a tooth treatment.
     */
    public function create(): Response
    {
        return Inertia::render('CaseToothTreatments/Create', [
            'dentalCases' => $this->getDentalCases(),
            'treatmentTypes' => $this->getTreatmentTypes(),
            'toothNumbers' => $this->getUniversalToothNumbers(),
        ]);
    }

    /**
     * Store a new tooth treatment.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->validationRules());

        $toothTreatment = CaseToothTreatment::create($validated);

        return redirect()
            ->route('case-tooth-treatments.index')
            ->with('success', 'Tooth treatment created successfully.');
    }

    /**
     * Display one tooth treatment.
     */
    public function show(CaseToothTreatment $caseToothTreatment): Response
    {
        $caseToothTreatment->load([
            'dentalCase.patient:id,first_name,last_name,phone',
            'treatmentType:id,name',
        ]);

        return Inertia::render('CaseToothTreatments/Show', [
            'toothTreatment' => $caseToothTreatment,
        ]);
    }

    /**
     * Show the form to edit a tooth treatment.
     */
    public function edit(CaseToothTreatment $caseToothTreatment): Response
    {
        $caseToothTreatment->load([
            'dentalCase.patient:id,first_name,last_name,phone',
            'treatmentType:id,name',
        ]);

        return Inertia::render('CaseToothTreatments/Edit', [
            'toothTreatment' => $caseToothTreatment,
            'dentalCases' => $this->getDentalCases(),
            'treatmentTypes' => $this->getTreatmentTypes(),
            'toothNumbers' => $this->getUniversalToothNumbers(),
        ]);
    }

    /**
     * Update an existing tooth treatment.
     */
    public function update(
        Request $request,
        CaseToothTreatment $caseToothTreatment
    ): RedirectResponse {
        $validated = $request->validate($this->validationRules());

        $caseToothTreatment->update($validated);

        return redirect()
            ->route('case-tooth-treatments.index')
            ->with('success', 'Tooth treatment updated successfully.');
    }

    /**
     * Soft-delete a tooth treatment.
     */
    public function destroy(
        CaseToothTreatment $caseToothTreatment
    ): RedirectResponse {
        $caseToothTreatment->delete();

        return redirect()
            ->route('case-tooth-treatments.index')
            ->with('success', 'Tooth treatment deleted successfully.');
    }

    /**
     * Validation rules for creating and updating a tooth treatment.
     */
    private function validationRules(): array
    {
        return [
            'dental_case_id' => ['required', 'integer', Rule::exists('dental_cases', 'id')->whereNull('deleted_at')],
            'tooth_number' => ['required', 'integer', Rule::in($this->getUniversalToothNumbers())],
            'treatment_type_id' => ['required', 'integer', Rule::exists('treatment_types', 'id')->whereNull('deleted_at'),],
            'cost' => ['required', 'numeric', 'min:0',],
            'discount' => ['required', 'numeric', 'min:0', 'lte:cost',],
            'status' => ['required', Rule::in(['planned', 'in_progress', 'completed', 'cancelled',]),],
            'notes' => ['nullable', 'string',],
        ];
    }

    /**
     * Get active dental cases for the case dropdown.
     */
    private function getDentalCases()
    {
        return DentalCase::query()
            ->with('patient:id,first_name,last_name')
            ->orderByDesc('case_date')
            ->get(['id', 'patient_id', 'case_date',]);
    }

    /**
     * Get active treatment types for the treatment dropdown.
     */
    private function getTreatmentTypes()
    {
        return TreatmentType::query()
            ->orderBy('name')
            ->get(['id', 'name', 'default_cost',]);
    }

    /**
     * Generate valid FDI tooth numbers.
     */
    private function getUniversalToothNumbers(): array
    {
        return range(1, 32);
    }
}
