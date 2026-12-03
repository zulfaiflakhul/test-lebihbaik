<?php

namespace App\Http\Requests\Loan;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreLoanRequest extends FormRequest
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
            'asset_id' => ['required', 'uuid', Rule::exists('assets', 'id')->whereNull('deleted_at')],
            'borrower_id' => ['nullable', 'uuid', Rule::exists('users', 'id')->where('is_active', true)],
            'borrower_name' => ['required_without:borrower_id', 'nullable', 'string', 'max:100'],
            'division_id' => ['required', 'uuid', Rule::exists('divisions', 'id')],
            'loan_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'due_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:loan_date'],
            'purpose' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'borrower_name.required_without' => 'Nama peminjam wajib diisi.',
            'loan_date.before_or_equal' => 'Tanggal pinjam tidak boleh melebihi hari ini.',
            'due_date.after_or_equal' => 'Tanggal jatuh tempo tidak boleh sebelum tanggal pinjam.',
            'loan_date.date_format' => 'Tanggal pinjam harus berformat YYYY-MM-DD.',
            'due_date.date_format' => 'Tanggal jatuh tempo harus berformat YYYY-MM-DD.',
        ];
    }
}
