import axios from 'axios';
import { useState, type FormEvent } from 'react';
import api, { TOKEN_KEY, getErrorMessage } from './api/axiosClient';

export default function App() {
  const [result, setResult] = useState('Not tested yet');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const describeError = (error: unknown) => {
    if (axios.isAxiosError(error) && error.response) {
      return `Status ${error.response.status}: ${JSON.stringify(error.response.data)}`;
    }
    return getErrorMessage(error);
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    localStorage.removeItem(TOKEN_KEY);
    setResult('Signing in...');

    try {
      const login = await api.post('/auth/local', {
        identifier: identifier.trim(),
        password,
      });
      localStorage.setItem(TOKEN_KEY, login.data.jwt);
      setResult('✅ Login succeeded. Loading your profile...');

      try {
        const me = await api.get('/profile/me');
        setResult(
          `✅ Logged in as ${me.data.username} (role: ${me.data.role?.name}, employee linked: ${me.data.employee ? 'yes' : 'no'})`
        );
      } catch (error) {
        setResult(`✅ Login succeeded, but profile loading failed: ${describeError(error)}`);
      }
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY);
      setResult(`❌ Login failed: ${describeError(error)}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-100">
      <h1 className="text-3xl font-bold text-indigo-600">Employee Hub</h1>
      <form onSubmit={handleLogin} className="flex w-80 flex-col gap-3">
        <label className="flex flex-col gap-1">
          Email or username
          <input
            autoComplete="username"
            className="rounded border border-slate-300 px-3 py-2"
            onChange={(event) => setIdentifier(event.target.value)}
            required
            value={identifier}
          />
        </label>
        <label className="flex flex-col gap-1">
          Password
          <input
            autoComplete="current-password"
            className="rounded border border-slate-300 px-3 py-2"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
        >
          Log in
        </button>
      </form>
      <p className="text-slate-700">{result}</p>
    </div>
  );
}