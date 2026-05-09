import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { encryptStudentPayload } from '../utils/crypto';

interface SignupData {
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  password: string;
  confirmPassword: string;
}

type FormErrors = Partial<Record<keyof SignupData, string>>;

const COURSES = [
  'B.Tech Computer Science',
  'B.Tech Electronics',
  'B.Sc Mathematics',
  'B.Sc Physics',
  'MBA',
  'MCA',
  'BCA',
  'B.Com',
];

const SignupPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<SignupData>({
    fullName: '', email: '', phone: '', dob: '',
    gender: '', address: '', courseEnrolled: '',
    password: '', confirmPassword: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const e: FormErrors = {};
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRx = /^[6-9]\d{9}$/;

    if (!formData.fullName.trim()) e.fullName = 'Full name is required';
    if (!formData.email) e.email = 'Email is required';
    else if (!emailRx.test(formData.email)) e.email = 'Enter a valid email';
    if (!formData.phone) e.phone = 'Phone is required';
    else if (!phoneRx.test(formData.phone)) e.phone = 'Enter a valid 10-digit mobile number';
    if (!formData.dob) e.dob = 'Date of birth is required';
    if (!formData.gender) e.gender = 'Gender is required';
    if (!formData.address.trim()) e.address = 'Address is required';
    if (!formData.courseEnrolled) e.courseEnrolled = 'Course is required';
    if (!formData.password) e.password = 'Password is required';
    else if (formData.password.length < 6) e.password = 'Min 6 characters';
    if (!formData.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = encryptStudentPayload({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        dob: formData.dob,
        gender: formData.gender,
        address: formData.address,
        courseEnrolled: formData.courseEnrolled,
        password: formData.password,
      });

      await api.post('/register', payload);
      toast.success('Account created! Please log in.');
      navigate('/');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const set =
    (field: keyof SignupData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="auth-container" style={{ alignItems: 'flex-start', paddingTop: '2rem' }}>
      <div className="auth-card" style={{ maxWidth: '680px' }}>
        <div className="auth-header">
          <div className="auth-icon">📝</div>
          <h1>Create Account</h1>
          <p>Register as a new student</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input type="text" placeholder="John Doe" value={formData.fullName} onChange={set('fullName')} className={errors.fullName ? 'input-error' : ''} />
              {errors.fullName && <span className="error-msg">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input type="email" placeholder="john@example.com" value={formData.email} onChange={set('email')} className={errors.email ? 'input-error' : ''} />
              {errors.email && <span className="error-msg">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input type="tel" placeholder="9876543210" value={formData.phone} onChange={set('phone')} className={errors.phone ? 'input-error' : ''} />
              {errors.phone && <span className="error-msg">{errors.phone}</span>}
            </div>

            <div className="form-group">
              <label>Date of Birth *</label>
              <input type="date" value={formData.dob} onChange={set('dob')} max={new Date().toISOString().split('T')[0]} className={errors.dob ? 'input-error' : ''} />
              {errors.dob && <span className="error-msg">{errors.dob}</span>}
            </div>

            <div className="form-group">
              <label>Gender *</label>
              <select value={formData.gender} onChange={set('gender')} className={errors.gender ? 'input-error' : ''}>
                <option value="">-- Select Gender --</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
              {errors.gender && <span className="error-msg">{errors.gender}</span>}
            </div>

            <div className="form-group">
              <label>Course Enrolled *</label>
              <select value={formData.courseEnrolled} onChange={set('courseEnrolled')} className={errors.courseEnrolled ? 'input-error' : ''}>
                <option value="">-- Select Course --</option>
                {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.courseEnrolled && <span className="error-msg">{errors.courseEnrolled}</span>}
            </div>

            <div className="form-group full-width">
              <label>Address *</label>
              <textarea placeholder="123 Main St, City, State" value={formData.address} onChange={set('address')} rows={3} className={errors.address ? 'input-error' : ''} />
              {errors.address && <span className="error-msg">{errors.address}</span>}
            </div>

            <div className="form-group">
              <label>Password *</label>
              <input type="password" placeholder="Min 6 characters" value={formData.password} onChange={set('password')} className={errors.password ? 'input-error' : ''} />
              {errors.password && <span className="error-msg">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label>Confirm Password *</label>
              <input type="password" placeholder="Re-enter password" value={formData.confirmPassword} onChange={set('confirmPassword')} className={errors.confirmPassword ? 'input-error' : ''} />
              {errors.confirmPassword && <span className="error-msg">{errors.confirmPassword}</span>}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
            {loading ? <span className="spinner" /> : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/">Sign in here</Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
