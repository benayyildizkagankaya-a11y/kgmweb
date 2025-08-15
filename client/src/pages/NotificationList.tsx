import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

interface Notification {
  id: number;
  title: string;
  description: string;
  hazard_type: string;
  severity: string;
  il: string;
  ilce: string;
  mahalle: string;
  status: string;
  created_at: string;
  user_name: string;
  photo_url?: string;
}

const NotificationList: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.notifications);
    } catch (error: any) {
      setError('Bildirimler yüklenirken hata oluştu');
      console.error('Notifications fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getHazardTypeText = (type: string) => {
    switch (type) {
      case 'cukur': return 'Yol Çukuru';
      case 'trafik_kazasi': return 'Trafik Kazası';
      case 'yol_kapanmasi': return 'Yol Kapanması';
      case 'kopru_hasari': return 'Köprü Hasarı';
      case 'diger': return 'Diğer';
      default: return type;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'kritik': return '#dc3545';
      case 'yuksek': return '#fd7e14';
      case 'orta': return '#ffc107';
      case 'dusuk': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'beklemede': return 'Beklemede';
      case 'inceleniyor': return 'İnceleniyor';
      case 'gorev_atandi': return 'Görev Atandı';
      case 'tamamlandi': return 'Tamamlandı';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'tamamlandi': return '#28a745';
      case 'gorev_atandi': return '#007bff';
      case 'inceleniyor': return '#ffc107';
      case 'beklemede': return '#6c757d';
      default: return '#6c757d';
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Bildirimler yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Bildirimler</h2>
          <Link to="/notification/new" className="btn btn-primary">
            📝 Yeni Bildirim
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="text-center" style={{ padding: '40px' }}>
            <p>Henüz bildirim bulunmuyor.</p>
            <Link to="/notification/new" className="btn btn-primary">
              İlk Bildirimi Oluştur
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '20px' }}>
            {notifications.map((notification) => (
              <div key={notification.id} className="card" style={{ border: '1px solid #e9ecef' }}>
                <div style={{ display: 'flex', gap: '20px' }}>
                  {notification.photo_url && (
                    <div style={{ flexShrink: 0 }}>
                      <img
                        src={`http://localhost:5000${notification.photo_url}`}
                        alt="Bildirim fotoğrafı"
                        style={{
                          width: '100px',
                          height: '100px',
                          objectFit: 'cover',
                          borderRadius: '8px'
                        }}
                      />
                    </div>
                  )}
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{notification.title}</h3>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <span
                          style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '0.8rem',
                            backgroundColor: getSeverityColor(notification.severity),
                            color: 'white'
                          }}
                        >
                          {notification.severity.toUpperCase()}
                        </span>
                        <span
                          style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '0.8rem',
                            backgroundColor: getStatusColor(notification.status),
                            color: 'white'
                          }}
                        >
                          {getStatusText(notification.status)}
                        </span>
                      </div>
                    </div>

                    <p style={{ margin: '10px 0', color: '#666' }}>
                      {notification.description || 'Açıklama bulunmuyor'}
                    </p>

                    <div style={{ display: 'flex', gap: '20px', fontSize: '0.9rem', color: '#666' }}>
                      <div>
                        <strong>Tür:</strong> {getHazardTypeText(notification.hazard_type)}
                      </div>
                      <div>
                        <strong>Konum:</strong> {notification.il}, {notification.ilce}, {notification.mahalle}
                      </div>
                      <div>
                        <strong>Bildiren:</strong> {notification.user_name}
                      </div>
                      <div>
                        <strong>Tarih:</strong> {new Date(notification.created_at).toLocaleDateString('tr-TR')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationList;
