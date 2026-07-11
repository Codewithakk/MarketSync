import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Country, State } from "country-state-city";
import {
  AiOutlineUser,
  AiOutlineMail,
  AiOutlinePhone,
  AiOutlineHome,
  AiOutlineCheck,
  AiOutlineArrowRight,
  AiOutlineTag,
  AiOutlineTruck,
  AiOutlineSafety,
  AiOutlineWallet,
  AiOutlineClockCircle,
  AiOutlineShop,
  AiOutlineInfoCircle
} from "react-icons/ai";
import {
  BsGeoAlt,
  BsCreditCard,
  BsShieldCheck,
  BsTruck,
  BsClockHistory,
  BsBuilding,
  BsGlobe
} from "react-icons/bs";
import {
  FiMapPin,
  FiPackage,
  FiShoppingBag,
  FiCheckCircle,
  FiTruck,
  FiDollarSign
} from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";
import axios from "axios";

const UserCheckout = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [zipCode, setZipCode] = useState(null);
  const [userInfo, setUserInfo] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [discountPrice, setDiscountPrice] = useState(null);
  const [couponCodeData, setCouponCodeData] = useState(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const { user } = useSelector((state) => state.user);
  const { cart } = useSelector((state) => state.cart);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCodAvailable, setIsCodAvailable] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Check if COD is available in the selected country
    if (country) {
      // Add logic to check COD availability based on country
      setIsCodAvailable(country !== 'US'); // Example: COD not available in US
    }
  }, [country]);

  // Load saved addresses when user toggles
  useEffect(() => {
    if (userInfo && user?.addresses) {
      setSavedAddresses(user.addresses);
    }
  }, [userInfo, user]);

  const paymentSubmit = () => {
    if (
      address1 === "" ||
      address2 === "" ||
      zipCode === null ||
      country === "" ||
      city === ""
    ) {
      toast.error("Please choose your delivery address!");
      return;
    }

    setIsProcessing(true);
    const shippingAddress = {
      address1,
      address2,
      zipCode,
      country,
      city,
    };

    const orderData = {
      cart,
      totalPrice,
      subTotalPrice,
      shipping,
      discountPrice,
      shippingAddress,
      user,
    };

    localStorage.setItem("latestOrder", JSON.stringify(orderData));
    setTimeout(() => {
      navigate("/order/payment");
      setIsProcessing(false);
    }, 500);
  };

  const subTotalPrice = cart.reduce(
    (acc, item) => acc + item.qty * item.discountPrice,
    0
  );

  const shipping = subTotalPrice > 0 ? Math.max(subTotalPrice * 0.05, 2.99) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    setIsApplyingCoupon(true);
    try {
      const res = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/couponCodes/value/${couponCode}`
      );

      if (res.data.couponCode !== null) {
        const sellerId = res.data.couponCode.sellerId;
        const couponCodeValue = res.data.couponCode.value;

        const isCouponValid = cart.filter((item) => item.sellerId === sellerId);

        if (isCouponValid.length === 0) {
          toast.error("Coupon code is not valid for these products.");
          setCouponCode("");
        } else {
          const eligiblePrice = isCouponValid.reduce(
            (acc, item) => acc + item.qty * item.discountPrice,
            0
          );
          const discount = (eligiblePrice * couponCodeValue) / 100;
          setDiscountPrice(discount);
          setCouponCodeData(res.data.couponCode);
          toast.success(`🎉 Coupon applied! You saved ₹${discount.toFixed(2)}`);
          setCouponCode("");
        }
      } else {
        toast.error("Coupon code doesn't exist.");
        setCouponCode("");
      }
    } catch (error) {
      toast.error("Error applying coupon. Please try again.");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const discountPercentage = couponCodeData ? discountPrice : "";
  const totalPrice = couponCodeData
    ? (subTotalPrice + shipping - discountPercentage).toFixed(2)
    : (subTotalPrice + shipping).toFixed(2);

  // Get country name from code
  const getCountryName = (code) => {
    const country = Country.getAllCountries().find(c => c.isoCode === code);
    return country ? country.name : code;
  };

  // Get state name from code
  const getStateName = (code) => {
    const state = State.getStatesOfCountry(country).find(s => s.isoCode === code);
    return state ? state.name : code;
  };

  return (
    <div className="w-full flex flex-col items-center py-8 md:py-12 bg-gradient-to-b from-gray-50 to-white min-h-screen">
      <div className="w-[95%] md:w-11/12 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-3">
              <FiPackage className="text-orange-500" />
              Checkout
            </h1>
            <p className="text-gray-500 mt-1">Complete your order by providing shipping details</p>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <FiShoppingBag className="text-orange-500" />
              <span className="font-semibold">{cart?.length || 0}</span>
              <span>items</span>
            </div>
            <div className="w-px h-6 bg-gray-200"></div>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <FaRupeeSign className="text-orange-500" />
              <span className="font-semibold">{subTotalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Shipping Info */}
          <div className="flex-1">
            <ShippingInfo
              user={user}
              country={country}
              setCountry={setCountry}
              city={city}
              setCity={setCity}
              userInfo={userInfo}
              setUserInfo={setUserInfo}
              address1={address1}
              setAddress1={setAddress1}
              address2={address2}
              setAddress2={setAddress2}
              zipCode={zipCode}
              setZipCode={setZipCode}
              selectedAddress={selectedAddress}
              setSelectedAddress={setSelectedAddress}
              savedAddresses={savedAddresses}
              setSavedAddresses={setSavedAddresses}
              getCountryName={getCountryName}
              getStateName={getStateName}
            />
          </div>

          {/* Right Column - Order Summary */}
          <div className="w-full lg:w-[420px]">
            <div className="lg:sticky lg:top-24 space-y-4">
              <CartData
                handleSubmit={handleSubmit}
                totalPrice={totalPrice}
                shipping={shipping}
                subTotalPrice={subTotalPrice}
                couponCode={couponCode}
                setCouponCode={setCouponCode}
                discountPercentage={discountPercentage}
                isApplyingCoupon={isApplyingCoupon}
                cartItems={cart}
              />

              <button
                className={`w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 shadow-lg hover:shadow-xl ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                onClick={paymentSubmit}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    Proceed to Payment
                    <AiOutlineArrowRight size={20} />
                  </>
                )}
              </button>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
                  <BsShieldCheck className="text-green-500 text-xl mx-auto mb-1" />
                  <p className="text-[10px] text-gray-500 font-medium">Secure Checkout</p>
                </div>
                <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
                  <BsCreditCard className="text-orange-500 text-xl mx-auto mb-1" />
                  <p className="text-[10px] text-gray-500 font-medium">SSL Encrypted</p>
                </div>
                <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
                  <FiTruck className="text-blue-500 text-xl mx-auto mb-1" />
                  <p className="text-[10px] text-gray-500 font-medium">Fast Delivery</p>
                </div>
              </div>

              {/* Delivery Info */}
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <div className="flex items-start gap-2">
                  <AiOutlineInfoCircle className="text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-blue-700 font-medium">
                      Estimated Delivery: 3-5 business days
                    </p>
                    <p className="text-xs text-blue-600/70 mt-0.5">
                      Free shipping on orders over ₹500
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ShippingInfo = ({
  user,
  country,
  setCountry,
  city,
  setCity,
  userInfo,
  setUserInfo,
  address1,
  setAddress1,
  address2,
  setAddress2,
  zipCode,
  setZipCode,
  selectedAddress,
  setSelectedAddress,
  savedAddresses,
  getCountryName,
  getStateName,
}) => {
  const [showAddressForm, setShowAddressForm] = useState(true);

  const handleAddressSelect = (item, idx) => {
    setSelectedAddress(idx);
    setAddress1(item.address1);
    setAddress2(item.address2);
    setZipCode(item.zipCode);
    setCountry(item.country);
    setCity(item.city);
    setShowAddressForm(false);
    toast.success("Address selected successfully!");
  };

  const handleNewAddress = () => {
    setSelectedAddress(null);
    setShowAddressForm(true);
    setAddress1("");
    setAddress2("");
    setZipCode(null);
    setCountry("");
    setCity("");
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-orange-100 rounded-xl">
          <BsGeoAlt className="text-orange-500 text-xl" />
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-800">Shipping Address</h2>
          <p className="text-sm text-gray-500">Enter your delivery details</p>
        </div>
        {user?.addresses?.length > 0 && (
          <button
            type="button"
            className={`text-sm font-medium transition-colors flex items-center gap-1 px-3 py-1.5 rounded-full ${userInfo
                ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            onClick={() => {
              setUserInfo(!userInfo);
              if (!userInfo && selectedAddress !== null) {
                setShowAddressForm(false);
              }
            }}
          >
            {userInfo ? (
              <>
                <AiOutlineCheck size={14} />
                Using Saved
              </>
            ) : (
              <>
                <BsClockHistory size={14} />
                Saved Addresses
              </>
            )}
          </button>
        )}
      </div>

      {/* Saved Addresses */}
      {userInfo && savedAddresses.length > 0 && (
        <div className="mb-6 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-700">Select a saved address</h4>
            <button
              type="button"
              onClick={handleNewAddress}
              className="text-xs text-orange-500 hover:text-orange-600 font-medium"
            >
              + Add new
            </button>
          </div>
          {savedAddresses.map((item, index) => (
            <label
              key={index}
              className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all ${selectedAddress === index
                  ? 'bg-orange-50 border-2 border-orange-500 shadow-sm'
                  : 'bg-white border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50/30'
                }`}
            >
              <input
                type="radio"
                name="saved-address"
                className="accent-orange-500 w-4 h-4 mt-1 flex-shrink-0"
                checked={selectedAddress === index}
                onChange={() => handleAddressSelect(item, index)}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800">
                    {item.addressType || 'Address'}
                  </span>
                  {item.isDefault && (
                    <span className="text-[10px] bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-medium">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-0.5">
                  {item.address1}, {item.address2 && `${item.address2}, `}
                  {getStateName(item.city)}, {getCountryName(item.country)} - {item.zipCode}
                </p>
              </div>
              {selectedAddress === index && (
                <AiOutlineCheck className="text-orange-500 text-lg flex-shrink-0" />
              )}
            </label>
          ))}
        </div>
      )}

      {/* Address Form */}
      {(showAddressForm || !userInfo) && (
        <form className="space-y-4">
          {/* User Info - Readonly */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <AiOutlineUser className="text-orange-500" />
                Full Name
              </label>
              <input
                type="text"
                value={user?.name || ''}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl shadow-sm text-gray-700 cursor-not-allowed"
                readOnly
              />
            </div>
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <AiOutlineMail className="text-orange-500" />
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ''}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl shadow-sm text-gray-700 cursor-not-allowed"
                readOnly
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <AiOutlinePhone className="text-orange-500" />
                Phone Number
              </label>
              <input
                type="tel"
                value={user?.phoneNumber || ''}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl shadow-sm text-gray-700 cursor-not-allowed"
                readOnly
              />
            </div>
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <FiMapPin className="text-orange-500" />
                Zip / Postal Code
              </label>
              <input
                type="text"
                value={zipCode || ''}
                onChange={(e) => setZipCode(e.target.value)}
                required
                placeholder="Enter zip code"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <BsGlobe className="text-orange-500" />
                Country
              </label>
              <select
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all appearance-none bg-white"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="">Select your country</option>
                {Country &&
                  Country.getAllCountries().map((item) => (
                    <option key={item.isoCode} value={item.isoCode}>
                      {item.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <BsBuilding className="text-orange-500" />
                State / City
              </label>
              <select
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all appearance-none bg-white"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={!country}
              >
                <option value="">
                  {country ? 'Select your state' : 'Select country first'}
                </option>
                {State &&
                  State.getStatesOfCountry(country).map((item) => (
                    <option key={item.isoCode} value={item.isoCode}>
                      {item.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <AiOutlineHome className="text-orange-500" />
                Address Line 1
              </label>
              <input
                type="text"
                required
                value={address1}
                onChange={(e) => setAddress1(e.target.value)}
                placeholder="Street address, P.O. box"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all placeholder:text-gray-400"
              />
            </div>
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <AiOutlineHome className="text-orange-500" />
                Address Line 2
              </label>
              <input
                type="text"
                value={address2}
                onChange={(e) => setAddress2(e.target.value)}
                placeholder="Apartment, suite, unit (optional)"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all placeholder:text-gray-400"
              />
            </div>
          </div>
        </form>
      )}

      {/* Address Type Selection */}
      {showAddressForm && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Address Type
          </label>
          <div className="flex gap-3">
            {['Home', 'Office', 'Other'].map((type) => (
              <button
                key={type}
                type="button"
                className="px-4 py-2 border-2 border-gray-200 rounded-xl text-sm font-medium hover:border-orange-300 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const CartData = ({
  handleSubmit,
  totalPrice,
  shipping,
  subTotalPrice,
  couponCode,
  setCouponCode,
  discountPercentage,
  isApplyingCoupon,
  cartItems,
}) => {
  const [showCouponInput, setShowCouponInput] = useState(false);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-orange-100 rounded-xl">
          <FiShoppingBag className="text-orange-500 text-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Order Summary</h2>
          <p className="text-sm text-gray-500">{cartItems?.length || 0} items in cart</p>
        </div>
      </div>

      {/* Cart Items Preview */}
      <div className="max-h-32 overflow-y-auto mb-4 space-y-2">
        {cartItems?.slice(0, 3).map((item, index) => (
          <div key={index} className="flex items-center gap-3 py-2 border-b border-gray-50">
            <img
              src={item?.images?.[0]?.url}
              alt={item.name}
              className="w-10 h-10 rounded-lg object-cover"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/40';
              }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">{item.name}</p>
              <p className="text-xs text-gray-500">Qty: {item.qty}</p>
            </div>
            <span className="text-sm font-semibold text-gray-800">₹{item.discountPrice}</span>
          </div>
        ))}
        {cartItems?.length > 3 && (
          <p className="text-xs text-gray-400 text-center">
            +{cartItems.length - 3} more items
          </p>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-semibold text-gray-800">₹{subTotalPrice.toFixed(2)}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600 flex items-center gap-1">
            <BsTruck className="text-orange-500" />
            Shipping
          </span>
          <span className="font-semibold text-gray-800">
            {shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}
          </span>
        </div>
        {discountPercentage > 0 && (
          <div className="flex justify-between py-2 border-b border-green-100 bg-green-50/50 px-3 rounded-lg">
            <span className="text-green-600 font-medium flex items-center gap-1">
              <AiOutlineTag className="text-green-500" />
              Discount
            </span>
            <span className="font-bold text-green-600">
              -₹{discountPercentage.toFixed(2)}
            </span>
          </div>
        )}
        <div className="flex justify-between pt-3">
          <span className="text-lg font-bold text-gray-800">Total</span>
          <span className="text-2xl font-bold text-orange-500">₹{totalPrice}</span>
        </div>
      </div>

      {/* Coupon Code Toggle */}
      <button
        type="button"
        className="mt-4 text-sm text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1"
        onClick={() => setShowCouponInput(!showCouponInput)}
      >
        {showCouponInput ? 'Hide coupon' : 'Have a coupon code?'}
        <AiOutlineTag size={14} />
      </button>

      {/* Coupon Code */}
      {showCouponInput && (
        <form onSubmit={handleSubmit} className="mt-3 pt-4 border-t border-gray-200">
          <div className="flex gap-3">
            <input
              type="text"
              className="flex-1 h-12 px-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm placeholder:text-gray-400 uppercase"
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              disabled={isApplyingCoupon}
            />
            <button
              className="px-6 h-12 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold text-sm transition-all shadow-md hover:shadow-lg disabled:opacity-70 whitespace-nowrap"
              type="submit"
              disabled={isApplyingCoupon || !couponCode.trim()}
            >
              {isApplyingCoupon ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
              ) : (
                'Apply'
              )}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Enter a valid coupon code to get discounts on eligible products
          </p>
        </form>
      )}

      {/* Delivery Info Note */}
      <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
        <div className="flex items-start gap-2">
          <AiOutlineSafety className="text-blue-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-blue-700">
            Free shipping on orders over ₹500. Estimated delivery in 3-5 business days.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserCheckout;