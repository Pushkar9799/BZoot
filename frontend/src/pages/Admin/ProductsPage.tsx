import React, { useEffect, useState, ChangeEvent, FormEvent } from "react";
import DataTable from "../../components/Admin/DataTable";
//import { showSuccess, showError } from "../../../../frontend-1/src/utils/toastService";
import { showSuccess, showError } from "@/utils/toastService";

// ------------------ TYPES ------------------
interface Size {
  size: string;
  stock: number;
  price: number;
}

interface Variant {
  color: string;
  sizes: Size[];
}

interface ProductForm {
  _id?: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  category: string;
  subcategory: string;
  brand: string;
  basePrice: number | string;
  comparePrice: number | string;
  costPrice: number | string;
  isActive: boolean;
  variants: Variant[];
}

interface Product extends ProductForm {
  totalStock: number;
}

// ------------------ INITIAL STATES ------------------
const initialFormState: ProductForm = {
  title: "",
  slug: "",
  description: "",
  shortDescription: "",
  category: "",
  subcategory: "",
  brand: "",
  basePrice: "",
  comparePrice: "",
  costPrice: "",
  isActive: true,
  variants: [],
};

const emptyVariant: Variant = {
  color: "",
  sizes: [{ size: "", stock: 0, price: 0 }],
};

