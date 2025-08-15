import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface ReportData {
  notification_stats: {
    total_notifications: number;
    pending: number;
    completed: number;
  };
  task_stats: {
    total_tasks: number;
    completed_tasks: number;
  };
  risk_areas: Array<{
    il: string;
    ilce: string;
    mahalle: string;
    notification_count: number;
  }>;
}

const Reports: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [overviewResponse, riskMapResponse] = await Promise.all([
        api.get('/reports/overview'),
        api.get('/reports/risk-map')
      ]);

      setReportData({
        notification_stats: overviewResponse.data.notification_stats,
        task_stats: overviewResponse.data.task_stats,
        risk_areas: riskMapResponse.data.risk_areas || []
      });
    } catch (error: any) {
      setError('Raporlar yüklenirken hata oluştu');
      console.error('Reports fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Raporlar yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>📊 Sistem Raporları</h2>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {reportData && (
          <div style={{ display: 'grid', gap: '30px' }}>
            {/* Genel İstatistikler */}
            <div className="card">
              <h3>📈 Genel İstatistikler</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#007bff' }}>
                    {reportData.notification_stats.total_notifications}
                  </div>
                  <div>Toplam Bildirim</div>
                </div>
                
                <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffc107' }}>
                    {reportData.notification_stats.pending}
                  </div>
                  <div>Bekleyen Bildirim</div>
                </div>
                
                <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                    {reportData.notification_stats.completed}
                  </div>
                  <div>Tamamlanan Bildirim</div>
                </div>
                
                <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#007bff' }}>
                    {reportData.task_stats.total_tasks}
                  </div>
                  <div>Toplam Görev</div>
                </div>
                
                <div style={{ textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                    {reportData.task_stats.completed_tasks}
                  </div>
                  <div>Tamamlanan Görev</div>
                </div>
              </div>
            </div>

            {/* Risk Haritası */}
            {reportData.risk_areas.length > 0 && (
              <div className="card">
                <h3>🗺️ Riskli Bölgeler</h3>
                <p style={{ color: '#666', marginBottom: '20px' }}>
                  En çok bildirim alan bölgeler (3 veya daha fazla bildirim)
                </p>
                
                <div style={{ display: 'grid', gap: '15px' }}>
                  {reportData.risk_areas.map((area, index) => (
                    <div key={index} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      padding: '15px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px',
                      border: '1px solid #e9ecef'
                    }}>
                      <div>
                        <strong>{area.il}, {area.ilce}</strong>
                        <div style={{ color: '#666', fontSize: '0.9rem' }}>
                          {area.mahalle}
                        </div>
                      </div>
                      <div style={{ 
                        padding: '6px 12px',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        borderRadius: '20px',
                        fontSize: '0.9rem',
                        fontWeight: 'bold'
                      }}>
                        {area.notification_count} Bildirim
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Performans Metrikleri */}
            <div className="card">
              <h3>📊 Performans Metrikleri</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                <div>
                  <h4>Bildirim Tamamlama Oranı</h4>
                  <div style={{ 
                    width: '100%', 
                    height: '20px', 
                    backgroundColor: '#e9ecef', 
                    borderRadius: '10px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${reportData.notification_stats.total_notifications > 0 ? (reportData.notification_stats.completed / reportData.notification_stats.total_notifications) * 100 : 0}%`,
                      height: '100%',
                      backgroundColor: '#28a745',
                      transition: 'width 0.3s ease'
                    }}></div>
                  </div>
                  <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#666' }}>
                    {reportData.notification_stats.total_notifications > 0 
                      ? `${((reportData.notification_stats.completed / reportData.notification_stats.total_notifications) * 100).toFixed(1)}%`
                      : '0%'
                    } tamamlandı
                  </div>
                </div>

                <div>
                  <h4>Görev Tamamlama Oranı</h4>
                  <div style={{ 
                    width: '100%', 
                    height: '20px', 
                    backgroundColor: '#e9ecef', 
                    borderRadius: '10px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${reportData.task_stats.total_tasks > 0 ? (reportData.task_stats.completed_tasks / reportData.task_stats.total_tasks) * 100 : 0}%`,
                      height: '100%',
                      backgroundColor: '#007bff',
                      transition: 'width 0.3s ease'
                    }}></div>
                  </div>
                  <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#666' }}>
                    {reportData.task_stats.total_tasks > 0 
                      ? `${((reportData.task_stats.completed_tasks / reportData.task_stats.total_tasks) * 100).toFixed(1)}%`
                      : '0%'
                    } tamamlandı
                  </div>
                </div>
              </div>
            </div>

            {/* Sistem Durumu */}
            <div className="card">
              <h3>🔧 Sistem Durumu</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div style={{ 
                  padding: '15px', 
                  backgroundColor: reportData.notification_stats.pending > 10 ? '#fff3cd' : '#d4edda',
                  border: `1px solid ${reportData.notification_stats.pending > 10 ? '#ffeaa7' : '#c3e6cb'}`,
                  borderRadius: '8px'
                }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                    Bekleyen Bildirimler
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                    {reportData.notification_stats.pending}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>
                    {reportData.notification_stats.pending > 10 ? '⚠️ Dikkat gerekli' : '✅ Normal seviye'}
                  </div>
                </div>

                <div style={{ 
                  padding: '15px', 
                  backgroundColor: '#d4edda',
                  border: '1px solid #c3e6cb',
                  borderRadius: '8px'
                }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                    Aktif Görevler
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                    {reportData.task_stats.total_tasks - reportData.task_stats.completed_tasks}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>
                    Devam eden görevler
                  </div>
                </div>

                <div style={{ 
                  padding: '15px', 
                  backgroundColor: '#d1ecf1',
                  border: '1px solid #bee5eb',
                  borderRadius: '8px'
                }}>
                  <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                    Riskli Bölge Sayısı
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                    {reportData.risk_areas.length}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>
                    Öncelikli müdahale gereken
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
