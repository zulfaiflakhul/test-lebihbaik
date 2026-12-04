<?php

namespace App\Http\Requests\Asset;

use App\Enums\AssetStatus;
use App\Rules\BorrowedStatusFromLoanOnly;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('code'))) {
            $this->merge(['code' => Str::upper(trim($this->input('code')))]);
        }
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'code' => [
                'sometimes', 'required', 'string', 'max:50', 'regex:/^[A-Z0-9_\/-]+$/',
                Rule::unique('assets', 'code')->ignore($this->route('asset')),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'category_id' => ['sometimes', 'required', 'uuid', Rule::exists('categories', 'id')],
            'status' => [
                'sometimes', 'required', Rule::enum(AssetStatus::class),
                new BorrowedStatusFromLoanOnly($this->route('asset')?->status),
            ],
            'location' => ['sometimes', 'nullable', 'string', 'max:150'],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'code.regex' => 'Kode aset hanya boleh berisi huruf, angka, tanda hubung, garis bawah, dan garis miring tanpa spasi.',
            'code.unique' => 'Kode aset sudah digunakan.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'nama barang',
            'code' => 'kode aset',
            'category_id' => 'kategori',
        ];
    }
}
