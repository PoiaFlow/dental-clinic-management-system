<?php

namespace App\Http\Controllers;

use App\Models\CaseExtraCharge;
use App\Models\DentalCase;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CaseExtraChargeController extends Controller
{
    /**
     * Display all extra charges.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $extraCharges = CaseExtraCharge::query()
            ->with('dentalCase.patient:id,first_name,last_name,phone')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query
                        ->where('description', 'like', "%{$search}%")
                        ->orWhereHas('dentalCase.patient', function ($patientQuery) use ($search) {
                            $patientQuery
                                ->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%");
                        });
                });
            })
            ->orderByDesc('charge_date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('CaseExtraCharges/Index', [
            'extraCharges' => $extraCharges,
            'dentalCases' => $this->getDentalCases(),
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Show the form to create an extra charge.
     */
    public function create(): Response
    {
        return Inertia::render('CaseExtraCharges/Create', [
            'dentalCases' => $this->getDentalCases(),
        ]);
    }

    /**
     * Store a new extra charge.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->validationRules());

        $extraCharge = CaseExtraCharge::create($validated);

        return redirect()
            ->route('case-extra-charges.index')
            ->with('success', 'Extra charge created successfully.');
    }

    /**
     * Display one extra charge.
     */
    public function show(CaseExtraCharge $caseExtraCharge): Response
    {
        $caseExtraCharge->load(
            'dentalCase.patient:id,first_name,last_name,phone'
        );

        return Inertia::render('CaseExtraCharges/Show', [
            'extraCharge' => $caseExtraCharge,
        ]);
    }

    /**
     * Show the form to edit an extra charge.
     */
    public function edit(CaseExtraCharge $caseExtraCharge): Response
    {
        $caseExtraCharge->load(
            'dentalCase.patient:id,first_name,last_name,phone'
        );

        return Inertia::render('CaseExtraCharges/Edit', [
            'extraCharge' => $caseExtraCharge,
            'dentalCases' => $this->getDentalCases(),
        ]);
    }

    /**
     * Update an existing extra charge.
     */
    public function update(  Request $request, CaseExtraCharge $caseExtraCharge ): RedirectResponse 
    {
        $validated = $request->validate($this->validationRules());

        $caseExtraCharge->update($validated);

        return redirect()
            ->route('case-extra-charges.index')
            ->with('success', 'Extra charge updated successfully.');
    }

    /**
     * Soft-delete an extra charge.
     */
    public function destroy( CaseExtraCharge $caseExtraCharge ): RedirectResponse 
    {
        $caseExtraCharge->delete();

        return redirect()
            ->route('case-extra-charges.index')
            ->with('success', 'Extra charge deleted successfully.');
    }

    /**
     * Validation rules for creating and updating an extra charge.
     */
    private function validationRules(): array
    {
        return [
            'dental_case_id' => [ 'required', 'integer',  Rule::exists('dental_cases', 'id') ->whereNull('deleted_at')],
            'description' => [ 'required', 'string','max:255',],
            'quantity' => ['required', 'integer','min:1'],
            'unit_cost' => [ 'required', 'numeric','min:0'],
            'charge_date' => [ 'required', 'date'],
            'notes' => [ 'nullable', 'string' ],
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
            ->get([
                'id',
                'patient_id',
                'case_date',
            ]);
    }
}