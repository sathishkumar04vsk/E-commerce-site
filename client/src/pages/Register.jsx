import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../main';
import { validateRegister } from '../validation';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useStore();
  const navigate = useNavigate();
  const strength = useMemo(() => {
    const p = form.password;
    return [p.length >= 12, p.length > 0 && p.length <= 64, /[A-Za-z]/.test(p), /\d/.test(p)].filter(Boolean).length;
  }, [form.password]);

  const change = event => {
    const { name, value, type, checked } = event.target;
    const nextForm = { ...form, [name]: type === 'checkbox' ? checked : value };
    setForm(nextForm);
    if (touched[name]) {
      const nextErrors = validateRegister(nextForm);
      setErrors(current => ({
        ...current,
        [name]: nextErrors[name] || '',
        ...(name === 'password' && touched.confirm ? { confirm: nextErrors.confirm || '' } : {})
      }));
    }
    setServerError('');
  };

  const blur = event => {
    const { name } = event.target;
    setTouched(current => ({ ...current, [name]: true }));
    const fieldError = validateRegister(form)[name];
    setErrors(current => ({ ...current, [name]: fieldError || '' }));
  };

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validateRegister(form);
    setTouched({ name: true, email: true, password: true, confirm: true, terms: true });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    try {
      const data = await api('/auth/register', { method: 'POST', body: JSON.stringify({ name: form.name.trim(), email: form.email.trim(), password: form.password }) });
      login(data);
      navigate('/');
    } catch (error) {
      if (/email.*already|already.*email/i.test(error.message)) {
        setTouched(current => ({ ...current, email: true }));
        setErrors(current => ({ ...current, email: 'An account with this email already exists. Try signing in instead.' }));
      } else {
        setServerError(error.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return <div className="auth-layout">
    <aside className="auth-story register-story"><span className="eyebrow light">Join Nexora</span><h1>A calmer desk<br />starts here.</h1><p>Create your account for faster checkout and a simple view of every order.</p></aside>
    <section className="form-card auth-card">
      <span className="eyebrow">Create account</span><h1>Let’s get you set up</h1><p className="form-intro">Already have an account? <Link to="/login">Sign in</Link></p>
      <form onSubmit={submit} noValidate>
        <label className={errors.name ? 'field invalid' : 'field'}>Full name<input name="name" autoComplete="name" maxLength="60" placeholder="Your full name" value={form.name} onChange={change} onBlur={blur} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'register-name-error' : 'register-name-help'} />{errors.name ? <span className="field-error" id="register-name-error">! {errors.name}</span> : <span className="field-help" id="register-name-help">Enter at least 2 characters.</span>}</label>
        <label className={errors.email ? 'field invalid' : 'field'}>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={change} onBlur={blur} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'register-email-error' : 'register-email-help'} />{errors.email ? <span className="field-error" id="register-email-error">! {errors.email}</span> : <span className="field-help" id="register-email-help">We’ll use this email for sign-in and order updates.</span>}</label>
        <label className={errors.password ? 'field invalid' : 'field'}>Password
          <span className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={change} onBlur={blur} aria-invalid={!!errors.password} aria-describedby={`password-rules${errors.password ? ' register-password-error' : ''}`} /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={`${showPassword ? 'Hide' : 'Show'} password`}>{showPassword ? 'Hide' : 'Show'}</button></span>
          <span className="strength"><span><i className={strength > 0 ? 'on' : ''} /><i className={strength > 1 ? 'on' : ''} /><i className={strength > 2 ? 'on' : ''} /><i className={strength > 3 ? 'on' : ''} /></span>{form.password ? ['Very weak', 'Needs work', 'Good', 'Strong'][Math.max(0, strength - 1)] : '12+ characters with a letter and number'}</span>
          <span className="password-rules" id="password-rules"><span className={form.password.length >= 12 && form.password.length <= 64 ? 'met' : ''}>12–64 characters</span><span className={/[A-Za-z]/.test(form.password) ? 'met' : ''}>At least 1 letter</span><span className={/\d/.test(form.password) ? 'met' : ''}>At least 1 number</span></span>
          {errors.password && <span className="field-error" id="register-password-error">! {errors.password}</span>}
        </label>
        <label className={errors.confirm ? 'field invalid' : 'field'}>Confirm password<input name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={change} onBlur={blur} aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? 'register-confirm-error' : undefined} />{errors.confirm && <span className="field-error" id="register-confirm-error">! {errors.confirm}</span>}</label>
        <label className="check-field"><input name="terms" type="checkbox" checked={form.terms} onChange={change} onBlur={blur} aria-invalid={!!errors.terms} aria-describedby={errors.terms ? 'register-terms-error' : undefined} /><span>I agree to the Terms of Service and Privacy Policy.</span></label>
        {errors.terms && <span className="field-error standalone" id="register-terms-error">! {errors.terms}</span>}
        {serverError && <div className="inline-alert" role="alert"><strong>Account not created.</strong><span>{serverError}</span></div>}
        <button className="submit-button" disabled={submitting}>{submitting ? <><span className="spinner" />Creating account…</> : 'Create my account'}</button>
      </form>
    </section>
  </div>;
}
