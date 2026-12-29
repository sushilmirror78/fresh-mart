const { normalizePhone } = require('../utils/sanitize');

const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const buildWhatsAppOrderMessage = (order, storeSettings = {}) => {
  const brand = storeSettings.brandName || 'Fresh Mart';
  const store = storeSettings.storeName || 'Savariya Kirana Store';
  const addr = order.shippingAddress || {};
  const addressParts = [
    addr.houseNumber,
    addr.street,
    addr.landmark ? `Near ${addr.landmark}` : '',
    addr.city,
    addr.state,
    addr.pinCode ? `PIN: ${addr.pinCode}` : '',
  ].filter(Boolean);

  const itemLines = (order.items || []).map(
    (item, idx) =>
      `${idx + 1}. ${item.productName}${item.unit ? ` (${item.unit})` : ''} x ${item.quantity} = ${formatCurrency(item.itemTotal)}`
  );

  const lines = [
    `*New Order — ${brand} (${store})*`,
    `Order ID: *${order.orderId}*`,
    `--------------------------------`,
    `*Customer:* ${order.customerDetails?.name || ''}`,
    `*Phone:* ${order.customerDetails?.phone || ''}`,
    order.customerDetails?.alternatePhone
      ? `*Alt Phone:* ${order.customerDetails.alternatePhone}`
      : null,
    `*Address:* ${addressParts.join(', ')}`,
    order.deliveryInstructions ? `*Note:* ${order.deliveryInstructions}` : null,
    `--------------------------------`,
    `*Order Items:*`,
    ...itemLines,
    `--------------------------------`,
    `Subtotal: ${formatCurrency(order.subtotal)}`,
    order.discount > 0
      ? `Discount${order.couponCode ? ` (${order.couponCode})` : ''}: -${formatCurrency(order.discount)}`
      : null,
    `Delivery Charges: ${order.deliveryFee > 0 ? formatCurrency(order.deliveryFee) : 'FREE'}`,
    `*Final Total: ${formatCurrency(order.totalAmount)}*`,
    `Payment Method: ${order.paymentMethod}`,
    order.paymentMethod === 'UPI'
      ? `(UPI payment to be arranged directly with the store)`
      : null,
    `--------------------------------`,
    `Please confirm my order. Thank you!`,
  ].filter((l) => l !== null);

  return lines.join('\n');
};

const generateWhatsAppUrl = (order, storeSettings = {}) => {
  const rawPhone =
    storeSettings.whatsappNumber ||
    process.env.STORE_WHATSAPP_NUMBER ||
    '6264589290';
  const normalized = normalizePhone(rawPhone);
  const fullNumber = `91${normalized}`;
  const message = buildWhatsAppOrderMessage(order, storeSettings);
  return {
    phone: fullNumber,
    message,
    url: `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`,
  };
};

module.exports = { buildWhatsAppOrderMessage, generateWhatsAppUrl };
