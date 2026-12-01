import { useEffect, useState, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { getErrorMessage } from '../../api/axiosClient';
import { getDepartments } from '../../api/department.api';
import {
    createEmployee,
    getEmployee,
    updateEmployee,
    uploadImage,
    type EmployeePayload,
} from '../../api/employee.api';
import Avatar from '../../components/Avatar';
import FormField from '../../components/FormField';
import { useAuth } from '../../hooks/useAuth';
import type { Department, MediaFile } from '../../types';

const MAX_IMAGE_MB = 2;

const selectClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500';

interface FormValues {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    designation: string;
    salary: string; // kept as text in the input, converted on submit
    joiningDate: string;
    status: 'active' | 'inactive';
    departmentId: string;
}

export default function EmployeeForm() {
    const { id } = useParams<{ id: string }>(); // present when editing
    const navigate = useNavigate();
    const { user, hasRole } = useAuth();

    // An "Employee" role user can only edit their own limited profile
    const isSelfEdit = hasRole('Employee');

    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(!!id);
    const [serverError, setServerError] = useState('');

    const [currentPhoto, setCurrentPhoto] = useState<MediaFile | null>(null);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [preview, setPreview] = useState('');
    const [fileError, setFileError] = useState('');

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            designation: '',
            salary: '',
            joiningDate: new Date().toISOString().slice(0, 10),
            status: 'active',
            departmentId: '',
        },
    });

    useEffect(() => {
        getDepartments()
            .then(setDepartments)
            .catch(() => setDepartments([]));
    }, []);

    // Load the employee when editing
    useEffect(() => {
        if (!id) return;
        let ignore = false;

        getEmployee(id)
            .then((employee) => {
                if (ignore) return;

                if (isSelfEdit && user?.employee?.documentId !== employee.documentId) {
                    navigate('/unauthorized', { replace: true });
                    return;
                }

                reset({
                    firstName: employee.firstName,
                    lastName: employee.lastName,
                    email: employee.email,
                    phone: employee.phone ?? '',
                    designation: employee.designation,
                    salary: employee.salary?.toString() ?? '',
                    joiningDate: employee.joiningDate,
                   status: employee.employmentStatus,
                    departmentId: employee.department?.documentId ?? '',
                });
                setCurrentPhoto(employee.photo ?? null);
            })
            .catch((err) => {
                if (!ignore) setServerError(getErrorMessage(err));
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [id, isSelfEdit, user, navigate, reset]);

    // Free the temporary preview URL when it changes or the page closes
    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        setFileError('');
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setFileError('Please choose an image file (JPG, PNG, WEBP)');
            return;
        }
        if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
            setFileError(`Image must be smaller than ${MAX_IMAGE_MB} MB`);
            return;
        }

        setPhotoFile(file);
        setPreview(URL.createObjectURL(file));
    };

    const onSubmit = async (values: FormValues) => {
        setServerError('');
        try {
            // Step 1: upload the photo (if a new one was chosen)
            let photo: Pick<EmployeePayload, 'photo'> = {};
            if (photoFile) {
                const uploaded = await uploadImage(photoFile);
                photo = { photo: uploaded.documentId };
            }

            // Step 2: save the employee
            const payload: EmployeePayload = isSelfEdit
                ? {
                    firstName: values.firstName,
                    lastName: values.lastName,
                    phone: values.phone,
                    ...photo,
                }
                : {
                    firstName: values.firstName,
                    lastName: values.lastName,
                    email: values.email,
                    phone: values.phone,
                    designation: values.designation,
                    salary: values.salary === '' ? null : Number(values.salary),
                    joiningDate: values.joiningDate,
                    employmentStatus: values.status,
                    department: values.departmentId || null,
                    ...photo,
                };

            const saved = id ? await updateEmployee(id, payload) : await createEmployee(payload);
            navigate(`/employees/${saved.documentId}`);
        } catch (err) {
            setServerError(getErrorMessage(err));
        }
    };

    if (loading) return <p className="text-slate-500">Loading...</p>;

    return (
        <div className="mx-auto max-w-3xl">
            <h2 className="mb-4 text-xl font-semibold text-slate-800">
                {id ? (isSelfEdit ? 'Edit my profile' : 'Edit employee') : 'Add employee'}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-xl bg-white p-6 shadow">
                {serverError && (
                    <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</div>
                )}

                {/* Photo */}
                <div className="flex items-center gap-4">
                    {preview ? (
                        <img src={preview} alt="Preview" className="h-20 w-20 rounded-full object-cover" />
                    ) : (
                        <Avatar
                            photo={currentPhoto}
                            firstName={watch('firstName')}
                            lastName={watch('lastName')}
                            size={80}
                        />
                    )}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Profile photo</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="block text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        {fileError && <p className="mt-1 text-xs text-red-600">{fileError}</p>}
                        <p className="mt-1 text-xs text-slate-500">JPG, PNG or WEBP, up to {MAX_IMAGE_MB} MB</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                        label="First name"
                        registration={register('firstName', { required: 'First name is required' })}
                        error={errors.firstName}
                    />
                    <FormField
                        label="Last name"
                        registration={register('lastName', { required: 'Last name is required' })}
                        error={errors.lastName}
                    />
                    <FormField label="Phone" registration={register('phone')} error={errors.phone} />

                    {/* Fields only Admin / HR can change */}
                    {!isSelfEdit && (
                        <>
                            <FormField
                                label="Email"
                                type="email"
                                registration={register('email', {
                                    required: 'Email is required',
                                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                                })}
                                error={errors.email}
                            />
                            <FormField
                                label="Designation"
                                registration={register('designation', { required: 'Designation is required' })}
                                error={errors.designation}
                            />
                            <FormField
                                label="Salary"
                                type="number"
                                step="0.01"
                                registration={register('salary', {
                                    min: { value: 0, message: 'Salary cannot be negative' },
                                })}
                                error={errors.salary}
                            />
                            <FormField
                                label="Joining date"
                                type="date"
                                registration={register('joiningDate', { required: 'Joining date is required' })}
                                error={errors.joiningDate}
                            />

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Department</label>
                                <select {...register('departmentId')} className={selectClass}>
                                    <option value="">No department</option>
                                    {departments.map((department) => (
                                        <option key={department.documentId} value={department.documentId}>
                                            {department.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
                                <select {...register('status')} className={selectClass}>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    <Link
                        to={id ? `/employees/${id}` : '/employees'}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {isSubmitting ? 'Saving...' : id ? 'Save changes' : 'Create employee'}
                    </button>
                </div>
            </form>
        </div>
    );
}