import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { getAllSellerProducts } from "../../../redux/actions/product";
import {
  Breadcrumb,
  SellerProfileData,
  SellerProfileSideBar,
  Footer,
  Header,
  Loader,
} from "../../../components";
import {
  AiOutlineUser,
  AiOutlineShop,
  AiOutlineStar,
  AiOutlineArrowLeft,
  AiOutlineHome,
  AiOutlineShopping,
  AiOutlineHeart,
  AiOutlineMessage
} from "react-icons/ai";
import { BsTrophy, BsShieldCheck, BsClock } from "react-icons/bs";
import axios from "axios";

const SellerProfilePreviewPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [sellerData, setSellerData] = useState({});
  const [sellerExists, setSellerExists] = useState(true);
  const [sellerStats, setSellerStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    totalReviews: 0,
    averageRating: 0,
    memberSince: "",
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setIsLoading(true);

    // Fetch seller data and products
    Promise.all([
      axios.get(`${process.env.REACT_APP_BACKEND_URL}/sellers/info/${id}`),
      dispatch(getAllSellerProducts(id)),
    ])
      .then(([sellerResponse]) => {
        if (!sellerResponse.data.seller) {
          setSellerExists(false);
          toast.error(
            "Oops! The Seller Profile you're looking for is not found."
          );
          navigate("/");
        } else {
          const seller = sellerResponse.data.seller;
          setSellerData(seller);
          setSellerExists(true);

          // Calculate seller stats
          const products = seller.products || [];
          const totalReviews = products.reduce(
            (acc, product) => acc + (product.reviews?.length || 0),
            0
          );
          const totalRatings = products.reduce(
            (acc, product) =>
              acc + (product.reviews?.reduce((sum, review) => sum + review.rating, 0) || 0),
            0
          );
          const averageRating = totalReviews > 0 ? (totalRatings / totalReviews).toFixed(1) : 0;

          setSellerStats({
            totalProducts: products.length,
            totalSales: products.reduce((acc, p) => acc + (p.soldOut || 0), 0),
            totalReviews,
            averageRating,
            memberSince: seller.createdAt?.slice(0, 10) || "N/A",
          });
        }
        setIsLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setSellerExists(false);
        toast.error(
          "Oops! The Seller Profile you're looking for is not found."
        );
        navigate("/");
        setIsLoading(false);
      });
  }, [dispatch, id, navigate]);

  if (!sellerExists) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <Loader />
        <p className="mt-4 text-gray-500 text-sm">Loading seller profile...</p>
      </div>
    );
  }

  return (
    <>
      <Header />
      <Breadcrumb mainTitle="Seller Profile" page="Profile" />

      {/* Quick Stats Bar */}
      <div className="w-11/12 mx-auto mt-4 md:mt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
          <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
            <div className="flex items-center justify-center gap-2 mb-1">
              <AiOutlineShop className="text-orange-500 text-lg" />
              <span className="text-xs font-medium text-gray-500 uppercase">Products</span>
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-800">
              {sellerStats.totalProducts}
            </p>
          </div>

          <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
            <div className="flex items-center justify-center gap-2 mb-1">
              <AiOutlineShopping className="text-green-500 text-lg" />
              <span className="text-xs font-medium text-gray-500 uppercase">Sales</span>
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-800">
              {sellerStats.totalSales}
            </p>
          </div>

          <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
            <div className="flex items-center justify-center gap-2 mb-1">
              <AiOutlineStar className="text-yellow-400 text-lg" />
              <span className="text-xs font-medium text-gray-500 uppercase">Rating</span>
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-800">
              {sellerStats.averageRating || "N/A"}
            </p>
          </div>

          <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow">
            <div className="flex items-center justify-center gap-2 mb-1">
              <AiOutlineHeart className="text-red-400 text-lg" />
              <span className="text-xs font-medium text-gray-500 uppercase">Reviews</span>
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-800">
              {sellerStats.totalReviews}
            </p>
          </div>

          <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow col-span-2 md:col-span-1">
            <div className="flex items-center justify-center gap-2 mb-1">
              <BsClock className="text-blue-500 text-lg" />
              <span className="text-xs font-medium text-gray-500 uppercase">Member Since</span>
            </div>
            <p className="text-sm md:text-base font-semibold text-gray-800">
              {sellerStats.memberSince}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-11/12 mx-auto flex flex-col lg:flex-row py-6 lg:py-10 gap-6">
        {/* Back Button - Mobile */}
        <button
          onClick={() => navigate(-1)}
          className="lg:hidden flex items-center gap-2 text-gray-600 hover:text-orange-500 transition-colors mb-2"
        >
          <AiOutlineArrowLeft size={20} />
          <span className="text-sm font-medium">Back</span>
        </button>

        {/* Sidebar */}
        <div className="w-full lg:w-[28%] xl:w-[25%]">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden lg:sticky lg:top-24">
            {/* Seller Profile Card Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-center">
              <div className="relative inline-block">
                <img
                  src={sellerData?.avatar?.url || "https://via.placeholder.com/120"}
                  alt={sellerData?.name || "Seller"}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover mx-auto"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/120";
                  }}
                />
                <div className="absolute bottom-0 right-0 bg-green-500 w-5 h-5 rounded-full border-2 border-white"></div>
              </div>
              <h2 className="text-xl font-bold text-white mt-3">
                {sellerData?.name || "Seller"}
              </h2>
              <div className="flex items-center justify-center gap-1 mt-1">
                <AiOutlineStar className="text-yellow-300" />
                <span className="text-white font-medium">
                  {sellerStats.averageRating || "0"}
                </span>
                <span className="text-white/80 text-sm">
                  ({sellerStats.totalReviews} reviews)
                </span>
              </div>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full">
                  {sellerStats.totalProducts} Products
                </span>
                <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full">
                  {sellerStats.totalSales} Sold
                </span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="p-4 space-y-2 border-b border-gray-100">
              <button
                onClick={() => {
                  // Handle contact seller
                  toast.info("Contact seller feature coming soon!");
                }}
                className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium py-2.5 rounded-xl transition-colors"
              >
                <AiOutlineMessage size={18} />
                Contact Seller
              </button>
              <button
                onClick={() => navigate(`/products?seller=${id}`)}
                className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-xl transition-colors"
              >
                <AiOutlineShop size={18} />
                View All Products
              </button>
            </div>

            <SellerProfileSideBar isOwner={false} sellerData={sellerData} />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="w-full lg:w-[72%] xl:w-[75%]">
          {/* Seller Info Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <BsTrophy className="text-orange-500" />
                  About the Seller
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Get to know {sellerData?.name || "the seller"}
                </p>
              </div>
              <div className="flex items-center gap-1 bg-green-50 text-green-600 px-3 py-1 rounded-full">
                <BsShieldCheck size={14} />
                <span className="text-xs font-medium">Verified</span>
              </div>
            </div>
            <p className="text-gray-700 leading-relaxed">
              {sellerData?.description || "No description provided by the seller."}
            </p>
          </div>

          {/* Products Grid */}
          <SellerProfileData isOwner={false} />

          {/* Trust Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-6">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-2xl mb-2">🔒</div>
              <p className="text-xs font-medium text-gray-600">Secure Payments</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-2xl mb-2">🚚</div>
              <p className="text-xs font-medium text-gray-600">Fast Delivery</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-2xl mb-2">🔄</div>
              <p className="text-xs font-medium text-gray-600">Easy Returns</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
              <div className="text-2xl mb-2">💬</div>
              <p className="text-xs font-medium text-gray-600">24/7 Support</p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default SellerProfilePreviewPage;