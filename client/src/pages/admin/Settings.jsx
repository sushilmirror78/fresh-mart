import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import Loader from '../../components/common/Loader';
import { settingsService } from '../../services/settingsService';
import { useStore } from '../../context/StoreContext';

const AdminSettings = () => {
  const { refreshSettings } = useStore();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsService
      .getSettings()
      .then((res) => setForm(res.data))
      .catch(() => toast.error('Failed to load store settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateSettings({
        storeName: form.storeName,
        brandName: form.brandName,
        tagline: form.tagline,
        announcementText: form.announcementText,
        phone: form.phone,
        whatsappNumber: form.whatsappNumber,
        email: form.email,
        address: form.address,
        city: form.city,
        state: form.state,
        pinCode: form.pinCode,
        openingHours: form.openingHours,
        deliveryCharge: Number(form.deliveryCharge || 0),
        minOrderValue: Number(form.minOrderValue || 0),
        freeDeliveryThreshold: Number(form.freeDeliveryThreshold || 0),
        upiEnabled: Boolean(form.upiEnabled),
        upiId: form.upiId || '',
        upiNote: form.upiNote || '',
        heroBanner: form.heroBanner || {},
        socialLinks: form.socialLinks || {},
      });
      await refreshSettings();
      toast.success('Store settings saved!');
    } catch (err) {
      toast.error(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Store Settings" subtitle="Manage business info, delivery rules, UPI & banners">
      {loading || !form ? (
        <Loader text="Loading settings..." />
      ) : (
        <form className="admin-card" onSubmit={handleSubmit} style={{ maxWidth: 920 }}>
          <h2 className="admin-card-title" style={{ marginBottom: 16 }}>Business Details</h2>
          <div className="form-grid-2" style={{ gap: 16, marginBottom: 24 }}>
            <div className="form-group">
              <label className="form-label">Brand Name</label>
              <input
                type="text"
                className="form-control"
                value={form.brandName || ''}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Store / Legal Name</label>
              <input
                type="text"
                className="form-control"
                value={form.storeName || ''}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input
                type="text"
                className="form-control"
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">WhatsApp Number</label>
              <input
                type="text"
                className="form-control"
                value={form.whatsappNumber || ''}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tagline</label>
              <input
                type="text"
                className="form-control"
                value={form.tagline || ''}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Opening Hours</label>
              <input
                type="text"
                className="form-control"
                value={form.openingHours || ''}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Full Address</label>
              <input
                type="text"
                className="form-control"
                value={form.address || ''}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-control"
                value={form.city || ''}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input
                type="text"
                className="form-control"
                value={form.state || ''}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">PIN Code</label>
              <input
                type="text"
                className="form-control"
                value={form.pinCode || ''}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Announcement Bar Text</label>
              <input
                type="text"
                className="form-control"
                value={form.announcementText || ''}
                onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              />
            </div>
          </div>

          <h2 className="admin-card-title" style={{ marginBottom: 16 }}>Delivery & Payment Rules</h2>
          <div className="form-grid-3" style={{ gap: 16, marginBottom: 18 }}>
            <div className="form-group">
              <label className="form-label">Delivery Charge (₹)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.deliveryCharge ?? 0}
                onChange={(e) => setForm({ ...form, deliveryCharge: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Min Order Value (₹)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.minOrderValue ?? 0}
                onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Free Delivery Above (₹)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.freeDeliveryThreshold ?? 0}
                onChange={(e) => setForm({ ...form, freeDeliveryThreshold: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={Boolean(form.upiEnabled)}
                onChange={(e) => setForm({ ...form, upiEnabled: e.target.checked })}
              />
              <span>Enable UPI Payment Option (arranged directly with store)</span>
            </label>

            {form.upiEnabled && (
              <div className="form-grid-2" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Store UPI ID</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.upiId || ''}
                    onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                    placeholder="yourstore@upi"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">UPI Instruction Note</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.upiNote || ''}
                    onChange={(e) => setForm({ ...form, upiNote: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>

          <h2 className="admin-card-title" style={{ marginBottom: 16 }}>Homepage Banner</h2>
          <div className="form-grid-2" style={{ gap: 16, marginBottom: 24 }}>
            <div className="form-group">
              <label className="form-label">Hero Subtitle</label>
              <textarea
                className="form-control"
                value={form.heroBanner?.subtitle || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    heroBanner: { ...(form.heroBanner || {}), subtitle: e.target.value },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label className="form-label">CTA Button Text</label>
              <input
                type="text"
                className="form-control"
                value={form.heroBanner?.ctaText || 'Shop Now'}
                onChange={(e) =>
                  setForm({
                    ...form,
                    heroBanner: { ...(form.heroBanner || {}), ctaText: e.target.value },
                  })
                }
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={17} /> {saving ? 'Saving Settings...' : 'Save Settings'}
          </button>
        </form>
      )}
    </AdminLayout>
  );
};

export default AdminSettings;
