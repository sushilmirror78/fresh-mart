import { createContext, useState, useEffect, useCallback, useContext } from 'react';
import toast from 'react-hot-toast';

const WISHLIST_STORAGE_KEY = 'fresh_mart_wishlist_v1';

export const WishlistContext = createContext(null);

const readStoredWishlist = () => {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const WishlistProvider = ({ children }) => {
  const [items, setItems] = useState(readStoredWishlist);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const isWishlisted = useCallback(
    (productId) => items.some((item) => item._id === productId),
    [items]
  );

  const toggleWishlist = useCallback((product) => {
    if (!product || !product._id) return;
    setItems((prev) => {
      const exists = prev.some((item) => item._id === product._id);
      if (exists) {
        toast.success(`Removed ${product.name} from wishlist`);
        return prev.filter((item) => item._id !== product._id);
      }
      toast.success(`Saved ${product.name} to wishlist`);
      return [product, ...prev];
    });
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item._id !== productId));
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        items,
        wishlistCount: items.length,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
