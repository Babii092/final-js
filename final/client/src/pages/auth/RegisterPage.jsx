import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const nav = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (fullName.trim().length < 3) return toast.error('Вкажи ПІБ (мін. 3 символи)');
    if (!email.includes('@')) return toast.error('Некоректний email');
    if (password.length < 6) return toast.error('Пароль мін. 6 символів');

    setLoading(true);
    try {
      await register({ fullName, email, password });
      toast.success('Акаунт створено');
      nav('/', { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Помилка реєстрації');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <div className="card cardPad">
        <h2 style={{ margin: 0, fontWeight: 900 }}>Реєстрація</h2>
        <p className="hint">Створи акаунт покупця (customer)</p>

        <form onSubmit={onSubmit}>
          <div className="field">
            <div className="label">ПІБ</div>
            <input className="input" value={fullName} onChange={(e)=>setFullName(e.target.value)} placeholder="Іван Петренко" />
          </div>
          <div className="field">
            <div className="label">Email</div>
            <input className="input" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="email@gmail.com" />
          </div>
          <div className="field">
            <div className="label">Пароль</div>
            <input className="input" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </div>

          <button className="btn primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Створення…' : 'Створити акаунт'}
          </button>
        </form>

        <div className="sep" />

        <div className="hint">
          Вже є акаунт? <Link to="/login" style={{ color: 'var(--accent)' }}>Вхід</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
