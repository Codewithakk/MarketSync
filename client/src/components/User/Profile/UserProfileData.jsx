/* eslint-disable no-unused-vars */
/* eslint-disable jsx-a11y/role-supports-aria-props */
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { RxCross1 } from "react-icons/rx";
import { MdTrackChanges } from "react-icons/md";
import { Country, State } from "country-state-city";
import { getUser } from "../../../redux/actions/user";
import { useDispatch, useSelector } from "react-redux";
import { getUserOrders } from "../../../redux/actions/order";
import { profilePlaceholderImg } from "../../../assets";
import {
  AiOutlineArrowRight,
  AiOutlineCamera,
  AiOutlineDelete,
  AiOutlinePlus,
  AiOutlineEdit,
  AiOutlineCheck,
  AiOutlineClose,
  AiOutlineInfoCircle,
} from "react-icons/ai";
import {
  FiPackage,
  FiShoppingBag,
  FiTruck,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiHome,
  FiBriefcase
} from "react-icons/fi";
import { BsShieldCheck, BsClock, BsTruck } from "react-icons/bs";
import { FaRupeeSign } from "react-icons/fa";
import {
  deleteUserAddress,
  updateUserAddress,
  updateUserInfo,
} from "../../../redux/actions/user";
import axios from "axios";
import Loader from "../../General/Loader";

const UserProfileData = ({ active }) => {
  const dispatch = useDispatch();
  const [avatar, setAvatar] = useState(null);
  const [password, setPassword] = useState("");
  const { user, error, successMessage } = useSelector((state) => state.user);
  const [name, setName] = useState(user && user.name);
  const [email, setEmail] = useState(user && user.email);
  const [phoneNumber, setPhoneNumber] = useState(user && user.phoneNumber);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch({ type: "clearErrors" });
    }
    if (successMessage) {
      toast.success(successMessage);
      dispatch({ type: "clearMessages" });
    }
  }, [dispatch, error, successMessage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    await dispatch(updateUserInfo(name, email, phoneNumber, password));
    setIsUpdating(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    const validTypes = ["image/jpeg", "image/jpg", "image/png"];

    if (!file) {
      toast.error("Please select an image file.");
      return;
    }

    if (!validTypes.includes(file.type)) {
      toast.error("Only JPG, JPEG, and PNG files are allowed.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      setAvatar(reader.result);

      try {
        await axios.put(
          `${process.env.REACT_APP_BACKEND_URL}/users/update-avatar`,
          { avatar: reader.result },
          {
            withCredentials: true,
            headers: { "Content-Type": "application/json" },
          }
        );
        dispatch(getUser());
        toast.success("Avatar updated successfully.");
      } catch (error) {
        toast.error(
          error?.response?.data?.message || "Failed to update avatar."
        );
      }
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full">
      {active === 1 && (
        <>
          <div className="flex justify-center w-full mb-8">
            <div className="relative group">
              <img
                src={`${user?.avatar?.url}`}
                className="w-32 h-32 md:w-40 md:h-40 lg:w-[150px] lg:h-[150px] rounded-full object-cover border-4 border-orange-200 shadow-xl group-hover:border-orange-500 transition-all duration-300"
                alt="User Profile"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = profilePlaceholderImg;
                }}
              />
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <label htmlFor="image" className="cursor-pointer">
                  <AiOutlineCamera className="text-white text-2xl" />
                </label>
              </div>
              <input
                type="file"
                id="image"
                className="hidden"
                onChange={handleImageUpload}
                accept="image/*"
              />
              <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
          </div>

          <div className="w-full flex flex-col items-center">
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <AiOutlineEdit className="text-orange-500" />
                Edit Profile
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                    />
                  </div>
                </div>

                <button
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
                  type="submit"
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Updating...
                    </>
                  ) : (
                    'Update Profile'
                  )}
                </button>
              </form>
            </div>
          </div>
        </>
      )}

      {active === 2 && <AllOrders />}
      {active === 3 && <AllRefundOrders />}
      {active === 5 && <TrackOrder />}
      {active === 6 && <ChangePassword />}
      {active === 7 && <Address />}
    </div>
  );
};

