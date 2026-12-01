import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../api/axiosClient';
import FormField from '../../components/FormField';

interface RegisterValues {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function Register() {
  const { register: registerUser } = useAuth();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>();

  const onSubmit = async (values: RegisterValues) => {
    setServerError('');
    try {
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow">
        <h1 className="mb-1 text-2xl font-bold text-indigo-600">Employee Hub</h1>
        <p className="mb-6 text-sm text-slate-500">Create your account</p>
        <p className="-mt-3 mb-6 text-xs text-slate-500">
          Your employee profile will be created automatically. HR can update your job details later.
        </p>

        {serverError && (
          <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            label="First name"
            registration={register('firstName', { required: 'First name is required' })}
            error={errors.firstName}
            autoComplete="given-name"
          />
          <FormField
            label="Last name"
            registration={register('lastName', { required: 'Last name is required' })}
            error={errors.lastName}
            autoComplete="family-name"
          />
          <FormField
            label="Username"
            registration={register('username', {
              required: 'Username is required',
              minLength: { value: 3, message: 'At least 3 characters' },
            })}
            error={errors.username}
            autoComplete="username"
          />
          <FormField
            label="Email"
            type="email"
            registration={register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
            })}
            error={errors.email}
            autoComplete="email"
          />
          <FormField
            label="Password"
            type="password"
            registration={register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'At least 6 characters' },
            })}
            error={errors.password}
            autoComplete="new-password"
          />
          <FormField
            label="Confirm password"
            type="password"
            registration={register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === getValues('password') || 'Passwords do not match',
            })}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}