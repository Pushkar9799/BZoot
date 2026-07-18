import React from "react";
import { showSuccess, showError } from "@/utils/toastService";

const AddressForm = ({
  formData,
  setFormData,
  errors,
  setErrors,
  onSubmitSuccess,
  editingAddress,
  resetForm,
  addresses,
}) => {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName) newErrors.fullName = "Full name is required";
    if (!formData.phone) newErrors.phone = "Phone number is required";
    if (!formData.addressLine1) newErrors.addressLine1 = "Address Line 1 is required";
    if (!formData.city) newErrors.city = "City is required";
    if (!formData.state) newErrors.state = "State is required";
    if (!formData.pincode) newErrors.pincode = "Pincode is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const method = editingAddress ? "PUT" : "POST";
      const url = editingAddress
        ? `https://api.bzoot.com/api/user/addresses/${editingAddress._id}`
        : "https://api.bzoot.com/api/user/addresses";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to save address");

      const newRes = await fetch("https://api.bzoot.com/api/user/addresses", {
        credentials: "include",
      });
      const newData = await newRes.json();

      if (!newRes.ok || !Array.isArray(newData.data)) {
        throw new Error("Failed to fetch updated addresses");
      }

      const updatedAddresses = newData.data;
      const defaultId =
        updatedAddresses.find((a) => a.isDefault)?._id ||
        result.data?._id ||
        null;

      onSubmitSuccess(updatedAddresses, defaultId);
      resetForm();
    } catch (err) {
      alert(err.message || "Error submitting address");
    }
  };

  const handleDelete = async () => {
    if (!editingAddress) return;
    if (!window.confirm("Are you sure you want to delete this address?")) return;

    try {
      const res = await fetch(
        `https://api.bzoot.com/api/user/addresses/${editingAddress._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete address");

      const newRes = await fetch("https://api.bzoot.com/api/user/addresses", {
        credentials: "include",
      });
      const newData = await newRes.json();

      if (!newRes.ok || !Array.isArray(newData.data)) {
        throw new Error("Failed to fetch updated addresses");
      }

      const updatedAddresses = newData.data;
      const defaultId = updatedAddresses.find((a) => a.isDefault)?._id || null;

      onSubmitSuccess(updatedAddresses, defaultId);
      resetForm();
    } catch (err) {
      alert(err.message || "Error deleting address");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 space-y-4 p-6 rounded-2xl border border-fashion-brown/20 bg-fashion-cream/50 shadow-md w-full max-w-2xl mx-auto"
    >
      {/* Input Fields */}
      {[
        { name: "fullName", label: "Full Name" },
        { name: "phone", label: "Phone" },
        { name: "addressLine1", label: "Address Line 1" },
        { name: "addressLine2", label: "Address Line 2 (Optional)" },
        { name: "city", label: "City" },
        { name: "state", label: "State" },
        { name: "pincode", label: "Pincode" },
      ].map(({ name, label }) => (
        <div key={name}>
          <label className="block font-semibold mb-1 text-fashion-brown text-sm tracking-wide">
            {label}
          </label>
          <input
            name={name}
            value={formData[name] || ""}
            onChange={handleChange}
            className="w-full border border-fashion-brown/30 rounded-lg px-3 py-2 text-sm bg-white/70 shadow-sm focus:ring-2 focus:ring-fashion-gold focus:outline-none"
          />
          {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
        </div>
      ))}

      {/* Default Checkbox */}
      <div className="flex items-center mt-2">
        <input
          type="checkbox"
          name="isDefault"
          checked={formData.isDefault}
          onChange={handleChange}
          className="mr-2 accent-fashion-gold"
        />
        <label className="font-semibold text-sm text-fashion-brown">Set as default address</label>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0 mt-6">
        <button
          type="submit"
          className="bg-gradient-to-r from-fashion-brown to-fashion-gold text-white px-5 py-2.5 rounded-xl text-sm font-medium tracking-wide shadow-md hover:opacity-90 transition-all"
        >
          {editingAddress ? "Update Address" : "Add Address"}
        </button>

        {editingAddress && (
          <button
            type="button"
            onClick={handleDelete}
            className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-md"
          >
            Delete
          </button>
        )}

        <button
          type="button"
          onClick={resetForm}
          className="border border-fashion-brown/30 text-fashion-brown px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-fashion-cream/70 transition-all"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default AddressForm;
