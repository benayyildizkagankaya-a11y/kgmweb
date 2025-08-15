import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface Asset {
  id: number;
  name: string;
  asset_type: string;
  il: string;
  ilce: string;
  mahalle: string;
  status: string;
  last_maintenance_date: string;
  next_maintenance_date: string;
  created_at: string;
}

const AssetList: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      const response = await api.get('/assets');
      setAssets(response.data.assets);
    } catch (error: any) {
      setError('Varlıklar yüklenirken hata oluştu');
      console.error('Assets fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAssetTypeText = (type: string) => {
    switch (type) {
      case 'yol': return 'Yol';
      case 'kopru': return 'Köprü';
      case 'tunel': return 'Tünel';
      case 'trafik_isigi': return 'Trafik Işığı';
      case 'diger': return 'Diğer';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aktif': return '#28a745';
      case 'bakimda': return '#ffc107';
      case 'kapali': return '#dc3545';
      case 'yikik': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'aktif': return 'Aktif';
      case 'bakimda': return 'Bakımda';
      case 'kapali': return 'Kapalı';
      case 'yikik': return 'Yıkık';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Varlıklar yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Altyapı Varlıkları</h2>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {assets.length === 0 ? (
          <div className="text-center" style={{ padding: '40px' }}>
            <p>Henüz varlık bulunmuyor.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '20px' }}>
            {assets.map((asset) => (
              <div key={asset.id} className="card" style={{ border: '1px solid #e9ecef' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{asset.name}</h3>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        backgroundColor: '#007bff',
                        color: 'white'
                      }}
                    >
                      {getAssetTypeText(asset.asset_type)}
                    </span>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        backgroundColor: getStatusColor(asset.status),
                        color: 'white'
                      }}
                    >
                      {getStatusText(asset.status)}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', fontSize: '0.9rem', color: '#666' }}>
                  <div>
                    <strong>Konum:</strong> {asset.il}, {asset.ilce}, {asset.mahalle}
                  </div>
                  <div>
                    <strong>Son Bakım:</strong> {asset.last_maintenance_date ? new Date(asset.last_maintenance_date).toLocaleDateString('tr-TR') : 'Bilinmiyor'}
                  </div>
                  <div>
                    <strong>Sonraki Bakım:</strong> {asset.next_maintenance_date ? new Date(asset.next_maintenance_date).toLocaleDateString('tr-TR') : 'Planlanmamış'}
                  </div>
                  <div>
                    <strong>Oluşturulma:</strong> {new Date(asset.created_at).toLocaleDateString('tr-TR')}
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

export default AssetList;
