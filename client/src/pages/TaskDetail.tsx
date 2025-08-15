import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  notification_title: string;
  notification_description: string;
  hazard_type: string;
  severity: string;
  il: string;
  ilce: string;
  mahalle: string;
  photo_url?: string;
  assigned_to_name: string;
  assigned_by_name: string;
  created_at: string;
}

interface TaskUpdate {
  id: number;
  status: string;
  notes: string;
  user_name: string;
  created_at: string;
}

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [updates, setUpdates] = useState<TaskUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchTaskDetail();
    }
  }, [id]);

  const fetchTaskDetail = async () => {
    try {
      const response = await api.get(`/tasks/${id}`);
      setTask(response.data.task);
      setUpdates(response.data.updates || []);
    } catch (error: any) {
      setError('Görev detayları yüklenirken hata oluştu');
      console.error('Task detail fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'acil': return '#dc3545';
      case 'yuksek': return '#fd7e14';
      case 'orta': return '#ffc107';
      case 'dusuk': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'tamamlandi': return '#28a745';
      case 'devam_ediyor': return '#007bff';
      case 'beklemede': return '#6c757d';
      case 'iptal': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'beklemede': return 'Beklemede';
      case 'devam_ediyor': return 'Devam Ediyor';
      case 'tamamlandi': return 'Tamamlandı';
      case 'iptal': return 'İptal';
      default: return status;
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'acil': return 'Acil';
      case 'yuksek': return 'Yüksek';
      case 'orta': return 'Orta';
      case 'dusuk': return 'Düşük';
      default: return priority;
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

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Görev detayları yükleniyor...</div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="container">
        <div className="alert alert-danger">
          Görev bulunamadı
        </div>
        <Link to="/tasks" className="btn btn-primary">
          Görevlere Dön
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Görev Detayı</h2>
          <Link to="/tasks" className="btn btn-primary">
            ← Görevlere Dön
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gap: '20px' }}>
          {/* Görev Bilgileri */}
          <div className="card">
            <h3>Görev Bilgileri</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              <div>
                <h4>{task.title}</h4>
                <p style={{ color: '#666' }}>{task.description || 'Açıklama bulunmuyor'}</p>
                
                <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                  <span
                    style={{
                      padding: '6px 12px',
                      borderRadius: '4px',
                      fontSize: '0.9rem',
                      backgroundColor: getPriorityColor(task.priority),
                      color: 'white'
                    }}
                  >
                    {getPriorityText(task.priority)} Öncelik
                  </span>
                  <span
                    style={{
                      padding: '6px 12px',
                      borderRadius: '4px',
                      fontSize: '0.9rem',
                      backgroundColor: getStatusColor(task.status),
                      color: 'white'
                    }}
                  >
                    {getStatusText(task.status)}
                  </span>
                </div>
              </div>

              <div>
                <h4>Atama Bilgileri</h4>
                <div style={{ display: 'grid', gap: '10px', fontSize: '0.9rem' }}>
                  <div><strong>Atanan:</strong> {task.assigned_to_name}</div>
                  <div><strong>Atayan:</strong> {task.assigned_by_name}</div>
                  <div><strong>Oluşturulma:</strong> {new Date(task.created_at).toLocaleDateString('tr-TR')}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bildirim Bilgileri */}
          <div className="card">
            <h3>İlgili Bildirim</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              <div>
                <h4>{task.notification_title}</h4>
                <p style={{ color: '#666' }}>{task.notification_description || 'Açıklama bulunmuyor'}</p>
                
                <div style={{ display: 'grid', gap: '10px', marginTop: '15px', fontSize: '0.9rem' }}>
                  <div><strong>Tür:</strong> {getHazardTypeText(task.hazard_type)}</div>
                  <div><strong>Önem:</strong> {task.severity}</div>
                  <div><strong>Konum:</strong> {task.il}, {task.ilce}, {task.mahalle}</div>
                </div>
              </div>

              {task.photo_url && (
                <div>
                  <h4>Bildirim Fotoğrafı</h4>
                  <img
                    src={`http://localhost:5000${task.photo_url}`}
                    alt="Bildirim fotoğrafı"
                    style={{
                      width: '100%',
                      maxWidth: '300px',
                      height: 'auto',
                      borderRadius: '8px'
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Güncellemeler */}
          {updates.length > 0 && (
            <div className="card">
              <h3>Görev Güncellemeleri</h3>
              <div style={{ display: 'grid', gap: '15px' }}>
                {updates.map((update) => (
                  <div key={update.id} style={{ border: '1px solid #e9ecef', padding: '15px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span
                        style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '0.8rem',
                          backgroundColor: getStatusColor(update.status),
                          color: 'white'
                        }}
                      >
                        {getStatusText(update.status)}
                      </span>
                      <span style={{ fontSize: '0.9rem', color: '#666' }}>
                        {new Date(update.created_at).toLocaleDateString('tr-TR')}
                      </span>
                    </div>
                    <p style={{ margin: '10px 0' }}>{update.notes}</p>
                    <div style={{ fontSize: '0.8rem', color: '#666' }}>
                      Güncelleyen: {update.user_name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;
