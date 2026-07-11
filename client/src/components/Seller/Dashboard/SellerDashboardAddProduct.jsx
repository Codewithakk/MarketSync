/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { categoriesData } from "../../../static/data";
import {
  AiOutlinePlusCircle,
  AiOutlineCloseCircle,
  AiOutlineCloudUpload,
  AiOutlineCheck,
  AiOutlineInfoCircle,
  AiOutlineTag,
  AiOutlineDollar,
  AiOutlineNumber,
  AiOutlineFileText
} from "react-icons/ai";
import {
  FiPackage,
  FiImage,
  FiUpload,
  FiX,
  FiCheck,
  FiInfo
} from "react-icons/fi";
import { BsCurrencyRupee } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import { addProduct } from "../../../redux/actions/product";

const SellerDashboardAddProduct = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [tags, setTags] = useState("");
  const [stock, setStock] = useState("");
  const [images, setImages] = useState([]);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { seller } = useSelector((state) => state.seller);
  const { success, error } = useSelector((state) => state.products);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
    if (success) {
      toast.success("🎉 Product added successfully!");
      setTimeout(() => {
        navigate("/seller/dashboard-products");
      }, 1000);
    }
  }, [dispatch, error, success, navigate]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Validate file types
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));

    if (invalidFiles.length > 0) {
      toast.error("Only PNG, JPG, JPEG, and WEBP files are allowed.");
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    const oversizedFiles = files.filter(file => file.size > maxSize);

    if (oversizedFiles.length > 0) {
      toast.error("Images must be less than 5MB.");
      return;
    }

    // Process images
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setImages((old) => [...old, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index) => {
    setImages((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      const input = document.createElement('input');
      input.files = e.dataTransfer.files;
      handleImageChange({ target: { files: e.dataTransfer.files } });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!seller || !seller._id) {
      toast.error("Seller not found. Please login again.");
      return;
    }

    if (!name.trim()) {
      toast.error("Product name is required.");
      return;
    }

    if (!description.trim()) {
      toast.error("Product description is required.");
      return;
    }

    if (!category) {
      toast.error("Please select a category.");
      return;
    }

    if (!stock || Number(stock) <= 0) {
      toast.error("Stock must be greater than 0.");
      return;
    }

    if (!discountPrice || Number(discountPrice) < 3) {
      toast.error("Price (with discount) must be at least ₹3.");
      return;
    }

    if (originalPrice && Number(originalPrice) < Number(discountPrice)) {
      toast.error("Original Price must be greater than or equal to Discount Price.");
      return;
    }

    if (images.length === 0) {
      toast.error("Please upload at least one image.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      name: name.trim(),
      description: description.trim(),
      category,
      tags: tags.trim(),
      originalPrice: originalPrice || discountPrice,
      discountPrice,
      stock,
      sellerId: seller._id,
      images,
    };

    try {
      await dispatch(addProduct(payload));
    } catch (error) {
      toast.error("Failed to add product. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center py-8">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
            <FiPackage className="text-orange-500" />
            Add New Product
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Fill in the details below to add a new product to your store
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Product Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <FiPackage size={18} />
                </div>
                <input
                  type="text"
                  value={name}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your product name..."
                  required
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Give your product a clear and descriptive name</p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-3 text-gray-400">
                  <AiOutlineFileText size={18} />
                </div>
                <textarea
                  rows="5"
                  value={description}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-y"
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your product in detail..."
                  required
                ></textarea>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {description.length} characters • Minimum 20 characters recommended
              </p>
            </div>

            {/* Category & Tags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all appearance-none bg-white"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="">Select a category</option>
                  {categoriesData?.map((i) => (
                    <option value={i.title} key={i.title}>
                      {i.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Tags
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <AiOutlineTag size={18} />
                  </div>
                  <input
                    type="text"
                    value={tags}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="e.g., electronics, gadget"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Separate tags with commas</p>
              </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Original Price (₹)
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <BsCurrencyRupee size={18} />
                  </div>
                  <input
                    type="number"
                    value={originalPrice}
                    min={1}
                    step="0.01"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Discount Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-500">
                    <BsCurrencyRupee size={18} />
                  </div>
                  <input
                    type="number"
                    value={discountPrice}
                    min={1}
                    step="0.01"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Must be at least ₹3</p>
              </div>
            </div>

            {/* Stock */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Product Stock <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <AiOutlineNumber size={18} />
                </div>
                <input
                  type="number"
                  value={stock}
                  min={1}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="Enter available quantity"
                  required
                />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Product Images <span className="text-red-500">*</span>
              </label>
              <div
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${isDragging
                    ? 'border-orange-500 bg-orange-50'
                    : images.length > 0
                      ? 'border-green-400 bg-green-50/30'
                      : 'border-gray-300 hover:border-orange-400 hover:bg-orange-50/30'
                  }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="upload"
                  className="hidden"
                  multiple
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleImageChange}
                />

                {images.length === 0 ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-4 bg-gray-100 rounded-full">
                      <FiUpload size={32} className="text-gray-400" />
                    </div>
                    <div>
                      <label
                        htmlFor="upload"
                        className="cursor-pointer text-orange-500 hover:text-orange-600 font-semibold"
                      >
                        Click to upload
                      </label>
                      <span className="text-gray-400"> or drag and drop</span>
                    </div>
                    <p className="text-xs text-gray-400">
                      PNG, JPG, JPEG, WEBP (Max 5MB each)
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-3 justify-center">
                    {images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img}
                          alt={`Product ${index + 1}`}
                          className="h-28 w-28 object-cover rounded-xl border-2 border-gray-200 group-hover:border-orange-400 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute -top-2 -right-2 bg-white rounded-full p-1.5 shadow-md text-gray-600 hover:text-red-500 transition-all hover:scale-110"
                          title="Remove image"
                        >
                          <AiOutlineCloseCircle size={18} />
                        </button>
                      </div>
                    ))}
                    <label
                      htmlFor="upload"
                      className="cursor-pointer flex flex-col items-center justify-center h-28 w-28 border-2 border-dashed border-orange-400 bg-orange-50 rounded-xl hover:bg-orange-100 transition group"
                    >
                      <AiOutlinePlusCircle size={28} className="text-orange-500 group-hover:scale-110 transition" />
                      <span className="text-[10px] text-gray-500 mt-1">Add More</span>
                    </label>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {images.length} image{images.length !== 1 ? 's' : ''} uploaded
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold text-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Adding Product...
                </>
              ) : (
                <>
                  <AiOutlinePlusCircle size={20} />
                  Add Product
                </>
              )}
            </button>

            {/* Info Note */}
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
              <AiOutlineInfoCircle className="text-blue-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-700">
                Your product will be visible to customers immediately after adding.
                You can edit or delete it anytime from your product dashboard.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboardAddProduct;