import { useState } from 'react';
import { X, MapPin, Check, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../../context/StoreContext';
import { DELIVERY_LOCATIONS } from '../../data/catalog';

const LocationModal = () => {
  const {
    isLocationModalOpen,
    setIsLocationModalOpen,
    selectedLocation,
    setSelectedLocation,
  } = useStore();
  const [customPin, setCustomPin] = useState('');
  const [customArea, setCustomArea] = useState('');

  if (!isLocationModalOpen) return null;

  const handleSelect = (loc) => {
    setSelectedLocation(loc);
    toast.success(`Delivery location set to ${loc.label}`);
    setIsLocationModalOpen(false);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(customPin.trim())) {
      toast.error('Please enter a valid 6-digit PIN code.');
      return;
    }
    const label = customArea.trim()
      ? `${customArea.trim()} (${customPin.trim()})`
      : `PIN ${customPin.trim()}`;
    const customLoc = {
      id: `custom-${customPin.trim()}`,
      label,
      pinCode: customPin.trim(),
      eta: '25–40 mins',
    };
    setSelectedLocation(customLoc);
    toast.success(`Delivering to ${label}`);
    setCustomPin('');
    setCustomArea('');
    setIsLocationModalOpen(false);
  };

  return (
    <div
      className="modal-overlay"
      onClick={() => setIsLocationModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Select Delivery Location"
    >
      <div className="modal-content" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={() => setIsLocationModalOpen(false)}
          aria-label="Close location modal"
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MapPin size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: 19, margin: 0 }}>Choose Delivery Location</h3>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: 0 }}>
              Select your neighborhood for accurate delivery times & stock
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 18 }}>
          {DELIVERY_LOCATIONS.map((loc) => {
            const active = selectedLocation?.id === loc.id;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => handleSelect(loc)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: active
                    ? '1.5px solid var(--color-primary)'
                    : '1px solid var(--color-border)',
                  background: active ? 'var(--color-primary-light)' : '#fff',
                  textAlign: 'left',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{loc.label}</div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--color-text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      marginTop: 2,
                    }}
                  >
                    <Clock size={12} /> Express delivery in {loc.eta} • PIN {loc.pinCode}
                  </div>
                </div>
                {active && <Check size={18} color="var(--color-primary)" />}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleCustomSubmit}
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <label style={{ fontSize: 13, fontWeight: 600 }}>Or enter a custom PIN code</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 8 }}>
            <input
              type="text"
              placeholder="Area / Street (optional)"
              value={customArea}
              onChange={(e) => setCustomArea(e.target.value)}
              className="form-control"
            />
            <input
              type="text"
              placeholder="6-digit PIN"
              maxLength={6}
              value={customPin}
              onChange={(e) => setCustomPin(e.target.value.replace(/\D/g, ''))}
              className="form-control"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">
            Confirm Location
          </button>
        </form>
      </div>
    </div>
  );
};

export default LocationModal;
