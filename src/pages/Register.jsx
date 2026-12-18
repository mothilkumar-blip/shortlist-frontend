import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { isEmail, PASSWORD_MAX, PASSWORD_MIN } from '../utils/validators';
import { ROLE_HOME } from '../utils/constants';
import AuthShell from '../components/AuthShell';
import Icon from '../components/Icons';

export default function Register() {
  const { user, register } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
    setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required';
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!isEmail(form.email)) next.email = 'Enter a valid email address';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < PASSWORD_MIN) next.password = `Password must be at least ${PASSWORD_MIN} characters`;
    else if (form.password.length > PASSWORD_MAX) next.password = `Password must be at most ${PASSWORD_MAX} characters`;
    if (!form.confirm) next.confirm = 'Please confirm your password';
    else if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError('');
    try {
      const created = await register(form.name.trim(), form.email.trim(), form.password);
      toast.success(`Account created. Welcome, ${created.name}!`);
    } catch (err) {
      const message = getErrorMessage(err, 'Registration failed. Please try again.');
      if (err.response?.status === 409) setErrors((er) => ({ ...er, email: message }));
      else setServerError(message);
      setSubmitting(false);
    }
  };

  const passwordType = showPassword ? 'text' : 'password';

  return (
    <AuthShell
      title="Create recruiter account"
      subtitle="Public registration is for Recruiters only. HR accounts are created by the administrator."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate>
        <div className={`field ${errors.name ? 'field-invalid' : ''}`}>
          <label htmlFor="name">Full name</label>
          <input id="name" type="text" autoComplete="name" placeholder="Your full name" value={form.name} onChange={update('name')} autoFocus />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className={`field ${errors.email ? 'field-invalid' : ''}`}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={update('email')} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className={`field ${errors.password ? 'field-invalid' : ''}`}>
          <label htmlFor="password">Password</label>
          <div className="input-group">
            <input
              id="password"
              type={passwordType}
              autoComplete="new-password"
              placeholder={`${PASSWORD_MIN} to ${PASSWORD_MAX} characters`}
              value={form.password}
              onChange={update('password')}
            />
            <button
              type="button"
              className="input-addon"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
            </button>
          </div>
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        <div className={`field ${errors.confirm ? 'field-invalid' : ''}`}>
          <label htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            type={passwordType}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={form.confirm}
            onChange={update('confirm')}
          />
          {errors.confirm && <span className="field-error">{errors.confirm}</span>}
        </div>

        <div className="role-note">
          <Icon name="briefcase" size={16} /> You will be registered as a <strong>Recruiter</strong>.
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
