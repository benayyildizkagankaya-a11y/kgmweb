import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface Vehicle {
  id: number;
  plate_number: string;
  vehicle_type: string;
  model: string;
  year: number;
  capacity: number;
  is_available: boolean;
  current_location_lat: number;
  current_location_lng: number;
  last_location_update: string;
  created_at: string;
}

const VehicleList: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data.vehicles);
    } catch (error: any) {
      setError('Araçlar yüklenirken hata oluştu');
      console.error('Vehicles fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAvailabilityColor = (available: boolean) => {
    return available ? '#28a745' : '#dc3545';
  };

  const getAvailabilityText = (available: boolean) => {
    return available ? 'Müsait' : 'Meşgul';
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Araçlar yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Araç Takibi</h2>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {vehicles.length === 0 ? (
          <div className="text-center" style={{ padding: '40px' }}>
            <p>Henüz araç bulunmuyor.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '20px' }}>
            {vehicles.map((vehicle) => (
              <div key={vehicle.id} className="card" style={{ border: '1px solid #e9ecef' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{vehicle.plate_number}</h3>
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
                      {vehicle.vehicle_type}
                    </span>
                    <span
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        backgroundColor: getAvailabilityColor(vehicle.is_available),
                        color: 'white'
                      }}
                    >
                      {getAvailabilityText(vehicle.is_available)}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', fontSize: '0.9rem', color: '#666' }}>
                  <div>
                    <strong>Model:</strong> {vehicle.model || 'Belirtilmemiş'}
                  </div>
                  <div>
                    <strong>Yıl:</strong> {vehicle.year || 'Belirtilmemiş'}
                  </div>
                  <div>
                    <strong>Kapasite:</strong> {vehicle.capacity || 'Belirtilmemiş'}
                  </div>
                  <div>
                    <strong>Son Konum Güncellemesi:</strong> {vehicle.last_location_update ? new Date(vehicle.last_location_update).toLocaleDateString('tr-TR') : 'Bilinmiyor'}
                  </div>
                  <div>
                    <strong>Oluşturulma:</strong> {new Date(vehicle.created_at).toLocaleDateString('tr-TR')}
                  </div>
                </div>

                {vehicle.current_location_lat && vehicle.current_location_lng && (
                  <div style={{ marginTop: '15px', fontSize: '0.9rem', color: '#666' }}>
                    <strong>Mevcut Konum:</strong> {vehicle.current_location_lat.toFixed(6)}, {vehicle.current_location_lng.toFixed(6)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleList;
