import { useEffect } from "react";
import { Link } from "react-router-dom";
import { MdBorderClear } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { getSellerOrders } from "../../../redux/actions/order";
import { getAllSellerProducts } from "../../../redux/actions/product";
import { AiOutlineArrowRight, AiOutlineClockCircle, AiOutlineEye, AiOutlineLineChart, AiOutlineMoneyCollect, AiOutlineShopping } from "react-icons/ai";
import { FiCheckCircle, FiClock, FiDollarSign, FiPackage, FiTruck } from "react-icons/fi";
import { BsShop } from "react-icons/bs";
import { BiTrendingUp } from "react-icons/bi";

const SellerDashboardHero = () => {
  const dispatch = useDispatch();
  const { orders } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);
  const { products } = useSelector((state) => state.products);

  useEffect(() => {
    if (seller?._id) {
      dispatch(getSellerOrders(seller._id));
      dispatch(getAllSellerProducts(seller._id));
    }
  }, [dispatch, seller]);

  const availableBalance = seller?.availableBalance?.toFixed(2) || "0.00";

  // Calculate statistics
  const totalOrders = orders?.length || 0;
  const totalProducts = products?.length || 0;
  const totalRevenue = orders?.reduce((acc, order) => acc + parseFloat(order.totalPrice), 0) || 0;
  const completedOrders = orders?.filter(order => order.status === "Delivered")?.length || 0;
  const pendingOrders = orders?.filter(order => order.status === "Processing" || order.status === "Shipped")?.length || 0;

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
      'Cancelled': <AiOutlineClockCircle className="text-red-500" />,
    };
    return icons[status] || <FiClock className="text-gray-500" />;
  };

  return (
    <div className="w-full">
      {/* Welcome Section */}
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
          <span className="text-orange-500">👋</span>
          Welcome back, {seller?.name || 'Seller'}!
        </h2>
        <p className="text-gray-500 text-sm mt-1">Here's what's happening with your store today</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 w-full">
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-50 rounded-xl group-hover:bg-green-100 transition-colors">
                <FiDollarSign size={24} className="text-green-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Balance</h3>
                <p className="text-xl font-bold text-gray-900">₹{availableBalance}</p>
              </div>
            </div>
            <Link to="/seller/dashboard-withdraw-money">
              <button className="text-xs bg-orange-50 hover:bg-orange-100 text-orange-600 font-medium px-3 py-1.5 rounded-lg transition-colors">
                Withdraw
              </button>
            </Link>
          </div>
          <p className="text-xs text-gray-400 mt-2">(with 10% service charge)</p>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 rounded-xl">
              <FiPackage size={24} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Total Orders</h3>
              <p className="text-xl font-bold text-gray-900">{totalOrders}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 text-xs">
            <span className="text-green-600">✅ {completedOrders} completed</span>
            <span className="text-yellow-600">⏳ {pendingOrders} pending</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 rounded-xl">
              <BsShop size={24} className="text-purple-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Total Products</h3>
              <p className="text-xl font-bold text-gray-900">{totalProducts}</p>
            </div>
          </div>
          <Link to="/seller/dashboard-products">
            <p className="text-xs text-orange-500 hover:text-orange-600 font-medium mt-2 inline-flex items-center gap-1">
              View all products
              <AiOutlineArrowRight size={12} />
            </p>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-50 rounded-xl">
              <BiTrendingUp size={24} className="text-orange-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
              <p className="text-xl font-bold text-orange-600">₹{totalRevenue.toFixed(2)}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
            <AiOutlineLineChart size={14} className="text-green-500" />
            <span>+12.5% from last month</span>
          </div>
        </div>
      </div>

      <br />

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Link to="/seller/dashboard-add-product">
          <button className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-medium text-sm transition-all shadow-md hover:shadow-lg flex items-center gap-2">
            <AiOutlineShopping size={18} />
            Add New Product
          </button>
        </Link>
        <Link to="/seller/dashboard-orders">
          <button className="px-5 py-2.5 border-2 border-gray-200 hover:border-orange-500 text-gray-700 hover:text-orange-500 rounded-xl font-medium text-sm transition-all flex items-center gap-2">
            <AiOutlineEye size={18} />
            View All Orders
          </button>
        </Link>
      </div>

      {/* Latest Orders */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2">
          <FiClock className="text-orange-500" />
          Latest Orders
        </h3>
        <Link to="/seller/dashboard-orders">
          <button className="text-sm text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1">
            View All
            <AiOutlineArrowRight size={14} />
          </button>
        </Link>
      </div>

      {/* Mobile View */}
      <div className="block md:hidden space-y-4">
        {!orders || orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <FiPackage className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium">No orders found.</p>
            <p className="text-sm text-gray-400 mt-1">Start selling to see orders here.</p>
          </div>
        ) : (
          orders.slice(0, 5).map((order) => (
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
                  <Link to={`/seller/order/${order._id}`}>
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
                    <p className="text-sm font-semibold text-gray-800">
                      {order.cart.reduce((acc, item) => acc + item.qty, 0)}
                    </p>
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
                orders.slice(0, 10).map((order) => (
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
                      {order.cart.reduce((acc, item) => acc + item.qty, 0)} items
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">
                      ₹{order.totalPrice}
                    </td>
                    <td className="px-6 py-4">
                      <Link to={`/seller/order/${order._id}`}>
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

export default SellerDashboardHero;
