<?php

namespace App\Http\Controllers;

use App\Models\TreatmentType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TreatmentTypeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request):Response
    {
        $treatmentTypes = TreatmentType :: query()
        ->when($request->search, function ($query, $search) {
                $query->where('name', 'like', "%{$search}%");
        })
        ->latest()
        ->paginate(10)
        ->withQueryString();

        return Inertia::render('TreatmentTypes/Index', [
            'treatmentTypes' => $treatmentTypes,
            'filters' => [
                'search' => $request->search,
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create():Response
    {
        return Inertia :: render('TreatmentTypes/Create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request):RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'default_cost' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        TreatmentType :: create($validated);

        return redirect()->route('treatment-types.index')
                        ->with('success' , 'Treatment Type created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(TreatmentType  $treatmentType):Response
    {
        return Inertia ::render('TreatmentTypes/Show',[
            'treatmentType' => $treatmentType,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(TreatmentType $treatmentType):Response
    {
        return Inertia ::render('TreatmentTypes/Edit' , [
            'treatmentType' => $treatmentType,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, TreatmentType $treatmentType):RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'default_cost' => ['required', 'numeric', 'min:0'],
            'description' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $treatmentType->update($validated);
        return redirect()->route('treatment-types.index')
                        ->with('success' , 'Treatment type updated successfully.');

    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(TreatmentType $treatmentType):RedirectResponse
    {
        $treatmentType->delete();
        return redirect()->route('treatment-types.index')
                        ->with('success', 'Treatment type deleted successfully.');
    }
}
