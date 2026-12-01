import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../api/axiosClient';
import AuthLayout from '../../components/AuthLayout';
import FormField from '../../components/FormField';

const authInputClass =
  'w-full rounded-none border-0 border-b border-slate-200 bg-transparent px-0 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-0';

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
    <AuthLayout mode="register">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-indigo-600">GET STARTED</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">Sign up</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Create your account and join your team. Your employee profile will be created automatically.
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2"
        >
          <FormField
            label="First name"
            registration={register('firstName', { required: 'First name is required' })}
            error={errors.firstName}
            autoComplete="given-name"
            placeholder="First name"
            className={authInputClass}
          />
          <FormField
            label="Last name"
            registration={register('lastName', { required: 'Last name is required' })}
            error={errors.lastName}
            autoComplete="family-name"
            placeholder="Last name"
            className={authInputClass}
          />
          <FormField
            label="Username"
            registration={register('username', {
              required: 'Username is required',
              minLength: { value: 3, message: 'At least 3 characters' },
            })}
            error={errors.username}
            autoComplete="username"
            placeholder="Choose a username"
            className={authInputClass}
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
            placeholder="you@company.com"
            className={authInputClass}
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
            placeholder="Create a password"
            className={authInputClass}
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
            placeholder="Re-type password"
            className={authInputClass}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="group mt-3 flex w-full items-center justify-between rounded-full bg-indigo-600 py-2 pl-6 pr-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2 sm:max-w-[210px]"
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/20 transition group-hover:bg-white/30">
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                <path
                  d="M5 12h14m-6-6 6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}