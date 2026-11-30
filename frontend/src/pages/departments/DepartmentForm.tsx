import { useState } from 'react';
import { useForm } from 'react-hook-form';
import FormField from '../../components/FormField';
import { getErrorMessage } from '../../api/axiosClient';
import { createDepartment, updateDepartment, type DepartmentInput } from '../../api/department.api';
import type { Department } from '../../types';

interface DepartmentFormProps {
  department: Department | null; // null = creating a new one
  onSaved: () => void;
  onCancel: () => void;
}

export default function DepartmentForm({ department, onSaved, onCancel }: DepartmentFormProps) {
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DepartmentInput>({
    defaultValues: {
      name: department?.name ?? '',
      description: department?.description ?? '',
    },
  });

  const onSubmit = async (values: DepartmentInput) => {
    setServerError('');
    try {
      if (department) {
        await updateDepartment(department.documentId, values);
      } else {
        await createDepartment(values);
      }
      onSaved();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</div>
      )}

      <FormField
        label="Department name"
        registration={register('name', {
          required: 'Name is required',
          setValueAs: (value: string) => value.trim(),
        })}
        error={errors.name}
      />

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : department ? 'Save changes' : 'Create department'}
        </button>
      </div>
    </form>
  );
}