const AllOrders = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const { isLoading, orders } = useSelector((state) => state.order);

  useEffect(() => {
    dispatch(getUserOrders(user._id));
  }, [dispatch, user._id]);

  const getStatusColor = (status) => {
    const colors = {
      'Processing': 'bg-blue-100 text-blue-800',
      'Shipped': 'bg-purple-100 text-purple-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800',
      'Refund Success': 'bg-green-100 text-green-800',
      'Processing refund': 'bg-yellow-100 text-yellow-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'Processing': <FiClock className="text-blue-500" />,
      'Shipped': <FiTruck className="text-purple-500" />,
      'Delivered': <FiCheckCircle className="text-green-500" />,
      'Cancelled': <AiOutlineClose className="text-red-500" />,
    };
    return icons[status] || <FiClock className="text-gray-500" />;
  };

  return isLoading ? (
    <div className="flex items-center justify-center min-h-[300px]">
      <Loader />
    </div>
  ) : (
    <div className="w-full">
      {/* Mobile View */}
      <div className="block md:hidden space-y-4">
        {!orders || orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <FiPackage className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium">No orders found.</p>
            <p className="text-sm text-gray-400 mt-1">Start shopping to see your orders here.</p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-medium text-gray-500">Order ID</p>
                    <p className="text-sm font-semibold text-gray-800 truncate max-w-[180px]">
                      #{order._id.slice(-8)}
                    </p>
                  </div>
                  <Link to={`/user/order/${order._id}`}>
                    <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl p-2 transition-all shadow-md hover:shadow-lg">
                      <AiOutlineArrowRight size={16} />
                    </button>
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-medium text-gray-500">Status</p>
                    <p className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500">Items</p>
                    <p className="text-sm font-semibold text-gray-800">{order.cart.length}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500">Total</p>
                  <p className="text-lg font-bold text-orange-500">
                    ₹{order.totalPrice}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop View */}
      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {!orders || orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <FiPackage className="text-4xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-lg">No orders found.</p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">
                        #{order._id.slice(-10)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {order.cart.length} items
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">
                      ₹{order.totalPrice}
                    </td>
                    <td className="px-6 py-4">
                      <Link to={`/user/order/${order._id}`}>
                        <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl px-4 py-2 text-sm font-medium transition-all shadow-md hover:shadow-lg flex items-center gap-1">
                          View
                          <AiOutlineArrowRight size={14} />
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const AllRefundOrders = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const { isLoading, orders } = useSelector((state) => state.order);

  useEffect(() => {
    dispatch(getUserOrders(user._id));
  }, [dispatch, user._id]);

  const eligibleOrders = orders?.filter((item) => item.status === "Processing refund");

  return isLoading ? (
    <div className="flex items-center justify-center min-h-[300px]">
      <Loader />
    </div>
  ) : (
    <div className="w-full">
      {/* Mobile View */}
      <div className="block md:hidden space-y-4">
        {!eligibleOrders || eligibleOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <BsShieldCheck className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium">No refund orders found.</p>
            <p className="text-sm text-gray-400 mt-1">You haven't requested any refunds yet.</p>
          </div>
        ) : (
          eligibleOrders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-medium text-gray-500">Order ID</p>
                    <p className="text-sm font-semibold text-gray-800 truncate max-w-[180px]">
                      #{order._id.slice(-8)}
                    </p>
                  </div>
                  <Link to={`/user/order/${order._id}`}>
                    <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl p-2 transition-all">
                      <AiOutlineArrowRight size={16} />
                    </button>
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-medium text-gray-500">Status</p>
                    <p className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      <FiClock className="text-yellow-500" />
                      {order.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500">Items</p>
                    <p className="text-sm font-semibold text-gray-800">{order.cart.length}</p>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500">Total</p>
                  <p className="text-lg font-bold text-orange-500">₹{order.totalPrice}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop View */}
      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-orange-600 to-orange-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {!eligibleOrders || eligibleOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <BsShieldCheck className="text-4xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-lg">No refund orders found.</p>
                  </td>
                </tr>
              ) : (
                eligibleOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      #{order._id.slice(-10)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        <FiClock className="text-yellow-500" />
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{order.cart.length} items</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">₹{order.totalPrice}</td>
                    <td className="px-6 py-4">
                      <Link to={`/user/order/${order._id}`}>
                        <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl px-4 py-2 text-sm font-medium transition-all shadow-md hover:shadow-lg flex items-center gap-1">
                          View
                          <AiOutlineArrowRight size={14} />
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const TrackOrder = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const { isLoading, orders } = useSelector((state) => state.order);

  useEffect(() => {
    dispatch(getUserOrders(user._id));
  }, [dispatch, user._id]);

  const getStatusColor = (status) => {
    const colors = {
      'Processing': 'bg-blue-100 text-blue-800',
      'Shipped': 'bg-purple-100 text-purple-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return isLoading ? (
    <div className="flex items-center justify-center min-h-[300px]">
      <Loader />
    </div>
  ) : (
    <div className="w-full">
      {/* Mobile View */}
      <div className="block md:hidden space-y-4">
        {!orders || orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <MdTrackChanges className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium">No orders to track.</p>
          </div>
        ) : (
          orders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-medium text-gray-500">Order ID</p>
                    <p className="text-sm font-semibold text-gray-800 truncate max-w-[180px]">
                      #{order._id.slice(-8)}
                    </p>
                  </div>
                  <Link to={`/user/track/order/${order._id}`}>
                    <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl p-2 transition-all">
                      <MdTrackChanges size={16} />
                    </button>
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-medium text-gray-500">Status</p>
                    <p className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {order.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500">Items</p>
                    <p className="text-sm font-semibold text-gray-800">{order.cart.length}</p>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500">Total</p>
                  <p className="text-lg font-bold text-orange-500">₹{order.totalPrice}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop View */}
      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-purple-600 to-purple-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Track
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {!orders || orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <MdTrackChanges className="text-4xl text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-lg">No orders found.</p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      #{order._id.slice(-10)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{order.cart.length} items</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">₹{order.totalPrice}</td>
                    <td className="px-6 py-4">
                      <Link to={`/user/track/order/${order._id}`}>
                        <button className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl px-4 py-2 text-sm font-medium transition-all shadow-md hover:shadow-lg flex items-center gap-1">
                          <MdTrackChanges size={16} />
                          Track
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const passwordChangeHandler = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters!");
      return;
    }

    setIsUpdating(true);
    try {
      await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/users/update-password`,
        { oldPassword, newPassword, confirmPassword },
        { withCredentials: true }
      );
      toast.success("Password updated successfully!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update password.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <BsShieldCheck className="text-orange-500" />
          Change Password
        </h2>
        <form onSubmit={passwordChangeHandler} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all pr-12"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Enter your current password"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-50 p-3 rounded-xl">
            <AiOutlineInfoCircle className="text-orange-500" />
            <span>Password must be at least 6 characters long</span>
          </div>

          <button
            className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
            type="submit"
            disabled={isUpdating}
          >
            {isUpdating ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Updating...
              </>
            ) : (
              'Update Password'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

const Address = () => {
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [addressType, setAddressType] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const addressTypeData = [
    { name: "Default", icon: <FiHome /> },
    { name: "Home", icon: <FiHome /> },
    { name: "Office", icon: <FiBriefcase /> },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (addressType === "" || country === "" || city === "") {
      toast.error("Please fill all the fields!");
      return;
    }

    setIsAdding(true);
    await dispatch(
      updateUserAddress(
        country,
        city,
        address1,
        address2,
        zipCode,
        addressType
      )
    );
    setOpen(false);
    setCountry("");
    setCity("");
    setAddress1("");
    setAddress2("");
    setZipCode("");
    setAddressType("");
    setIsAdding(false);
  };

  const handleDelete = (item) => {
    const id = item._id;
    dispatch(deleteUserAddress(id));
    toast.success("Address deleted successfully!");
  };

  const getAddressIcon = (type) => {
    const icons = {
      'Default': <FiHome className="text-orange-500" />,
      'Home': <FiHome className="text-blue-500" />,
      'Office': <FiBriefcase className="text-purple-500" />,
    };
    return icons[type] || <FiMapPin className="text-gray-500" />;
  };

  return (
    <div className="w-full px-4 md:px-0">
      {open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <FiMapPin className="text-orange-500" />
                Add New Address
              </h3>
              <button
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                onClick={() => setOpen(false)}
              >
                <RxCross1 size={22} className="text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Country
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    required
                  >
                    <option value="">Select your country</option>
                    {Country?.getAllCountries().map((item) => (
                      <option key={item.isoCode} value={item.isoCode}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    State / City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    required
                    disabled={!country}
                  >
                    <option value="">
                      {country ? 'Select your state' : 'Select country first'}
                    </option>
                    {State?.getStatesOfCountry(country).map((item) => (
                      <option key={item.isoCode} value={item.isoCode}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    required
                    value={address1}
                    onChange={(e) => setAddress1(e.target.value)}
                    placeholder="Street address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Address Line 2
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    value={address2}
                    onChange={(e) => setAddress2(e.target.value)}
                    placeholder="Apartment, suite (optional)"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Zip / Postal Code
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="Enter zip code"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Address Type
                  </label>
                  <select
                    value={addressType}
                    onChange={(e) => setAddressType(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    required
                  >
                    <option value="">Select address type</option>
                    {addressTypeData.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
                disabled={isAdding}
              >
                {isAdding ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <AiOutlinePlus size={18} />
                    Add Address
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <FiMapPin className="text-orange-500" />
            My Addresses
          </h2>
          <p className="text-sm text-gray-500">Manage your saved addresses</p>
        </div>
        <button
          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2 text-sm"
          onClick={() => setOpen(true)}
        >
          <AiOutlinePlus size={16} />
          Add New Address
        </button>
      </div>

      {user?.addresses?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {user.addresses.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-gray-50 rounded-xl">
                    {getAddressIcon(item.addressType)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h5 className="font-semibold text-gray-800">
                        {item.addressType}
                      </h5>
                      {item.addressType === 'Default' && (
                        <span className="text-[10px] bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-medium">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {item.address1}, {item.address2 && `${item.address2}, `}
                      {item.city}, {item.country}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      📞 {user?.phoneNumber}
                    </p>
                    <p className="text-sm text-gray-500">
                      📮 {item.zipCode}
                    </p>
                  </div>
                </div>
                <button
                  className="p-2 hover:bg-red-50 rounded-xl transition-colors text-gray-400 hover:text-red-500"
                  onClick={() => handleDelete(item)}
                  aria-label="Delete address"
                >
                  <AiOutlineDelete size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
          <FiMapPin className="text-6xl text-gray-300 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-700 mb-2">
            No Addresses Saved
          </h4>
          <p className="text-sm text-gray-500 mb-4">
            Add your first address to make checkout faster
          </p>
          <button
            className="bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2"
            onClick={() => setOpen(true)}
          >
            <AiOutlinePlus size={16} />
            Add Address
          </button>
        </div>
      )}
    </div>
  );
};

export default UserProfileData;