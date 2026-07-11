import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Header,
  Loader,
  Breadcrumb,
  UserProfileSideBar,
  UserProfileData,
  Footer,
} from "../../../components";
import {
  AiOutlineUser,
  AiOutlineShop,
  AiOutlineHeart,
  AiOutlineSetting,
  AiOutlineLogout,
  AiOutlineDashboard,
  AiOutlineShoppingBag,
  AiOutlineStar,
  AiOutlineBell,
  AiOutlineMessage
} from "react-icons/ai";
import { BsTrophy, BsShieldCheck, BsClock } from "react-icons/bs";
import { FiPackage, FiShoppingBag, FiUsers } from "react-icons/fi";

const UserProfilePage = () => {
  const [active, setActive] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const { loading, user } = useSelector((state) => state.user);

  useEffect(() => {
    window.scrollTo(0, 0);

    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Calculate user stats
  const userStats = {
    orders: user?.orders?.length || 0,
    wishlist: user?.wishlist?.length || 0,
    reviews: user?.reviews?.length || 0,
    memberSince: user?.createdAt?.slice(0, 10) || 'N/A',
  };

  return (
    <>
      <Header />
      <Breadcrumb mainTitle="Your Profile" page="Profile" />

      <div className="w-full min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Profile Header - Mobile */}
          {isMobile && !loading && (
            <div className="lg:hidden pt-4 pb-6">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img
                      src={user?.avatar?.url || 'https://via.placeholder.com/80'}
                      alt={user?.name || 'User'}
                      className="w-16 h-16 rounded-full object-cover border-2 border-orange-500"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://via.placeholder.com/80';
                      }}
                    />
                    <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="flex-1">
                    <h2 className="text-lg font-bold text-gray-800">{user?.name || 'User'}</h2>
                    <p className="text-sm text-gray-500">{user?.email || 'user@email.com'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                        Verified
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
                  <div className="text-center">
                    <p className="text-lg font-bold text-orange-500">{userStats.orders}</p>
                    <p className="text-[10px] text-gray-500 font-medium">Orders</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-orange-500">{userStats.wishlist}</p>
                    <p className="text-[10px] text-gray-500 font-medium">Wishlist</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-orange-500">{userStats.reviews}</p>
                    <p className="text-[10px] text-gray-500 font-medium">Reviews</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex flex-col lg:flex-row gap-6 py-6 lg:py-10">
            {loading ? (
              <div className="flex flex-1 items-center justify-center min-h-[400px]">
                <div className="text-center">
                  <Loader />
                  <p className="mt-4 text-sm text-gray-500">Loading your profile...</p>
                </div>
              </div>
            ) : (
              <>
                {/* Sidebar */}
                <div className="w-full lg:w-80 lg:flex-shrink-0">
                  <div className="lg:sticky lg:top-24">
                    {/* User Card - Desktop */}
                    <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <img
                            src={user?.avatar?.url || 'https://via.placeholder.com/80'}
                            alt={user?.name || 'User'}
                            className="w-16 h-16 rounded-full object-cover border-2 border-orange-500"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://via.placeholder.com/80';
                            }}
                          />
                          <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-800 truncate">{user?.name || 'User'}</h3>
                          <p className="text-xs text-gray-500 truncate">{user?.email || 'user@email.com'}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <BsShieldCheck className="text-green-500 text-xs" />
                            <span className="text-[10px] text-green-600 font-medium">Verified Account</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Quick Stats - Desktop */}
                    <div className="hidden lg:grid grid-cols-3 gap-2 mb-4">
                      <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
                        <FiPackage className="text-orange-500 text-lg mx-auto mb-1" />
                        <p className="text-lg font-bold text-gray-800">{userStats.orders}</p>
                        <p className="text-[10px] text-gray-500">Orders</p>
                      </div>
                      <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
                        <AiOutlineHeart className="text-red-400 text-lg mx-auto mb-1" />
                        <p className="text-lg font-bold text-gray-800">{userStats.wishlist}</p>
                        <p className="text-[10px] text-gray-500">Wishlist</p>
                      </div>
                      <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
                        <AiOutlineStar className="text-yellow-400 text-lg mx-auto mb-1" />
                        <p className="text-lg font-bold text-gray-800">{userStats.reviews}</p>
                        <p className="text-[10px] text-gray-500">Reviews</p>
                      </div>
                    </div>

                    <UserProfileSideBar active={active} setActive={setActive} />
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 min-w-0">
                  <UserProfileData active={active} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default UserProfilePage;