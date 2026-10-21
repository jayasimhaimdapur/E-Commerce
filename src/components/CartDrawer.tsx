import React, { useState } from 'react';
import { 
  X, Trash2, Plus, Minus, CheckCircle2, ArrowRight, Truck, ShoppingBag, 
  Tag, CreditCard, ShieldCheck, MapPin, Check, ArrowLeft, Smartphone, Building2, Banknote 
} from 'lucide-react';
import { CartItem, OrderRecord } from '../types/ecommerce';
import { formatINR } from '../utils/formatCurrency';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}) => {
  const [step, setStep] = useState<'cart' | 'shipping' | 'confirmed'>('cart');
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; percent: number; freeShipping: boolean } | null>(null);
  const [couponError, setCouponError] = useState('');

  // Indian Shipping & Localization Form
  const [shippingForm, setShippingForm] = useState({
    fullName: 'Jayasimha Imdapur',
    email: 'jayasimhaimdapur1312@gmail.com',
    address: '12th Main, 100 Feet Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    zipCode: '560038',
    country: 'India',
    paymentMethod: 'upi' as 'upi' | 'netbanking' | 'credit_card' | 'cod',
    upiApp: 'gpay' as 'gpay' | 'phonepe' | 'paytm' | 'other',
    upiId: 'jayasimha@okhdfcbank',
    selectedBank: 'HDFC'
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = appliedDiscount ? (subtotal * appliedDiscount.percent) / 100 : 0;
  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const gstRate = 0.18; // 18% GST (Standard Indian E-Commerce)
  const tax = taxableSubtotal * gstRate;
  
  const freeShippingThreshold = 5000.00; // Free delivery over ₹5,000
  const isFreeShipping = (appliedDiscount?.freeShipping) || (subtotal >= freeShippingThreshold);
  const shippingFee = items.length === 0 ? 0 : isFreeShipping ? 0 : 250.00;
  const grandTotal = taxableSubtotal + tax + shippingFee;
  const freeShippingRemaining = Math.max(0, freeShippingThreshold - subtotal);
  const shippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponCode.trim().toUpperCase();

    if (code === 'SPRINGBOOT10') {
      setAppliedDiscount({ code: 'SPRINGBOOT10', percent: 10, freeShipping: false });
    } else if (code === 'ANGULAR15') {
      setAppliedDiscount({ code: 'ANGULAR15', percent: 15, freeShipping: false });
    } else if (code === 'FREESHIP') {
      setAppliedDiscount({ code: 'FREESHIP', percent: 0, freeShipping: true });
    } else {
      setCouponError('Invalid promo code. Try "SPRINGBOOT10" (10% off) or "FREESHIP".');
      return;
    }
    setCouponCode('');
  };

  const handlePlaceOrder = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const order: OrderRecord = {
        id: `APX-IN-${Math.floor(100000 + Math.random() * 900000)}`,
        orderDate: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
        items: [...items],
        subtotal,
        tax,
        discount: discountAmount,
        shipping: shippingFee,
        total: grandTotal,
        customer: { ...shippingForm },
        paymentMethod: shippingForm.paymentMethod === 'cod' ? 'cod' : 'credit_card',
        status: 'CONFIRMED'
      };

      setPlacedOrder(order);
      setIsProcessing(false);
      setStep('confirmed');
      onClearCart();
    }, 1200);
  };

  const resetAll = () => {
    setStep('cart');
    setPlacedOrder(null);
    setAppliedDiscount(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-lg bg-white shadow-2xl flex flex-col border-l border-slate-200">
          
          {/* Header */}
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">
                {step === 'cart' && `Shopping Cart (${totalItemCount})`}
                {step === 'shipping' && 'Delivery & Payment (INR ₹)'}
                {step === 'confirmed' && 'Order Receipt'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stepper Tabs */}
          {step !== 'confirmed' && (
            <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span className={step === 'cart' ? 'text-blue-600' : 'text-slate-500'}>
                1. Review Items
              </span>
              <span>→</span>
              <span className={step === 'shipping' ? 'text-blue-600' : 'text-slate-500'}>
                2. Shipping &amp; Payment (UPI / Cards / Net Banking)
              </span>
            </div>
          )}

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-4">
            
            {/* STEP 1: CART ITEMS */}
            {step === 'cart' && (
              <>
                {items.length === 0 ? (
                  <div className="my-auto text-center py-12">
                    <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h4 className="text-sm font-semibold text-slate-800 mb-1">Your cart is currently empty</h4>
                    <p className="text-xs text-slate-500 mb-6 max-w-xs mx-auto">
                      Explore our catalog and add products to test instant Indian Rupee signal calculations.
                    </p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      Browse Catalog
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Free Shipping Tracker */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                          <Truck className="w-3.5 h-3.5 text-blue-600" />
                          {freeShippingRemaining === 0 ? (
                            <span className="text-emerald-600 font-semibold">Free Express Delivery Unlocked!</span>
                          ) : (
                            <span>Add {formatINR(freeShippingRemaining)} for Free Delivery</span>
                          )}
                        </span>
                        <span className="font-mono text-slate-700 font-semibold tabular-nums">
                          {formatINR(subtotal)} / {formatINR(freeShippingThreshold)}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                          style={{ width: `${shippingProgress}%` }}
                        />
                      </div>
                    </div>

                    {/* Items List */}
                    <div className="space-y-3 divide-y divide-slate-100 flex-1">
                      {items.map((item) => (
                        <div key={`${item.product.id}-${item.selectedVariant || 'default'}`} className="pt-3 first:pt-0 flex gap-3 items-center">
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="w-16 h-16 rounded-lg object-cover bg-slate-100 border border-slate-200 shrink-0"
                            referrerPolicy="no-referrer"
                          />

                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-semibold text-slate-900 truncate mb-0.5">
                              {item.product.name}
                            </h4>
                            {item.selectedVariant && (
                              <span className="text-[10px] text-blue-600 font-medium bg-blue-50 px-1.5 py-0.5 rounded">
                                {item.selectedVariant}
                              </span>
                            )}
                            <div className="text-[11px] text-slate-500 font-mono tabular-nums my-1">
                              {formatINR(item.product.price)} each
                            </div>

                            {/* Quantity Stepper */}
                            <div className="flex items-center gap-2">
                              <div className="flex items-center border border-slate-200 rounded-md overflow-hidden bg-slate-50">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                                  className="px-2 py-0.5 text-slate-600 hover:bg-slate-200 transition-colors"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2.5 py-0.5 text-xs font-semibold text-slate-800 bg-white font-mono tabular-nums">
                                  {{ 1: '1', 2: '2', 3: '3' }[item.quantity] || item.quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={item.quantity >= item.product.stock}
                                  onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                                  className="px-2 py-0.5 text-slate-600 hover:bg-slate-200 disabled:opacity-40 transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.product.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 transition-colors ml-auto"
                                title="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold font-mono text-slate-900 tabular-nums">
                              {formatINR(item.product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Promo Code Input */}
                    <div className="pt-3 border-t border-slate-200">
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            placeholder="Coupon code: SPRINGBOOT10"
                            className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg uppercase font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg"
                        >
                          Apply
                        </button>
                      </form>

                      {appliedDiscount && (
                        <div className="mt-2 text-xs text-emerald-600 flex items-center justify-between bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                          <span>Coupon <strong>{appliedDiscount.code}</strong> applied ({appliedDiscount.percent}% discount)!</span>
                          <button 
                            type="button" 
                            onClick={() => setAppliedDiscount(null)}
                            className="text-slate-400 hover:text-slate-600 text-xs ml-2"
                          >
                            Remove
                          </button>
                        </div>
                      )}

                      {couponError && (
                        <div className="mt-2 text-xs text-rose-600">
                          {couponError}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}

            {/* STEP 2: SHIPPING & REGIONAL INDIAN PAYMENT SELECTION */}
            {step === 'shipping' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="text-xs text-blue-600 flex items-center gap-1 font-semibold hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Cart
                </button>

                {/* Delivery Address */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" /> Delivery Address (India)
                  </h3>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Full Name</label>
                      <input
                        type="text"
                        value={shippingForm.fullName}
                        onChange={(e) => setShippingForm({ ...shippingForm, fullName: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Email Address</label>
                      <input
                        type="email"
                        value={shippingForm.email}
                        onChange={(e) => setShippingForm({ ...shippingForm, email: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Street Address</label>
                      <input
                        type="text"
                        value={shippingForm.address}
                        onChange={(e) => setShippingForm({ ...shippingForm, address: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">City</label>
                      <input
                        type="text"
                        value={shippingForm.city}
                        onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">PIN Code</label>
                      <input
                        type="text"
                        value={shippingForm.zipCode}
                        onChange={(e) => setShippingForm({ ...shippingForm, zipCode: e.target.value })}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Regional Payment Options */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-blue-600" /> Indian Payment Methods
                  </h3>

                  <div className="space-y-2 text-xs">
                    {/* 1. UPI */}
                    <div className={`p-3 bg-white border rounded-xl transition-all ${
                      shippingForm.paymentMethod === 'upi' ? 'border-blue-500 ring-1 ring-blue-500/30' : 'border-slate-200'
                    }`}>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="payment"
                          checked={shippingForm.paymentMethod === 'upi'}
                          onChange={() => setShippingForm({ ...shippingForm, paymentMethod: 'upi' })}
                          className="text-blue-600"
                        />
                        <div className="flex-1 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Smartphone className="w-4 h-4 text-emerald-600" />
                            <div>
                              <div className="font-semibold text-slate-800">UPI (Google Pay, PhonePe, Paytm)</div>
                              <div className="text-[11px] text-slate-400">Zero surcharge, instant bank debit</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Fastest
                          </span>
                        </div>
                      </label>

                      {shippingForm.paymentMethod === 'upi' && (
                        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                          <div className="flex gap-2">
                            {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                              <button
                                key={app}
                                type="button"
                                className="px-2.5 py-1 text-[11px] bg-slate-50 hover:bg-slate-100 rounded-md border text-slate-700 font-medium"
                              >
                                {app}
                              </button>
                            ))}
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">UPI Virtual ID</label>
                            <input
                              type="text"
                              value={shippingForm.upiId}
                              onChange={(e) => setShippingForm({ ...shippingForm, upiId: e.target.value })}
                              placeholder="e.g. mobile@paytm or name@okhdfcbank"
                              className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg font-mono"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 2. Net Banking */}
                    <div className={`p-3 bg-white border rounded-xl transition-all ${
                      shippingForm.paymentMethod === 'netbanking' ? 'border-blue-500 ring-1 ring-blue-500/30' : 'border-slate-200'
                    }`}>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="payment"
                          checked={shippingForm.paymentMethod === 'netbanking'}
                          onChange={() => setShippingForm({ ...shippingForm, paymentMethod: 'netbanking' })}
                          className="text-blue-600"
                        />
                        <div className="flex-1 flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-blue-600" />
                          <div>
                            <div className="font-semibold text-slate-800">Net Banking</div>
                            <div className="text-[11px] text-slate-400">Direct debit from 50+ major Indian banks</div>
                          </div>
                        </div>
                      </label>

                      {shippingForm.paymentMethod === 'netbanking' && (
                        <div className="mt-3 pt-3 border-t border-slate-100">
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Select Bank</label>
                          <select
                            value={shippingForm.selectedBank}
                            onChange={(e) => setShippingForm({ ...shippingForm, selectedBank: e.target.value })}
                            className="w-full text-xs p-2 bg-white border border-slate-300 rounded-lg"
                          >
                            <option value="HDFC">HDFC Bank</option>
                            <option value="SBI">State Bank of India (SBI)</option>
                            <option value="ICICI">ICICI Bank</option>
                            <option value="AXIS">Axis Bank</option>
                            <option value="KOTAK">Kotak Mahindra Bank</option>
                            <option value="PNB">Punjab National Bank</option>
                          </select>
                        </div>
                      )}
                    </div>

                    {/* 3. Credit / Debit Cards */}
                    <div className={`p-3 bg-white border rounded-xl transition-all ${
                      shippingForm.paymentMethod === 'credit_card' ? 'border-blue-500 ring-1 ring-blue-500/30' : 'border-slate-200'
                    }`}>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="payment"
                          checked={shippingForm.paymentMethod === 'credit_card'}
                          onChange={() => setShippingForm({ ...shippingForm, paymentMethod: 'credit_card' })}
                          className="text-blue-600"
                        />
                        <div className="flex-1 flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-purple-600" />
                          <div>
                            <div className="font-semibold text-slate-800">Credit / Debit Card</div>
                            <div className="text-[11px] text-slate-400">Visa, MasterCard, RuPay with 3D Secure OTP</div>
                          </div>
                        </div>
                      </label>
                    </div>

                    {/* 4. Cash on Delivery (COD) */}
                    <div className={`p-3 bg-white border rounded-xl transition-all ${
                      shippingForm.paymentMethod === 'cod' ? 'border-blue-500 ring-1 ring-blue-500/30' : 'border-slate-200'
                    }`}>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="radio"
                          name="payment"
                          checked={shippingForm.paymentMethod === 'cod'}
                          onChange={() => setShippingForm({ ...shippingForm, paymentMethod: 'cod' })}
                          className="text-blue-600"
                        />
                        <div className="flex-1 flex items-center gap-2">
                          <Banknote className="w-4 h-4 text-amber-600" />
                          <div>
                            <div className="font-semibold text-slate-800">Cash on Delivery (COD)</div>
                            <div className="text-[11px] text-slate-400">Pay cash / UPI scan at your doorstep on delivery</div>
                          </div>
                        </div>
                      </label>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: ORDER CONFIRMED RECEIPT */}
            {step === 'confirmed' && placedOrder && (
              <div className="my-auto text-center py-4 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Order Confirmed!</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Order Reference: <span className="font-mono font-bold text-slate-800">{placedOrder.id}</span>
                  </p>
                </div>

                {/* Fulfillment Pipeline */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-xs space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Spring Boot Fulfillment Pipeline (India Region):
                  </span>
                  <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                    <Check className="w-4 h-4" /> 1. Transaction Verified in MySQL (`orders` table)
                  </div>
                  <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                    <Check className="w-4 h-4" /> 2. Inventory Decremented via Spring Data JPA
                  </div>
                  <div className="flex items-center gap-2 text-blue-600 font-semibold">
                    <span className="w-4 h-4 rounded-full border-2 border-blue-600 flex items-center justify-center text-[10px] font-bold">3</span>
                    <span>3. Dispatched from Bengaluru Distribution Center</span>
                  </div>
                </div>

                {/* Receipt Breakdown */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-xs space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Delivering To:</span>
                    <span className="font-medium text-slate-800">{placedOrder.customer.fullName} ({placedOrder.customer.city})</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Payment Method:</span>
                    <span className="font-medium text-slate-800 uppercase">{shippingForm.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total Paid:</span>
                    <span className="font-mono font-bold text-blue-600">{formatINR(placedOrder.total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetAll}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-colors shadow-sm"
                >
                  Continue Shopping
                </button>
              </div>
            )}

          </div>

          {/* Footer & Checkout Breakdown (Shown in Cart & Shipping steps) */}
          {step !== 'confirmed' && items.length > 0 && (
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono text-slate-800 tabular-nums">{formatINR(subtotal)}</span>
              </div>

              {appliedDiscount && (
                <div className="flex justify-between text-xs text-emerald-600">
                  <span>Discount ({appliedDiscount.code})</span>
                  <span className="font-mono tabular-nums">-{formatINR(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-xs text-slate-600">
                <span>Estimated GST (18%)</span>
                <span className="font-mono text-slate-800 tabular-nums">{formatINR(tax)}</span>
              </div>

              <div className="flex justify-between text-xs text-slate-600">
                <span>Delivery (India)</span>
                <span className="font-mono text-slate-800 tabular-nums">
                  {shippingFee === 0 ? <strong className="text-emerald-600">FREE</strong> : formatINR(shippingFee)}
                </span>
              </div>

              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Grand Total</span>
                <span className="font-mono text-blue-600 tabular-nums text-base">{formatINR(grandTotal)}</span>
              </div>

              {step === 'cart' ? (
                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className="w-full mt-3 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Proceed to Delivery &amp; UPI / Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="w-full mt-3 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  {isProcessing ? (
                    <span>Authorizing Payment in Spring Boot...</span>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Confirm &amp; Pay {formatINR(grandTotal)}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
