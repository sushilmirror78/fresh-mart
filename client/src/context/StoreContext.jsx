import { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { settingsService } from '../services/settingsService';
import { DEFAULT_STORE } from '../utils/constants';
import { DELIVERY_LOCATIONS } from '../data/catalog';

export const StoreContext = createContext(null);

const LOCATION_STORAGE_KEY = 'fresh_mart_location_v1';
const ACCOUNT_STORAGE_KEY = 'fresh_mart_account_v1';

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const StoreProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    ...DEFAULT_STORE,
    deliveryCharge: 29,
    freeDeliveryThreshold: 499,
    announcementText:
      'Free express delivery on orders above ₹499  •  Use code FRESH10 for 10% OFF your basket',
  });
  const [loading, setLoading] = useState(true);

  const [selectedLocation, setSelectedLocation] = useState(() =>
    readStorage(LOCATION_STORAGE_KEY, DELIVERY_LOCATIONS[0])
  );
  const [account, setAccount] = useState(() =>
    readStorage(ACCOUNT_STORAGE_KEY, { signedIn: false, name: '', phone: '', email: '' })
  );

  // Global slide-over drawers & modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await settingsService.getSettings();
      if (res.data) {
        setSettings((prev) => ({ ...prev, ...res.data }));
      }
    } catch {
      // keep safe business defaults if API temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(selectedLocation));
    } catch {
      // ignore
    }
  }, [selectedLocation]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
    } catch {
      // ignore
    }
  }, [account]);

  const calculateDeliveryFee = useCallback(
    (amount) => {
      const base = Number(settings.deliveryCharge || 0);
      const threshold = Number(settings.freeDeliveryThreshold || 0);
      if (base <= 0 || amount <= 0) return 0;
      if (threshold > 0 && amount >= threshold) return 0;
      return base;
    },
    [settings.deliveryCharge, settings.freeDeliveryThreshold]
  );

  return (
    <StoreContext.Provider
      value={{
        settings,
        loading,
        refreshSettings,
        calculateDeliveryFee,
        selectedLocation,
        setSelectedLocation,
        account,
        setAccount,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isLocationModalOpen,
        setIsLocationModalOpen,
        isAccountModalOpen,
        setIsAccountModalOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
