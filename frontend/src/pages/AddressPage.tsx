import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AddressList from "../components/Adress/AddressList";
import AddressForm from "../components/Adress/AddressForm";
import DeliverySummary from "../components/Adress/DeliverySummary";
import AddAddressButton from "../components/Adress/AddAddressButton";
import Navbar from "../components/layout/Navbar";
import Background from "../components/cart/Background";
import { showSuccess, showError } from "@/utils/toastService";

// 🔹 Razorpay types declared inside this file
declare global {
  interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    name?: string;
    description?: string;
    order_id?: string;
    handler?: (response: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
    }) => void;
    prefill?: {
      name?: string;
      contact?: string;
      email?: string;
    };
    notes?: Record<string, string>;
    theme?: { color?: string };
  }

  interface RazorpayInstance {
    open(): void;
    on(event: string, callback: (...args: any[]) => void): void;
  }

  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

// 🔹 Address type
interface Address {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  [key: string]: any;
}

const AddressPage = () => {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [formData, setFormData] = useState<Address>({
    _id: "",
    label: "Home",
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [couponCode, setCouponCode] = useState("");
  const [notes, setNotes] = useState("");
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const res = await fetch("https://api.bzoot.com/api/user/addresses", {
        method: "GET",
        credentials: "include",
      });
      const result = await res.json();
      const data: Address[] = Array.isArray(result.data)
        ? result.data.map((addr: Address, i: number) => ({
            ...addr,
            _id: addr._id || `temp-id-${i}`,
          }))
        : [];

      setAddresses(data);
      const def = data.find((addr) => addr.isDefault);
      setSelectedAddress(def?._id || data[0]?._id || null);
    } catch (err) {
      console.error("Failed to load addresses.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      _id: "",
      label: "Home",
      fullName: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      pincode: "",
      isDefault: false,
    });
    setErrors({});
    setShowAddForm(false);
    setEditingAddress(null);
  };

  const loadRazorpayScript = () => {
    return new Promise<boolean>((resolve, reject) => {
      if (typeof window !== "undefined" && window.Razorpay) {
        return resolve(true);
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => reject(false);
      document.body.appendChild(script);
    });
  };

  const handleProceedToPayment = async () => {
    const address = addresses.find((a) => String(a._id) === String(selectedAddress));
    if (!address) return console.warn("Please select a delivery address.");

    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded || typeof window.Razorpay !== "function") {
        throw new Error("Razorpay SDK failed to load.");
      }

      // 🔹 Get cart
      const cartRes = await fetch("https://api.bzoot.com/api/user/cart", {
        method: "GET",
        credentials: "include",
      });
      const cartData = await cartRes.json();
      if (!cartRes.ok || !Array.isArray(cartData.data?.items)) {
        throw new Error("Failed to fetch cart items.");
      }

      const items = cartData.data.items;

      // Calculate total amount from items
      let totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

      const customerInfo = { phone: address.phone };
      const paymentMethod = 'razorpay';
      const { _id, ...cleanAddress } = address;


 const orderRes = await fetch('https://api.bzoot.com/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          items,
          customerInfo,
          shippingAddress: cleanAddress,
          paymentMethod,
          couponCode,
          notes,
          isGift,
          giftMessage,
          totalAmount, // send discounted amount here
        }),
      });

      console.log(items);
      const orderData = await orderRes.json();

      console.log("Order Creation Response:", orderData);
      if (!orderRes.ok) throw new Error(orderData.message || 'Order creation failed');

      const orderId = orderData.data._id;



      // 🔹 Create Razorpay Order
      const razorRes = await fetch("https://api.bzoot.com/api/payment/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ orderId }),
      });
      const razorData = await razorRes.json();
      if (!razorRes.ok)
        throw new Error(razorData.message || "Razorpay order creation failed");

      const { razorpayKey, razorpayOrder } = razorData;
      const { id: razorpayOrderId, amount, currency } = razorpayOrder.order;

      // 🔹 Open Razorpay Checkout
      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount,
        currency,
        name: "BZoot",
        description: "A luxury bag brand",
        order_id: razorpayOrderId,
        handler: async function (response) {
          const verifyRes = await fetch(
            "https://api.bzoot.com/api/payment/razorpay/verify",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                orderId,
              }),
            }
          );

          if (verifyRes.ok) {
            window.location.href = "/";
          } else {
            console.error("Payment verification failed!");
          }
        },
        prefill: {
          name: address.fullName,
          contact: address.phone,
        },
        theme: { color: "#c9a646" },
      });

      rzp.open();
    } catch (err) {
      console.warn("Please add item in a cart");
     // navigate("/products");
    }
  };

  if (loading) {
    return (
      <div className="text-center p-20 text-fashion-brown">Loading addresses...</div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-fashion-cream/30 relative overflow-hidden">
      <Navbar />
      <Background />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8 mt-[10vh]">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Address Section */}
          <div className="lg:col-span-2 space-y-6 bg-white/60 backdrop-blur-md rounded-2xl shadow-lg p-6">
            <AddAddressButton onClick={() => setShowAddForm(true)} />
            {showAddForm && (
              <AddressForm
                formData={formData}
                setFormData={setFormData}
                errors={errors}
                setErrors={setErrors}
                onSubmitSuccess={(newAddresses, newSelectedId) => {
                  const processed = newAddresses.map((addr: Address, i: number) => ({
                    ...addr,
                    _id: addr._id || `temp-id-${i}`,
                  }));
                  setAddresses(processed);
                  if (newSelectedId) setSelectedAddress(newSelectedId);
                  resetForm();
                }}
                editingAddress={editingAddress}
                resetForm={resetForm}
                addresses={addresses}
              />
            )}

            <AddressList
              addresses={addresses}
              selectedAddress={selectedAddress}
              setSelectedAddress={(id) => setSelectedAddress(String(id))}
              onEdit={(address) => {
                setFormData({ ...address });
                setEditingAddress(address);
                setShowAddForm(true);
              }}
              onDelete={async (id) => {
                try {
                  const res = await fetch(
                    `https://api.bzoot.com/api/user/addresses/${id}`,
                    {
                      method: "DELETE",
                      credentials: "include",
                    }
                  );
                  if (!res.ok) {
                    const errorData = await res.json();
                    console.error(errorData.message || "Failed to delete address.");
                    return;
                  }
                  console.log("Address deleted successfully.");
                  const updated = addresses.filter((addr) => addr._id !== id);
                  setAddresses(updated);
                  if (selectedAddress === id) {
                    const def = updated.find((a) => a.isDefault);
                    setSelectedAddress(def?._id || updated[0]?._id || null);
                  }
                } catch (error) {
                  console.error("Error deleting address.");
                }
              }}
              onSetDefault={(id) => {
                const updated = addresses.map((addr) => ({
                  ...addr,
                  isDefault: addr._id === id,
                }));
                setAddresses(updated);
                setSelectedAddress(id);
              }}
            />

            {/* Coupon / Notes / Gift */}
            <div className="mt-6 space-y-4 p-4 border border-fashion-gold/20 rounded-xl bg-white/70 backdrop-blur">
              <div>
                <label className="block font-semibold mb-1">Coupon Code</label>
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter coupon code"
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-fashion-gold"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Order Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any special instructions..."
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-fashion-gold"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={isGift}
                  onChange={() => setIsGift(!isGift)}
                  className="mr-2 accent-fashion-gold"
                />
                <label className="font-semibold">This is a gift</label>
              </div>
              {isGift && (
                <div>
                  <label className="block font-semibold mb-1">Gift Message</label>
                  <textarea
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Write your gift message..."
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-fashion-gold"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Delivery Summary */}
          <div className="space-y-6 bg-white/70 backdrop-blur-md rounded-xl shadow-xl p-6 border border-fashion-gold/20">
            <DeliverySummary
              address={addresses.find((a) => String(a._id) === String(selectedAddress))}
              onProceed={handleProceedToPayment}
              hasSelected={!!selectedAddress}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressPage;
