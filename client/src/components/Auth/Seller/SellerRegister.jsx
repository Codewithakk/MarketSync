import { useState } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { RxAvatar } from "react-icons/rx";
import {
  AiOutlineEye,
  AiOutlineEyeInvisible,
  AiOutlineUser,
  AiOutlineMail,
  AiOutlinePhone,
  AiOutlineHome,
  AiOutlineShop,
  AiOutlineLock,
  AiOutlineCheckCircle,
  AiOutlineArrowRight
} from "react-icons/ai";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiHome,
  FiMapPin,
  FiLock,
  FiUpload,
  FiCheck,
  FiArrowRight
} from "react-icons/fi";
import { BsShop, BsBuilding } from "react-icons/bs";
import axios from "axios";

const SellerRegister = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!agreeToTerms) {
      toast.error("Please agree to the terms and conditions");
      return;
    }

    setIsSubmitting(true);
    try {
      let avatarBase64 = "";
      if (avatar) {
        avatarBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(avatar);
        });
      }

      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        avatar: avatarBase64,
        phoneNumber,
        address: address.trim(),
        zipCode,
      };

      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/sellers/register`,
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      toast.success("🎉 Shop registered successfully!");
      navigate("/seller/login");

      // Reset form
      setName("");
      setEmail("");
      setPassword("");
      setAvatar(null);
      setPhoneNumber("");
      setAddress("");
      setZipCode("");
      setAvatarPreview(null);
      setAgreeToTerms(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Only PNG, JPG, JPEG, or WEBP files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      return;
    }

    setAvatar(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex flex-col justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-orange-100 rounded-full">
              <BsShop className="text-4xl text-orange-500" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">
            Become a Seller
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Start selling your products and grow your business
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Shop Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <span className="flex items-center gap-2">
                  <BsShop className="text-orange-500" />
                  Shop Name <span className="text-red-500">*</span>
                </span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <AiOutlineShop size={18} />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  placeholder="Enter your shop name"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <span className="flex items-center gap-2">
                  <AiOutlineMail className="text-orange-500" />
                  Email Address <span className="text-red-500">*</span>
                </span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <AiOutlineMail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  placeholder="Enter your email address"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <span className="flex items-center gap-2">
                  <AiOutlinePhone className="text-orange-500" />
                  Phone Number <span className="text-red-500">*</span>
                </span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <AiOutlinePhone size={18} />
                </div>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  placeholder="Enter your phone number"
                />
              </div>
            </div>

            {/* Address & Zip Code */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <span className="flex items-center gap-2">
                    <AiOutlineHome className="text-orange-500" />
                    Address <span className="text-red-500">*</span>
                  </span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <AiOutlineHome size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="Enter your address"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <span className="flex items-center gap-2">
                    <FiMapPin className="text-orange-500" />
                    Zip Code <span className="text-red-500">*</span>
                  </span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <FiMapPin size={18} />
                  </div>
                  <input
                    type="text"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="Enter zip code"
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <span className="flex items-center gap-2">
                  <AiOutlineLock className="text-orange-500" />
                  Password <span className="text-red-500">*</span>
                </span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <AiOutlineLock size={18} />
                </div>
                <input
                  type={visible ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  placeholder="Enter your password (min 6 characters)"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <AiOutlineEye size={20} /> : <AiOutlineEyeInvisible size={20} />}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                Password must be at least 6 characters
              </p>
            </div>

            {/* Avatar Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                <span className="flex items-center gap-2">
                  <FiUpload className="text-orange-500" />
                  Shop Logo
                </span>
              </label>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Shop logo"
                      className="w-16 h-16 rounded-full object-cover border-2 border-orange-300 shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center">
                      <RxAvatar className="h-10 w-10 text-gray-400" />
                    </div>
                  )}
                </div>
                <label
                  htmlFor="file-input"
                  className="flex-1 flex items-center justify-center px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <FiUpload className="text-gray-400 group-hover:text-orange-500 transition-colors" />
                    <span className="text-sm text-gray-600 group-hover:text-orange-600 transition-colors">
                      Upload logo
                    </span>
                  </div>
                  <input
                    type="file"
                    id="file-input"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleFileInputChange}
                    className="sr-only"
                  />
                </label>
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                PNG, JPG, JPEG, or WEBP (Max 5MB)
              </p>
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                className="mt-1 w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500 cursor-pointer"
              />
              <label htmlFor="terms" className="text-sm text-gray-600 cursor-pointer">
                I agree to the{" "}
                <Link to="/terms" className="text-orange-500 hover:underline font-medium">
                  Terms & Conditions
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-orange-500 hover:underline font-medium">
                  Privacy Policy
                </Link>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !agreeToTerms}
              className={`w-full py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold text-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 ${isSubmitting || !agreeToTerms ? 'opacity-70 cursor-not-allowed' : ''
                }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Registering...
                </>
              ) : (
                <>
                  Register Shop
                  <AiOutlineArrowRight size={20} />
                </>
              )}
            </button>

            {/* Login Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Already have a shop?{" "}
                <Link
                  to="/seller/login"
                  className="text-orange-500 hover:text-orange-600 font-semibold transition-colors"
                >
                  Login here
                </Link>
              </p>
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-400">
                  Join our seller community
                </span>
              </div>
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <AiOutlineCheckCircle className="text-green-500 text-xl mx-auto mb-1" />
                <p className="text-[10px] text-gray-600 font-medium">Easy Setup</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <AiOutlineCheckCircle className="text-green-500 text-xl mx-auto mb-1" />
                <p className="text-[10px] text-gray-600 font-medium">Secure Payments</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <AiOutlineCheckCircle className="text-green-500 text-xl mx-auto mb-1" />
                <p className="text-[10px] text-gray-600 font-medium">24/7 Support</p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SellerRegister;