// ------------------ COMPONENT ------------------
const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<ProductForm>(initialFormState);
  const [imageFiles, setImageFiles] = useState<File[]>([]); // main product images

  // ------------------ FETCH PRODUCTS ------------------
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch("https://api.bzoot.com/api/admin/products", {
        method: "GET",
        credentials: "include",
      });
      const data: Product[] = await res.json();
      setProducts(data);
    } catch (err) {
      showError("Failed to fetch products");
      console.error(err);
    }
  };

  // ------------------ HANDLERS ------------------
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    let val: string | number | boolean = type === "checkbox" ? checked : value;
    if (["basePrice", "comparePrice", "costPrice"].includes(name)) {
      val = parseFloat(value) || 0;
    }
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleVariantChange = (variantIndex: number, field: keyof Variant, value: string) => {
    setFormData(prev => {
      const newVariants = [...prev.variants];
      if (!newVariants[variantIndex]) newVariants[variantIndex] = { ...emptyVariant };
      newVariants[variantIndex][field] = value;
      return { ...prev, variants: newVariants };
    });
  };

  const handleSizeChange = (
    variantIndex: number,
    sizeIndex: number,
    field: keyof Size,
    value: string
  ) => {
    setFormData(prev => {
      const newVariants = [...prev.variants];
      if (!newVariants[variantIndex]) newVariants[variantIndex] = { ...emptyVariant };
      const sizes = newVariants[variantIndex].sizes ? [...newVariants[variantIndex].sizes] : [];
      if (!sizes[sizeIndex]) sizes[sizeIndex] = { size: "", stock: 0, price: 0 };
      sizes[sizeIndex][field] = field === "stock" || field === "price" ? parseFloat(value) || 0 : value;
      newVariants[variantIndex].sizes = sizes;
      return { ...prev, variants: newVariants };
    });
  };

  const addVariant = () => {
    setFormData(prev => ({ ...prev, variants: [...prev.variants, { ...emptyVariant }] }));
  };

  const removeVariant = (variantIndex: number) => {
    setFormData(prev => {
      const newVariants = [...prev.variants];
      newVariants.splice(variantIndex, 1);
      return { ...prev, variants: newVariants };
    });
  };

  const addSize = (variantIndex: number) => {
    setFormData(prev => {
      const newVariants = [...prev.variants];
      newVariants[variantIndex].sizes.push({ size: "", stock: 0, price: 0 });
      return { ...prev, variants: newVariants };
    });
  };

  const removeSize = (variantIndex: number, sizeIndex: number) => {
    setFormData(prev => {
      const newVariants = [...prev.variants];
      newVariants[variantIndex].sizes.splice(sizeIndex, 1);
      return { ...prev, variants: newVariants };
    });
  };

  const handleMainImagesChange = (files: File[]) => setImageFiles(files);

  const resetForm = () => {
    setFormData(initialFormState);
    setImageFiles([]);
  };

  // ------------------ ADD / UPDATE PRODUCT ------------------
  const handleAddOrUpdateProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const isEdit = !!formData._id;
    const url = isEdit
      ? `https://api.bzoot.com/api/admin/products/${formData._id}`
      : "https://api.bzoot.com/api/admin/products";
    const method = isEdit ? "PUT" : "POST";

    try {
      if (!isEdit && (imageFiles.length < 2 || imageFiles.length > 4)) {
        showError("Please upload between 2 and 4 main images.");
        return;
      }

      let res;
      if (imageFiles.length > 0) {
        const body = new FormData();
        Object.entries(formData).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== "" && key !== "variants" && key !== "_id") {
            body.append(key, typeof val === "boolean" ? (val ? "true" : "false") : String(val));
          }
        });
        if (formData.variants.length) body.append("variants", JSON.stringify(formData.variants));
        imageFiles.forEach(file => body.append("images", file));
        res = await fetch(url, { method, credentials: "include", body });
      } else {
        res = await fetch(url, {
          method,
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }

      const data = await res.json();
      if (data.success) {
        fetchProducts();
        resetForm();
        setShowModal(false);
        showSuccess(data.message || "Product saved successfully");
      } else {
        showError(data.message || "Failed to save product");
      }
    } catch (err) {
      console.error(err);
      showError("Something went wrong while saving the product.");
    }
  };

  // ------------------ DELETE PRODUCT ------------------
  const handleDelete = async (productId: string) => {
    try {
      const res = await fetch(`https://api.bzoot.com/api/admin/products/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        fetchProducts();
        showSuccess(data.message || "Product deleted successfully");
      } else {
        showError(data.message || "Failed to delete product");
      }
    } catch (err) {
      console.error(err);
      showError("Delete error");
    }
  };

  // ------------------ TABLE COLUMNS ------------------
  const columns = [
    { key: "title", label: "Title" },
    { key: "brand", label: "Brand" },
    { key: "basePrice", label: "Price" },
    { key: "category", label: "Category" },
    { key: "totalStock", label: "Stock" },
  ];

  // ------------------ RENDER ------------------
  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between mb-4 gap-4">
        <h2 className="text-xl sm:text-2xl font-semibold">All Products</h2>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-black text-white px-4 py-2 rounded w-full sm:w-auto"
        >
          + Add Product
        </button>
      </div>

      <DataTable
        columns={columns}
        data={products}
        onEdit={product => { setFormData(product); setImageFiles([]); setShowModal(true); }}
        onDelete={handleDelete}
      />

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-6">
          <div className="bg-white p-4 sm:p-6 rounded max-h-[90vh] overflow-y-auto w-full sm:w-[90vw] md:w-[80vw] lg:w-[70vw]">
            <h2 className="text-lg sm:text-xl font-semibold mb-4">
              {formData._id ? "Edit Product" : "Add Product"}
            </h2>

            <form onSubmit={handleAddOrUpdateProduct} className="space-y-4">
              {/* Basic Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" name="title" placeholder="Title" value={formData.title} onChange={handleChange} className="w-full border px-3 py-2 rounded" required />
                <input type="text" name="slug" placeholder="Slug" value={formData.slug} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
                <input type="number" name="basePrice" placeholder="Base Price" value={formData.basePrice} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
                <input type="number" name="comparePrice" placeholder="Compare Price" value={formData.comparePrice} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
                <input type="number" name="costPrice" placeholder="Cost Price" value={formData.costPrice} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
                <select name="brand" value={formData.brand} onChange={handleChange} className="w-full border px-3 py-2 rounded" required>
                  <option value="">Select Brand</option>
                  <option value="luxury">Luxury</option>
                  <option value="exclusive">Exclusive</option>
                  <option value="general">General</option>
                  <option value="kolhapuri">Kolhapuri footwear</option>
                </select>
                <input type="text" name="category" placeholder="Category ID" value={formData.category} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
                <input type="text" name="subcategory" placeholder="Subcategory" value={formData.subcategory} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
              </div>

              <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} className="w-full border px-3 py-2 rounded" required />
              <textarea name="shortDescription" placeholder="Short Description" value={formData.shortDescription} onChange={handleChange} className="w-full border px-3 py-2 rounded" />

              <label className="font-semibold mt-2 block">Main Product Images</label>
              <input type="file" accept="image/*" multiple onChange={(e) => handleMainImagesChange(Array.from(e.target.files || []))} className="w-full border px-3 py-2 rounded" />

              {/* Variants Section */}
              <div className="mt-6 border p-4 rounded bg-gray-50">
                <h3 className="font-semibold mb-2">Variants</h3>
                {formData.variants.map((variant, vi) => (
                  <div key={vi} className="border p-3 mb-4 rounded bg-white relative">
                    <button type="button" onClick={() => removeVariant(vi)} className="absolute top-2 right-2 text-red-600 font-bold">&times;</button>
                    <input type="text" placeholder="Color Name" value={variant.color} onChange={e => handleVariantChange(vi, "color", e.target.value)} className="w-full border px-3 py-2 rounded mb-2" />
                    <h4 className="font-semibold mt-2">Sizes</h4>
                    {variant.sizes.map((sizeObj, si) => (
                      <div key={si} className="flex flex-col sm:flex-row gap-2 mb-2">
                        <input type="text" placeholder="Size" value={sizeObj.size} onChange={e => handleSizeChange(vi, si, "size", e.target.value)} className="border px-2 py-1 rounded w-full sm:w-1/3" />
                        <input type="number" placeholder="Stock" value={sizeObj.stock} onChange={e => handleSizeChange(vi, si, "stock", e.target.value)} className="border px-2 py-1 rounded w-full sm:w-1/3" />
                        <input type="number" placeholder="Price" value={sizeObj.price} onChange={e => handleSizeChange(vi, si, "price", e.target.value)} className="border px-2 py-1 rounded w-full sm:w-1/3" />
                        <button type="button" onClick={() => removeSize(vi, si)} className="text-red-500 font-bold self-start sm:self-auto">&times;</button>
                      </div>
                    ))}
                    <button type="button" onClick={() => addSize(vi)} className="text-blue-500">+ Add Size</button>
                  </div>
                ))}
                <button type="button" onClick={addVariant} className="mt-2 text-green-600 font-semibold">+ Add Variant</button>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-4 mt-4">
                <button type="button" onClick={() => { resetForm(); setShowModal(false); }} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 w-full sm:w-auto">Cancel</button>
                <button type="submit" className="bg-black text-white px-4 py-2 rounded hover:bg-gray-900 w-full sm:w-auto">{formData._id ? "Update Product" : "Add Product"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
