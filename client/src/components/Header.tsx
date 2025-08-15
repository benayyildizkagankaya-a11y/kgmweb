import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getUserTypeText = (userType: string) => {
    switch (userType) {
      case 'vatandas':
        return 'Vatandaş';
      case 'ekip_lideri':
        return 'Ekip Lideri';
      case 'yonetici':
        return 'Yönetici';
      case 'admin':
        return 'Admin';
      default:
        return userType;
    }
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
            KGM Bildirim Sistemi
          </Link>
        </div>
        
        <nav>
          <ul className="nav-menu">
            <li>
              <Link to="/">Ana Sayfa</Link>
            </li>
            <li>
              <Link to="/notification/new">Yeni Bildirim</Link>
            </li>
            <li>
              <Link to="/notifications">Bildirimler</Link>
            </li>
            <li>
              <Link to="/tasks">Görevler</Link>
            </li>
            {user && ['yonetici', 'admin'].includes(user.user_type) && (
              <>
                <li>
                  <Link to="/assets">Varlıklar</Link>
                </li>
                <li>
                  <Link to="/vehicles">Araçlar</Link>
                </li>
                <li>
                  <Link to="/reports">Raporlar</Link>
                </li>
              </>
            )}
          </ul>
        </nav>

        <div className="user-menu">
          <div className="user-info">
            <div>{user?.full_name}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>
              {getUserTypeText(user?.user_type || '')}
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Çıkış
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
