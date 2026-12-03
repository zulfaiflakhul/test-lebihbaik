<?php

namespace App\Http\Requests\Loan;

use App\Enums\ItemCondition;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReturnLoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'return_condition' => ['required', Rule::enum(ItemCondition::class)->only([ItemCondition::Good, ItemCondition::Damaged])],
            'return_notes' => ['nullable', 'string', 'max:1000', 'required_if:return_condition,'.ItemCondition::Damaged->value],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'return_notes.required_if' => 'Catatan pengembalian wajib diisi untuk menjelaskan kerusakan aset.',
        ];
    }
}
