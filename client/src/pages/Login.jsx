import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../main';
import { validateLogin } from '../validation';

export default function Login() {
  const [form, setForm] = useState({ email: 'customer@example.com', password: 'password' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const change = event => {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    if (errors[name]) setErrors(current => ({ ...current, [name]: '' }));
    setServerError('');
  };

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    setServerError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: form.email.trim(), password: form.password }) });
      login(data);
      navigate('/');
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return <div className="auth-layout">
    <aside className="auth-story"><span className="eyebrow light">Welcome back</span><h1>Good tools make<br />good days.</h1><p>Sign in to manage your orders and keep your workspace essentials close.</p></aside>
    <section className="form-card auth-card">
      <span className="eyebrow">Your account</span><h1>Sign in to Nexora</h1><p className="form-intro">New here? <Link to="/register">Create an account</Link></p>
      {location.state?.message && <div className="info-banner">{location.state.message}</div>}
      <div className="demo-banner"><div><strong>Demo account</strong><span>customer@example.com · password</span></div><button type="button" onClick={() => setForm({ email: 'customer@example.com', password: 'password' })}>Use demo</button></div>
      <form onSubmit={submit} noValidate>
        <label className={errors.email ? 'field invalid' : 'field'}>Email address
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={change} aria-invalid={!!errors.email} aria-describedby="email-error" />
          {errors.email && <span className="field-error" id="email-error">! {errors.email}</span>}
        </label>
        <label className={errors.password ? 'field invalid' : 'field'}>Password
          <span className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={change} aria-invalid={!!errors.password} aria-describedby="password-error" /><button type="button" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Hide' : 'Show'}</button></span>
          {errors.password && <span className="field-error" id="password-error">! {errors.password}</span>}
        </label>
        {serverError && <div className="inline-alert" role="alert"><strong>We couldn’t sign you in.</strong><span>{serverError === 'Invalid email or password' ? 'Check your email and password, then try again.' : serverError}</span></div>}
        <button className="submit-button" disabled={submitting}>{submitting ? <><span className="spinner" />Signing in…</> : 'Sign in securely'}</button>
      </form>
    </section>
  </div>;
}
