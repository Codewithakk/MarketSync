/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { categoriesData } from "../../../static/data";
import { createEvent } from "../../../redux/actions/event";
import { useDispatch, useSelector } from "react-redux";
import {
  AiOutlinePlusCircle,
  AiOutlineCloseCircle,
  AiOutlineCloudUpload,
  AiOutlineInfoCircle,
  AiOutlineTag,
  AiOutlineNumber,
  AiOutlineFileText,
  AiOutlineCalendar,
  AiOutlineClockCircle
} from "react-icons/ai";
import {
  FiPackage,
  FiImage,
  FiUpload,
  FiX,
  FiCalendar,
  FiClock,
  FiZap
} from "react-icons/fi";
import { BsCurrencyRupee, BsCalendarEvent } from "react-icons/bs";
import { MdOutlineEventAvailable } from "react-icons/md";

const SellerDashboardCreateEvent = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [stock, setStock] = useState("");
  const [name, setName] = useState("");
  const [tags, setTags] = useState("");
  const [images, setImages] = useState([]);
  const [category, setCategory] = useState("");
  const [endDate, setEndDate] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [description, setDescription] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { seller } = useSelector((state) => state.seller);
  const { success, error } = useSelector((state) => state.events);

  const today = new Date().toISOString().slice(0, 10);
  const minEndDate = startDate
    ? new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10)
    : "";

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
    if (success) {
      toast.success("🎉 Event created successfully!");
      setTimeout(() => {
        navigate("/seller/dashboard-events");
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
      handleImageChange({ target: { files: e.dataTransfer.files } });
    }
  };

  const handleStartDateChange = (e) => {
    const start = new Date(e.target.value);
    setStartDate(start);
    setEndDate(null);
  };

  const handleEndDateChange = (e) => {
    const end = new Date(e.target.value);
    setEndDate(end);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!seller || !seller._id) {
      toast.error("Seller not found. Please login again.");
      return;
    }

    if (!name.trim()) {
      toast.error("Event name is required.");
      return;
    }

    if (!description.trim()) {
      toast.error("Event description is required.");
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

    if (!discountPrice || Number(discountPrice) < 10) {
      toast.error("Price (with discount) must be at least ₹10.");
      return;
    }

    if (originalPrice && Number(originalPrice) < Number(discountPrice)) {
      toast.error("Original Price must be greater than or equal to Discount Price.");
      return;
    }

    if (!startDate) {
      toast.error("Please select a start date.");
      return;
    }

    if (!endDate) {
      toast.error("Please select an end date.");
      return;
    }

    if (endDate <= startDate) {
      toast.error("End date must be after start date.");
      return;
    }

    if (endDate < new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000)) {
      toast.error("End date must be at least 3 days after start date.");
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
      startDate: startDate.toISOString(),
      finishDate: endDate.toISOString(),
      images,
    };

    try {
      await dispatch(createEvent(payload));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create event.");
      setIsSubmitting(false);
    }
  };

  // Calculate event duration
  const getEventDuration = () => {
    if (!startDate || !endDate) return null;
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const eventDuration = getEventDuration();

  return (
    <div className="w-full flex flex-col items-center py-8">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-orange-100 rounded-xl">
              <MdOutlineEventAvailable className="text-2xl text-orange-500" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                Create New Event
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                Launch a special event with exclusive discounts and offers
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            {/* Event Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Event Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <FiZap size={18} />
                </div>
                <input
                  type="text"
                  value={name}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your event name..."
                  required
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Choose an exciting name for your event</p>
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
                  placeholder="Describe your event and what makes it special..."
                  required
                ></textarea>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {description.length} characters • Highlight the key features of your event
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
                    placeholder="e.g., sale, exclusive, limited"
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
                <p className="text-xs text-gray-400 mt-1">Must be at least ₹10</p>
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

            {/* Event Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <FiCalendar size={18} />
                  </div>
                  <input
                    type="date"
                    value={startDate ? startDate.toISOString().slice(0, 10) : ""}
                    min={today}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    onChange={handleStartDateChange}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  End Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <FiClock size={18} />
                  </div>
                  <input
                    type="date"
                    value={endDate ? endDate.toISOString().slice(0, 10) : ""}
                    min={minEndDate}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    onChange={handleEndDateChange}
                    required
                    disabled={!startDate}
                  />
                </div>
                {eventDuration && (
                  <p className="text-xs text-green-600 mt-1">
                    📅 Event duration: {eventDuration} day{eventDuration !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>

            {/* Event Duration Info */}
            <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-xl border border-orange-100">
              <AiOutlineClockCircle className="text-orange-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-orange-700 font-medium">
                  Event duration must be at least 3 days
                </p>
                <p className="text-xs text-orange-600/70 mt-0.5">
                  Start date cannot be in the past
                </p>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Event Images <span className="text-red-500">*</span>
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
                          alt={`Event ${index + 1}`}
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
                  Creating Event...
                </>
              ) : (
                <>
                  <AiOutlinePlusCircle size={20} />
                  Create Event
                </>
              )}
            </button>

            {/* Info Note */}
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100">
              <AiOutlineInfoCircle className="text-blue-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-700">
                Your event will be visible to customers immediately after creation.
                Events are time-sensitive and will automatically expire after the end date.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboardCreateEvent;