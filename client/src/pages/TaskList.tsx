import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  notification_title: string;
  hazard_type: string;
  il: string;
  ilce: string;
  assigned_to_name: string;
  assigned_by_name: string;
  created_at: string;
}

const TaskList: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data.tasks);
    } catch (error: any) {
      setError('Görevler yüklenirken hata oluştu');
      console.error('Tasks fetch error:', error);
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

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Görevler yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Görevler</h2>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {tasks.length === 0 ? (
          <div className="text-center" style={{ padding: '40px' }}>
            <p>Henüz görev bulunmuyor.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '20px' }}>
            {tasks.map((task) => (
              <div key={task.id} className="card" style={{ border: '1px solid #e9ecef' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{task.title}</h3>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        backgroundColor: getPriorityColor(task.priority),
                        color: 'white'
                      }}
                    >
                      {getPriorityText(task.priority)}
                    </span>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        backgroundColor: getStatusColor(task.status),
                        color: 'white'
                      }}
                    >
                      {getStatusText(task.status)}
                    </span>
                  </div>
                </div>

                <p style={{ margin: '10px 0', color: '#666' }}>
                  {task.description || 'Açıklama bulunmuyor'}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', fontSize: '0.9rem', color: '#666' }}>
                  <div>
                    <strong>Bildirim:</strong> {task.notification_title}
                  </div>
                  <div>
                    <strong>Konum:</strong> {task.il}, {task.ilce}
                  </div>
                  <div>
                    <strong>Atanan:</strong> {task.assigned_to_name}
                  </div>
                  <div>
                    <strong>Atayan:</strong> {task.assigned_by_name}
                  </div>
                  <div>
                    <strong>Oluşturulma:</strong> {new Date(task.created_at).toLocaleDateString('tr-TR')}
                  </div>
                </div>

                <div style={{ marginTop: '15px' }}>
                  <Link to={`/tasks/${task.id}`} className="btn btn-primary" style={{ fontSize: '0.9rem' }}>
                    Detayları Görüntüle
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
