// src/lib/billing.js — the ONE place money rules live. Nothing here is stored in the database.
/**
 * @typedef {{ cost: number|string, discount: number|string, status: string }} Treatment
 * @typedef {{ quantity: number|string, unit_cost: number|string }} ExtraCharge
 * @typedef {{ amount: number|string }} Refund
 * @typedef {{ amount: number|string, status: string, refunds?: Refund[] }} Payment
 */
const sum = (list, fn) => list.reduce((s, x) => s + Number(fn(x)), 0);

/**
 * @param {{ treatments?: Treatment[], extraCharges?: ExtraCharge[], payments?: Payment[] }} data
 */
export function financials({
    treatments = [],
    extraCharges = [],
    payments = [],
}) {
    // Cancelled treatments are not billed
    const billed = treatments.filter((t) => t.status !== 'Cancelled');

    const treatmentCost = sum(billed, (t) => t.cost);
    const extras = sum(extraCharges, (c) => c.quantity * c.unit_cost);
    const cost = treatmentCost + extras; // before discount
    const discount = sum(billed, (t) => t.discount);
    const bill = cost - discount; // what the patient owes

    // Voided payments don't count; refunds are taken off the payment they belong to
    const paid = sum(
        payments.filter((p) => p.status !== 'Voided'),
        (p) => p.amount - sum(p.refunds ?? [], (r) => r.amount),
    );

    return {
        treatmentCost,
        extras,
        cost,
        discount,
        bill,
        paid,
        balance: bill - paid,
    };
}
