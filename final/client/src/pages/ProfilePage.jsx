import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <div className="card cardPad">
        <h2 style={{ margin: 0, fontWeight: 900 }}>Профіль</h2>
        <p className="hint">Базові дані користувача (редагування можна додати окремим endpoint)</p>

        <div className="sep" />

        <div className="row">
          <div className="card cardPad" style={{ flex: 1, minWidth: 240 }}>
            <div className="label">ПІБ</div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{user?.fullName || '—'}</div>
          </div>

          <div className="card cardPad" style={{ flex: 1, minWidth: 240 }}>
            <div className="label">Email</div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{user?.email || '—'}</div>
          </div>

          <div className="card cardPad" style={{ flex: 1, minWidth: 240 }}>
            <div className="label">Роль</div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{user?.role || 'customer'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
