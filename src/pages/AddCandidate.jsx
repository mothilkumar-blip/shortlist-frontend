import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { candidateService } from '../services/candidateService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { isEmail, isPhone } from '../utils/validators';
import Icon from '../components/Icons';

const INITIAL = { name: '', email: '', phone: '', position: '', experienceYears: '' };

export default function AddCandidate() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(INITIAL);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
    setServerError('');
  };

  const addSkills = (raw) => {
    const incoming = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!incoming.length) return;
    setSkills((current) => {
      const next = [...current];
      incoming.forEach((s) => {
        if (!next.some((x) => x.toLowerCase() === s.toLowerCase())) next.push(s);
      });
      return next;
    });
    setSkillInput('');
    setErrors((er) => ({ ...er, skills: undefined }));
  };

  const onSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkills(skillInput);
    } else if (e.key === 'Backspace' && !skillInput && skills.length) {
      setSkills((s) => s.slice(0, -1));
    }
  };

  const validate = (finalSkills) => {
    const next = {};
    if (!form.name.trim()) next.name = 'Candidate name is required';
    if (!form.email.trim()) next.email = 'Email is required';
    else if (!isEmail(form.email)) next.email = 'Enter a valid email address';
    if (!form.phone.trim()) next.phone = 'Phone number is required';
    else if (!isPhone(form.phone)) next.phone = 'Enter a valid phone number (7 to 15 digits)';
    if (!form.position.trim()) next.position = 'Position is required';
    if (finalSkills.length === 0) next.skills = 'Add at least one skill';
    const exp = form.experienceYears;
    if (exp === '') next.experienceYears = 'Experience is required (use 0 for freshers)';
    else if (!/^\d+$/.test(String(exp))) next.experienceYears = 'Enter a whole number of years';
    else if (Number(exp) > 60) next.experienceYears = 'Experience cannot be more than 60 years';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    // Include a skill that was typed but not yet confirmed with Enter.
    const typed = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !skills.some((x) => x.toLowerCase() === s.toLowerCase()));
    const finalSkills = [...skills, ...typed];
    if (typed.length) {
      setSkills(finalSkills);
      setSkillInput('');
    }

    if (!validate(finalSkills)) return;

    setSubmitting(true);
    setServerError('');
    try {
      const created = await candidateService.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        position: form.position.trim(),
        skills: finalSkills,
        experienceYears: Number(form.experienceYears),
      });
      toast.success(`${created.name} was added with status ${created.status}.`);
      navigate('/recruiter');
    } catch (err) {
      const message = getErrorMessage(err, 'Could not add the candidate.');
      if (err.response?.status === 409) setErrors((er) => ({ ...er, email: message }));
      else setServerError(message);
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <Link to="/recruiter" className="back-link">
            <Icon name="arrowLeft" size={16} /> Back to dashboard
          </Link>
          <h1>Add Candidate</h1>
          <p className="muted">New candidates always start with the status APPLIED.</p>
        </div>
      </div>

      <section className="card form-card">
        {serverError && (
          <div className="alert alert-error" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-grid">
            <div className={`field ${errors.name ? 'field-invalid' : ''}`}>
              <label htmlFor="name">Candidate name</label>
              <input id="name" type="text" placeholder="e.g. Priya Sharma" value={form.name} onChange={update('name')} autoFocus />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className={`field ${errors.email ? 'field-invalid' : ''}`}>
              <label htmlFor="email">Email</label>
              <input id="email" type="email" placeholder="candidate@example.com" value={form.email} onChange={update('email')} />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className={`field ${errors.phone ? 'field-invalid' : ''}`}>
              <label htmlFor="phone">Phone number</label>
              <input id="phone" type="tel" placeholder="9876543210" value={form.phone} onChange={update('phone')} />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            <div className={`field ${errors.position ? 'field-invalid' : ''}`}>
              <label htmlFor="position">Position applied for</label>
              <input id="position" type="text" placeholder="e.g. Java Developer" value={form.position} onChange={update('position')} />
              {errors.position && <span className="field-error">{errors.position}</span>}
            </div>

            <div className={`field ${errors.experienceYears ? 'field-invalid' : ''}`}>
              <label htmlFor="experienceYears">Experience (years)</label>
              <input
                id="experienceYears"
                type="number"
                min="0"
                max="60"
                step="1"
                inputMode="numeric"
                placeholder="0 to 60"
                value={form.experienceYears}
                onChange={update('experienceYears')}
              />
              {errors.experienceYears && <span className="field-error">{errors.experienceYears}</span>}
            </div>

            <div className={`field field-wide ${errors.skills ? 'field-invalid' : ''}`}>
              <label htmlFor="skills">Skills</label>
              <div className="tag-input">
                {skills.map((s) => (
                  <span key={s} className="chip chip-removable">
                    {s}
                    <button
                      type="button"
                      aria-label={`Remove ${s}`}
                      onClick={() => setSkills((list) => list.filter((x) => x !== s))}
                    >
                      &times;
                    </button>
                  </span>
                ))}
                <input
                  id="skills"
                  type="text"
                  placeholder={skills.length ? 'Add another...' : 'Type a skill and press Enter'}
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={onSkillKeyDown}
                  onBlur={() => addSkills(skillInput)}
                />
              </div>
              <span className="field-hint">Press Enter or comma after each skill, e.g. Java, Spring Boot, SQL.</span>
              {errors.skills && <span className="field-error">{errors.skills}</span>}
            </div>
          </div>

          <div className="form-actions">
            <Link to="/recruiter" className="btn btn-ghost">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Add candidate'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
