import { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import { couponService } from '../services/couponService';

const CART_STORAGE_KEY = 'fresh_mart_cart_v1';
const COUPON_STORAGE_KEY = 'fresh_mart_coupon_v1';

export const CartContext = createContext(null);

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const readStoredCoupon = () => {
  try {
    const raw = localStorage.getItem(COUPON_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readStoredCart);
  const [appliedCoupon, setAppliedCoupon] = useState(readStoredCoupon);
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [appliedCoupon]);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || !product._id) return false;
    if (!product.priceConfigured || Number(product.sellingPrice) <= 0) {
      toast.error('Price is not yet configured for this item. Please contact the store.');
      return false;
    }
    if (product.stockQuantity <= 0) {
      toast.error(`${product.name} is currently out of stock.`);
      return false;
    }

    const qtyToAdd = Math.max(1, Number(quantity) || 1);

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product._id);
      if (idx >= 0) {
        const current = prev[idx];
        const nextQty = Math.min(product.stockQuantity, current.quantity + qtyToAdd);
        if (nextQty === current.quantity) {
          toast.error(`Maximum available stock (${product.stockQuantity}) reached.`);
          return prev;
        }
        const updated = [...prev];
        updated[idx] = {
          ...current,
          quantity: nextQty,
          sellingPrice: product.sellingPrice,
          mrp: product.mrp,
          stockQuantity: product.stockQuantity,
          image: product.images?.[0]?.url || current.image,
        };
        toast.success(`Updated ${product.name} quantity to ${nextQty}`);
        return updated;
      }

      toast.success(`${product.name} added to cart`);
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          slug: product.slug,
          brand: product.brand || '',
          unit: product.unit || '',
          image: product.images?.[0]?.url || '',
          mrp: Number(product.mrp) || Number(product.sellingPrice),
          sellingPrice: Number(product.sellingPrice),
          stockQuantity: Number(product.stockQuantity),
          quantity: Math.min(product.stockQuantity, qtyToAdd),
        },
      ];
    });
    return true;
  }, []);

  const updateQuantity = useCallback((productId, nextQty) => {
    const qty = Number(nextQty);
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.productId !== productId) return item;
        const max = item.stockQuantity > 0 ? item.stockQuantity : 100;
        if (qty > max) {
          toast.error(`Only ${max} unit(s) available in stock.`);
          return { ...item, quantity: max };
        }
        return { ...item, quantity: qty };
      })
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
    toast.success('Item removed from cart');
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const subtotal = useMemo(
    () =>
      Math.round(
        items.reduce((sum, item) => sum + Number(item.sellingPrice) * Number(item.quantity), 0) *
          100
      ) / 100,
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.quantity), 0),
    [items]
  );

  // Recalculate coupon discount locally for preview (backend always re-validates on order!)
  const discount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    if (subtotal < Number(appliedCoupon.minOrderAmount || 0)) return 0;
    let d = 0;
    if (appliedCoupon.discountType === 'percentage') {
      d = (subtotal * Number(appliedCoupon.discountValue)) / 100;
      if (appliedCoupon.maxDiscount) {
        d = Math.min(d, Number(appliedCoupon.maxDiscount));
      }
    } else {
      d = Number(appliedCoupon.discountValue);
    }
    return Math.round(Math.min(d, subtotal) * 100) / 100;
  }, [appliedCoupon, subtotal]);

  const applyCoupon = useCallback(
    async (code) => {
      if (!code || !code.trim()) {
        toast.error('Please enter a coupon code.');
        return false;
      }
      if (subtotal <= 0) {
        toast.error('Add items to your cart before applying a coupon.');
        return false;
      }
      setCouponLoading(true);
      try {
        const res = await couponService.validateCoupon(code.trim().toUpperCase(), subtotal);
        setAppliedCoupon(res.data);
        toast.success(res.message || 'Coupon applied!');
        return true;
      } catch (err) {
        toast.error(err.message || 'Invalid coupon code.');
        return false;
      } finally {
        setCouponLoading(false);
      }
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    toast.success('Coupon removed');
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discount,
        appliedCoupon,
        couponLoading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
