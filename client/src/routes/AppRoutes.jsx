import { Routes, Route, Navigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import CartDrawer from '../components/common/CartDrawer';
import WishlistDrawer from '../components/common/WishlistDrawer';
import LocationModal from '../components/common/LocationModal';
import AccountModal from '../components/common/AccountModal';
import ProtectedRoute from '../components/common/ProtectedRoute';
import { useCart } from '../hooks/useCart';

// Customer pages
import Home from '../pages/Home';
import Shop from '../pages/Shop';
import ProductDetailsPage from '../pages/ProductDetails';
import CategoriesPage from '../pages/Categories';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import OrderSuccess from '../pages/OrderSuccess';
import MyOrders from '../pages/MyOrders';
import About from '../pages/About';
import Contact from '../pages/Contact';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import TermsConditions from '../pages/TermsConditions';
import NotFound from '../pages/NotFound';

// Admin pages
import AdminLogin from '../pages/admin/AdminLogin';
import Dashboard from '../pages/admin/Dashboard';
import AdminProducts from '../pages/admin/Products';
import AddProduct from '../pages/admin/AddProduct';
import EditProduct from '../pages/admin/EditProduct';
import AdminCategories from '../pages/admin/Categories';
import AdminOrders from '../pages/admin/Orders';
import AdminOrderDetails from '../pages/admin/OrderDetails';
import AdminCustomers from '../pages/admin/Customers';
import AdminInventory from '../pages/admin/Inventory';
import AdminCoupons from '../pages/admin/Coupons';
import AdminSettings from '../pages/admin/Settings';

const StorefrontLayout = ({ children }) => {
  const { itemCount } = useCart();
  return (
    <div className="app-shell">
      <Header />
      <main className={`main-content ${itemCount > 0 ? 'has-mobile-cart' : ''}`}>
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <LocationModal />
      <AccountModal />
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Customer Storefront Routes */}
      <Route path="/" element={<StorefrontLayout><Home /></StorefrontLayout>} />
      <Route path="/shop" element={<StorefrontLayout><Shop /></StorefrontLayout>} />
      <Route path="/product/:id" element={<StorefrontLayout><ProductDetailsPage /></StorefrontLayout>} />
      <Route path="/categories" element={<StorefrontLayout><CategoriesPage /></StorefrontLayout>} />
      <Route path="/cart" element={<StorefrontLayout><Cart /></StorefrontLayout>} />
      <Route path="/checkout" element={<StorefrontLayout><Checkout /></StorefrontLayout>} />
      <Route path="/order-success" element={<StorefrontLayout><OrderSuccess /></StorefrontLayout>} />
      <Route path="/my-orders" element={<StorefrontLayout><MyOrders /></StorefrontLayout>} />
      <Route path="/about" element={<StorefrontLayout><About /></StorefrontLayout>} />
      <Route path="/contact" element={<StorefrontLayout><Contact /></StorefrontLayout>} />
      <Route path="/privacy-policy" element={<StorefrontLayout><PrivacyPolicy /></StorefrontLayout>} />
      <Route path="/terms-conditions" element={<StorefrontLayout><TermsConditions /></StorefrontLayout>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin/dashboard"
        element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
      />
      <Route
        path="/admin/products"
        element={<ProtectedRoute><AdminProducts /></ProtectedRoute>}
      />
      <Route
        path="/admin/products/add"
        element={<ProtectedRoute><AddProduct /></ProtectedRoute>}
      />
      <Route
        path="/admin/products/edit/:id"
        element={<ProtectedRoute><EditProduct /></ProtectedRoute>}
      />
      <Route
        path="/admin/categories"
        element={<ProtectedRoute><AdminCategories /></ProtectedRoute>}
      />
      <Route
        path="/admin/orders"
        element={<ProtectedRoute><AdminOrders /></ProtectedRoute>}
      />
      <Route
        path="/admin/orders/:id"
        element={<ProtectedRoute><AdminOrderDetails /></ProtectedRoute>}
      />
      <Route
        path="/admin/customers"
        element={<ProtectedRoute><AdminCustomers /></ProtectedRoute>}
      />
      <Route
        path="/admin/inventory"
        element={<ProtectedRoute><AdminInventory /></ProtectedRoute>}
      />
      <Route
        path="/admin/coupons"
        element={<ProtectedRoute><AdminCoupons /></ProtectedRoute>}
      />
      <Route
        path="/admin/settings"
        element={<ProtectedRoute><AdminSettings /></ProtectedRoute>}
      />

      {/* 404 */}
      <Route path="*" element={<StorefrontLayout><NotFound /></StorefrontLayout>} />
    </Routes>
  );
};

export default AppRoutes;
