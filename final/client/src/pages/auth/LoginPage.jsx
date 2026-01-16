import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('customer@shop.com');
  const [password, setPassword] = useState('customer123');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login({ email, password });
      toast.success('Успішний вхід');
      const redirect = location.state?.from || (data.user?.role === 'admin' ? '/admin' : '/');
      nav(redirect, { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Помилка входу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 520 }}>
      <div className="card cardPad">
        <h2 style={{ margin: 0, fontWeight: 900 }}>Вхід</h2>
        <p className="hint">Тест: customer@shop.com / customer123 або admin@shop.com / admin123</p>

        <form onSubmit={onSubmit}>
          <div className="field">
            <div className="label">Email</div>
            <input className="input" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </div>
          <div className="field">
            <div className="label">Пароль</div>
            <input className="input" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </div>

          <button className="btn primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Вхід…' : 'Увійти'}
          </button>
        </form>

        <div className="sep" />

        <div className="hint">
          Немає акаунта? <Link to="/register" style={{ color: 'var(--accent)' }}>Реєстрація</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
