import axios from 'axios';
import api, { API_URL } from './axiosClient';
import type { AuthResponse, User } from '../types';

// Plain axios on purpose: login/register must NEVER carry an old token
export const loginRequest = (identifier: string, password: string) =>
  axios
    .post<AuthResponse>(`${API_URL}/api/auth/local`, { identifier, password })
    .then((res) => res.data);

export const registerRequest = (username: string, email: string, password: string) =>
  axios
    .post<AuthResponse>(`${API_URL}/api/auth/local/register`, { username, email, password })
    .then((res) => res.data);

// Our custom endpoint from Phase 5: user + role + linked employee
export const fetchProfile = () => api.get<User>('/profile/me').then((res) => res.data);