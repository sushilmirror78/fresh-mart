const buildInvoiceData = (order, storeSettings = {}) => {
  return {
    invoiceNumber: `INV-${order.orderId}`,
    issuedAt: order.createdAt || new Date(),
    store: {
      brandName: storeSettings.brandName || 'Fresh Mart',
      storeName: storeSettings.storeName || 'Savariya Kirana Store',
      address: storeSettings.address || 'Ratlam, Madhya Pradesh, India',
      pinCode: storeSettings.pinCode || '457001',
      phone: storeSettings.phone || '6264589290',
      whatsappNumber: storeSettings.whatsappNumber || '6264589290',
      openingHours: storeSettings.openingHours || '',
    },
    order: {
      orderId: order.orderId,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      customerDetails: order.customerDetails,
      shippingAddress: order.shippingAddress,
      deliveryInstructions: order.deliveryInstructions,
      items: order.items,
      subtotal: order.subtotal,
      couponCode: order.couponCode,
      discount: order.discount,
      deliveryFee: order.deliveryFee,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
    },
  };
};

module.exports = { buildInvoiceData };
