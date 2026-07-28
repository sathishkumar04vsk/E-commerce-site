import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../main';
import { validateRegister } from '../validation';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useStore();
  const navigate = useNavigate();
  const strength = useMemo(() => {
    const p = form.password;
    return [p.length >= 8, /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
  }, [form.password]);

  const change = event => {
    const { name, value, type, checked } = event.target;
    setForm(current => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(current => ({ ...current, [name]: '' }));
    setServerError('');
  };

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    try {
      const data = await api('/auth/register', { method: 'POST', body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), password: form.password }) });
      login(data);
      navigate('/');
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return <div className="auth-layout">
    <aside className="auth-story register-story"><span className="eyebrow light">Join Nexora</span><h1>A calmer desk<br />starts here.</h1><p>Create your account for faster checkout and a simple view of every order.</p></aside>
    <section className="form-card auth-card">
      <span className="eyebrow">Create account</span><h1>Let’s get you set up</h1><p className="form-intro">Already have an account? <Link to="/login">Sign in</Link></p>
      <form onSubmit={submit} noValidate>
        <label className={errors.name ? 'field invalid' : 'field'}>Full name<input name="name" autoComplete="name" maxLength="60" placeholder="Your full name" value={form.name} onChange={change} aria-invalid={!!errors.name} />{errors.name && <span className="field-error">! {errors.name}</span>}</label>
        <label className={errors.email ? 'field invalid' : 'field'}>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={change} aria-invalid={!!errors.email} />{errors.email && <span className="field-error">! {errors.email}</span>}</label>
        <label className={errors.password ? 'field invalid' : 'field'}>Password
          <span className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={change} aria-invalid={!!errors.password} /><button type="button" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Hide' : 'Show'}</button></span>
          <span className="strength"><span><i className={strength > 0 ? 'on' : ''} /><i className={strength > 1 ? 'on' : ''} /><i className={strength > 2 ? 'on' : ''} /><i className={strength > 3 ? 'on' : ''} /></span>{form.password ? ['Very weak', 'Needs work', 'Good', 'Strong'][Math.max(0, strength - 1)] : '8+ characters with a letter and number'}</span>
          {errors.password && <span className="field-error">! {errors.password}</span>}
        </label>
        <label className={errors.confirm ? 'field invalid' : 'field'}>Confirm password<input name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={change} aria-invalid={!!errors.confirm} />{errors.confirm && <span className="field-error">! {errors.confirm}</span>}</label>
        <label className="check-field"><input name="terms" type="checkbox" checked={form.terms} onChange={change} /><span>I agree to the Terms of Service and Privacy Policy.</span></label>
        {errors.terms && <span className="field-error standalone">! {errors.terms}</span>}
        {serverError && <div className="inline-alert" role="alert"><strong>Account not created.</strong><span>{serverError}</span></div>}
        <button className="submit-button" disabled={submitting}>{submitting ? <><span className="spinner" />Creating account…</> : 'Create my account'}</button>
      </form>
    </section>
  </div>;
}
