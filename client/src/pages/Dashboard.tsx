import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

interface DashboardStats {
  total_notifications: number;
  pending: number;
  completed: number;
  total_tasks: number;
  completed_tasks: number;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/reports/overview');
        setStats(response.data);
      } catch (error: any) {
        setError('İstatistikler yüklenirken hata oluştu');
        console.error('Dashboard stats error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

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

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Hoş Geldiniz, {user?.full_name}!</h1>
        <p>Kullanıcı Türü: {getUserTypeText(user?.user_type || '')}</p>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {stats && (
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3>📊 Bildirim İstatistikleri</h3>
            <div className="stat-number">{stats.total_notifications}</div>
            <p>Toplam Bildirim</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
              <div>
                <strong>{stats.pending}</strong>
                <div>Bekleyen</div>
              </div>
              <div>
                <strong>{stats.completed}</strong>
                <div>Tamamlanan</div>
              </div>
            </div>
          </div>

          <div className="dashboard-card">
            <h3>✅ Görev İstatistikleri</h3>
            <div className="stat-number">{stats.total_tasks}</div>
            <p>Toplam Görev</p>
            <div style={{ marginTop: '10px' }}>
              <strong>{stats.completed_tasks}</strong>
              <div>Tamamlanan Görev</div>
            </div>
          </div>

          <div className="dashboard-card">
            <h3>🚨 Hızlı Erişim</h3>
            <div className="quick-actions">
              <Link to="/notification/new" className="quick-action-btn">
                📝 Yeni Bildirim
              </Link>
              <Link to="/notifications" className="quick-action-btn">
                📋 Bildirimleri Görüntüle
              </Link>
              <Link to="/tasks" className="quick-action-btn">
                ✅ Görevleri Görüntüle
              </Link>
              {user && ['yonetici', 'admin'].includes(user.user_type) && (
                <Link to="/reports" className="quick-action-btn">
                  📊 Raporları Görüntüle
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h3>🎯 Sistem Özellikleri</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div>
            <h4>📱 Vatandaş Bildirimleri</h4>
            <ul>
              <li>Yol tehlikelerini fotoğraf ile bildirin</li>
              <li>Manuel konum girişi</li>
              <li>Bildirim takibi</li>
            </ul>
          </div>
          
          <div>
            <h4>🔧 Bakım Takibi</h4>
            <ul>
              <li>Görev atama ve takip</li>
              <li>Durum güncellemeleri</li>
              <li>Ekip koordinasyonu</li>
            </ul>
          </div>
          
          <div>
            <h4>📊 Raporlama</h4>
            <ul>
              <li>İstatistiksel analizler</li>
              <li>Performans raporları</li>
              <li>Risk haritalaması</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
