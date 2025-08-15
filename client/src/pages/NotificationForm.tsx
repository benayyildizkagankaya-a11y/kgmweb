import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const NotificationForm: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    hazard_type: 'cukur',
    severity: 'orta',
    il: '',
    ilce: '',
    mahalle: '',
    latitude: '',
    longitude: ''
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhoto(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formDataToSend = new FormData();
      
      // Form verilerini ekle
      Object.entries(formData).forEach(([key, value]) => {
        if (value) {
          formDataToSend.append(key, value);
        }
      });

      // Fotoğraf ekle
      if (photo) {
        formDataToSend.append('photo', photo);
      }

      await api.post('/notifications', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess('Bildirim başarıyla oluşturuldu!');
      setTimeout(() => {
        navigate('/notifications');
      }, 2000);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Bildirim oluşturulurken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-container">
        <h2 className="form-title">Yeni Bildirim Oluştur</h2>
        
        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Başlık *</label>
            <input
              type="text"
              name="title"
              className="form-control"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Örn: Yol çukuru"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Açıklama</label>
            <textarea
              name="description"
              className="form-control"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Detaylı açıklama..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tehlike Türü *</label>
              <select
                name="hazard_type"
                className="form-control"
                value={formData.hazard_type}
                onChange={handleChange}
                required
              >
                <option value="cukur">Yol Çukuru</option>
                <option value="trafik_kazasi">Trafik Kazası</option>
                <option value="yol_kapanmasi">Yol Kapanması</option>
                <option value="kopru_hasari">Köprü Hasarı</option>
                <option value="diger">Diğer</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Önem Seviyesi *</label>
              <select
                name="severity"
                className="form-control"
                value={formData.severity}
                onChange={handleChange}
                required
              >
                <option value="dusuk">Düşük</option>
                <option value="orta">Orta</option>
                <option value="yuksek">Yüksek</option>
                <option value="kritik">Kritik</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">İl *</label>
              <input
                type="text"
                name="il"
                className="form-control"
                value={formData.il}
                onChange={handleChange}
                required
                placeholder="Örn: Ankara"
              />
            </div>

            <div className="form-group">
              <label className="form-label">İlçe *</label>
              <input
                type="text"
                name="ilce"
                className="form-control"
                value={formData.ilce}
                onChange={handleChange}
                required
                placeholder="Örn: Çankaya"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Mahalle *</label>
            <input
              type="text"
              name="mahalle"
              className="form-control"
              value={formData.mahalle}
              onChange={handleChange}
              required
              placeholder="Örn: Kızılay"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Enlem (İsteğe bağlı)</label>
              <input
                type="number"
                name="latitude"
                className="form-control"
                value={formData.latitude}
                onChange={handleChange}
                step="any"
                placeholder="Örn: 39.9334"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Boylam (İsteğe bağlı)</label>
              <input
                type="number"
                name="longitude"
                className="form-control"
                value={formData.longitude}
                onChange={handleChange}
                step="any"
                placeholder="Örn: 32.8597"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Fotoğraf (İsteğe bağlı)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="form-control"
            />
            <small className="text-muted">
              Maksimum dosya boyutu: 5MB. Desteklenen formatlar: JPG, PNG, GIF
            </small>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Bildirim oluşturuluyor...' : 'Bildirim Oluştur'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NotificationForm;
