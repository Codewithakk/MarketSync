import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { addToCart } from "../../redux/actions/cart";
import { useDispatch, useSelector } from "react-redux";
import { getAllSellerProducts } from "../../redux/actions/product";
import { productPlaceholderImg, profilePlaceholderImg } from "../../assets";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
  AiOutlineShoppingCart,
  AiOutlinePlus,
  AiOutlineMinus,
  AiOutlineShareAlt,
  AiOutlineCheck,
  AiOutlineStar,
  AiOutlineTruck,
  AiOutlineSafety,
  AiOutlineReload,
  AiOutlineClockCircle,
} from "react-icons/ai";
import {
  FiTruck,
  FiShield,
  FiClock,
  FiPackage,
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiStar,
  FiMessageSquare,
  FiCheckCircle
} from "react-icons/fi";
import { BsShieldCheck, BsTrophy, BsLightningCharge } from "react-icons/bs";
import {
  addToWishlist,
  removeFromWishlist,
} from "../../redux/actions/wishlist";
import Ratings from "./Ratings";
import axios from "axios";

const ProductDetails = ({ data }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [count, setCount] = useState(1);
  const [select, setSelect] = useState(0);
  const [click, setClick] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const { cart } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { products } = useSelector((state) => state.products);
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const [imgErrorArr, setImgErrorArr] = useState([]);

  const allImagesError =
    data?.images &&
    data.images.length > 0 &&
    imgErrorArr.length === data.images.length;

  useEffect(() => {
    dispatch(getAllSellerProducts(data && data?.seller._id));
    if (wishlist && wishlist.find((i) => i._id === data?._id)) {
      setClick(true);
    } else {
      setClick(false);
    }
  }, [data, dispatch, wishlist]);

  const incrementCount = () => {
    if (count < data.stock) {
      setCount(count + 1);
    } else {
      toast.warning("Maximum stock available");
    }
  };

  const decrementCount = () => {
    if (count > 1) {
      setCount(count - 1);
    }
  };

  const removeFromWishlistHandler = (data) => {
    setClick(!click);
    dispatch(removeFromWishlist(data));
    toast.info("Removed from wishlist");
  };

  const addToWishlistHandler = (data) => {
    setClick(!click);
    dispatch(addToWishlist(data));
    toast.success("Added to wishlist ❤️");
  };

  const addToCartHandler = (id) => {
    const isItemExists = cart && cart.find((i) => i._id === id);
    if (isItemExists) {
      toast.error("Item already in cart!");
      return;
    }
    if (data.stock < 1) {
      toast.error("Product out of stock!");
      return;
    }

    setIsAddingToCart(true);
    const cartData = { ...data, qty: count };
    dispatch(addToCart(cartData));
    toast.success("🎉 Item added to cart!");
    setTimeout(() => setIsAddingToCart(false), 500);
  };

  const handleMessageSubmit = async () => {
    if (isAuthenticated) {
      const userId = user._id;
      const sellerId = data.seller._id;
      const groupTitle = [userId, sellerId].sort().join("_");

      await axios
        .post(
          `${process.env.REACT_APP_BACKEND_URL}/conversations/new-conversation`,
          {
            groupTitle,
            userId,
            sellerId,
          }
        )
        .then((res) => {
          navigate(`/user/inbox?${res.data.conversation._id}`);
        })
        .catch((error) => {
          toast.error(error.response.data.message);
        });
    } else {
      toast.error("Please login to send a message!");
      navigate("/user/login");
    }
  };

  const totalReviewsLength =
    products &&
    products.reduce((acc, product) => acc + product.reviews.length, 0);

  const totalRatings =
    products &&
    products.reduce(
      (acc, product) =>
        acc + product.reviews.reduce((sum, review) => sum + review.rating, 0),
      0
    );

  const avg = totalRatings / totalReviewsLength || 0;
  const averageRating = avg.toFixed(1);

  const isInCart = cart && cart.find((i) => i._id === data?._id);
  const discountPercentage = data?.originalPrice && data?.originalPrice !== data?.discountPrice
    ? Math.round(((data.originalPrice - data.discountPrice) / data.originalPrice) * 100)
    : 0;
  const outOfStock = data?.stock === 0;

  return (
    <div className="w-full flex flex-col items-center py-6 md:py-10 min-h-screen bg-gray-50">
      {data ? (
        <>
          <div className="w-[95%] md:w-11/12 max-w-7xl bg-white rounded-2xl shadow-lg border border-gray-100 p-4 md:p-8 flex flex-col lg:flex-row gap-8 lg:gap-12">
            {/* Left Column - Images */}
            <div className="lg:flex-1">
              <div className="w-full bg-gradient-to-br from-gray-50 to-white rounded-2xl overflow-hidden relative">
                {discountPercentage > 0 && (
                  <div className="absolute top-4 left-4 z-10">
                    <span className="bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs md:text-sm font-bold px-3 py-1.5 rounded-full shadow-lg">
                      -{discountPercentage}% OFF
                    </span>
                  </div>
                )}
                {data.stock < 5 && data.stock > 0 && !outOfStock && (
                  <div className="absolute top-4 right-4 z-10">
                    <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse">
                      Only {data.stock} left
                    </span>
                  </div>
                )}
                {outOfStock && (
                  <div className="absolute top-4 right-4 z-10">
                    <span className="bg-gray-700 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                      Out of Stock
                    </span>
                  </div>
                )}
                <div className="w-full flex justify-center p-4">
                  {allImagesError ? (
                    <img
                      src={productPlaceholderImg}
                      alt="No images"
                      className="w-full max-h-[500px] object-contain rounded-xl"
                    />
                  ) : (
                    <img
                      src={`${data && data.images[select]?.url}`}
                      alt={data?.name}
                      className="w-full max-h-[500px] object-contain rounded-xl"
                      onError={() => {
                        setImgErrorArr((prev) =>
                          prev.includes(select) ? prev : [...prev, select]
                        );
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Thumbnail Gallery */}
              <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                {data.images &&
                  !allImagesError &&
                  data.images.map((i, index) =>
                    imgErrorArr.includes(index) ? null : (
                      <img
                        key={index}
                        src={`${i?.url}`}
                        alt={data?.name}
                        className={`w-16 h-16 md:w-20 md:h-20 object-contain rounded-xl shadow-sm border-2 cursor-pointer transition-all duration-200 flex-shrink-0 ${select === index
                            ? "border-orange-500 shadow-lg scale-105"
                            : "border-gray-200 hover:border-gray-300"
                          }`}
                        onClick={() => setSelect(index)}
                        onError={() => {
                          setImgErrorArr((prev) =>
                            prev.includes(index) ? prev : [...prev, index]
                          );
                        }}
                      />
                    )
                  )}
              </div>

              {/* Seller Info - Mobile */}
              <div className="lg:hidden mt-6 p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
                <Link
                  to={`/seller/profile/preview/${data?.seller._id}`}
                  className="flex items-center gap-3"
                >
                  <img
                    src={`${data?.seller?.avatar?.url}`}
                    alt={data?.seller?.name}
                    className="w-14 h-14 rounded-full border-2 border-orange-300 object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = profilePlaceholderImg;
                    }}
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-orange-600 text-lg">
                      {data.seller.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        <AiOutlineStar className="text-yellow-400" />
                        <span className="text-sm font-medium ml-1">{averageRating}</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        ({totalReviewsLength} reviews)
                      </span>
                    </div>
                  </div>
                  <button
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-sm font-medium transition-colors flex items-center gap-1"
                    onClick={handleMessageSubmit}
                  >
                    <FiMessageSquare size={16} />
                    Chat
                  </button>
                </Link>
              </div>
            </div>

            {/* Right Column - Product Details */}
            <div className="lg:flex-1 flex flex-col gap-4">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Link to="/" className="hover:text-orange-500">Home</Link>
                <span>/</span>
                <Link to="/products" className="hover:text-orange-500">Products</Link>
                <span>/</span>
                <span className="text-gray-600 truncate">{data.name}</span>
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 leading-tight">
                {data.name}
              </h1>

              <div className="flex items-center gap-3">
                <Ratings rating={data?.ratings} size={20} />
                <span className="text-sm text-gray-500">
                  ({data?.reviews?.length || 0} reviews)
                </span>
                <span className="w-px h-4 bg-gray-300"></span>
                <span className="text-sm text-green-600 font-medium">
                  {data.soldOut || 0} sold
                </span>
              </div>

              <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                {data.description}
              </p>

              {/* Price Section */}
              <div className="flex items-end gap-3 py-2">
                <h4 className="text-3xl md:text-4xl font-bold text-orange-500">
                  ₹{data.discountPrice}
                </h4>
                {data.originalPrice && data.originalPrice !== data.discountPrice && (
                  <>
                    <h3 className="text-lg text-gray-400 line-through">
                      ₹{data.originalPrice}
                    </h3>
                    <span className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                      Save ₹{(data.originalPrice - data.discountPrice).toFixed(2)}
                    </span>
                  </>
                )}
              </div>

              {/* Features */}
              <div className="grid grid-cols-2 gap-2 py-2">
                <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  <AiOutlineTruck className="text-orange-500" />
                  <span>Free Shipping</span>
                </div>
                <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  <AiOutlineReload className="text-orange-500" />
                  <span>30-Day Returns</span>
                </div>
                <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  <AiOutlineSafety className="text-orange-500" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  <AiOutlineClockCircle className="text-orange-500" />
                  <span>24/7 Support</span>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center gap-6 mt-2">
                <div className="flex items-center border-2 border-gray-200 rounded-full overflow-hidden bg-white shadow-sm">
                  <button
                    className="px-4 py-2.5 text-gray-600 hover:bg-orange-50 transition-colors disabled:opacity-50"
                    onClick={decrementCount}
                    disabled={count <= 1 || outOfStock}
                  >
                    <AiOutlineMinus size={16} />
                  </button>
                  <span className="px-6 py-2.5 text-base font-semibold text-gray-800 min-w-[50px] text-center">
                    {count}
                  </span>
                  <button
                    className="px-4 py-2.5 text-gray-600 hover:bg-orange-50 transition-colors disabled:opacity-50"
                    onClick={incrementCount}
                    disabled={count >= data.stock || outOfStock}
                  >
                    <AiOutlinePlus size={16} />
                  </button>
                </div>
                <span className="text-sm text-gray-500">
                  {data.stock} available
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mt-4">
                <button
                  className={`flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold rounded-full py-3 px-6 transition-all shadow-lg hover:shadow-xl ${isAddingToCart || outOfStock || isInCart
                      ? 'opacity-70 cursor-not-allowed'
                      : ''
                    }`}
                  onClick={() => addToCartHandler(data._id)}
                  disabled={isAddingToCart || outOfStock || isInCart}
                >
                  {isInCart ? (
                    <>
                      <AiOutlineCheck size={20} />
                      In Cart
                    </>
                  ) : isAddingToCart ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Adding...
                    </>
                  ) : outOfStock ? (
                    'Out of Stock'
                  ) : (
                    <>
                      <FiShoppingCart size={20} />
                      Add to Cart
                    </>
                  )}
                </button>

                <button
                  className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-full py-3 px-6 transition-colors"
                  onClick={() =>
                    click
                      ? removeFromWishlistHandler(data)
                      : addToWishlistHandler(data)
                  }
                  aria-label={click ? "Remove from wishlist" : "Add to wishlist"}
                >
                  {click ? (
                    <AiFillHeart size={20} className="text-red-500" />
                  ) : (
                    <FiHeart size={20} />
                  )}
                  {click ? 'Wishlisted' : 'Wishlist'}
                </button>

                <button
                  className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-full py-3 px-6 transition-colors"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: data.name,
                        text: data.description,
                        url: window.location.href,
                      }).catch(() => { });
                    } else {
                      navigator.clipboard?.writeText(window.location.href);
                      toast.success('Link copied to clipboard!');
                    }
                  }}
                >
                  <AiOutlineShareAlt size={20} />
                  Share
                </button>
              </div>

              {/* Seller Info - Desktop */}
              <div className="hidden lg:block mt-4 p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
                <Link
                  to={`/seller/profile/preview/${data?.seller._id}`}
                  className="flex items-center gap-3"
                >
                  <img
                    src={`${data?.seller?.avatar?.url}`}
                    alt={data?.seller?.name}
                    className="w-14 h-14 rounded-full border-2 border-orange-300 object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = profilePlaceholderImg;
                    }}
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-orange-600 text-lg">
                      {data.seller.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        <AiOutlineStar className="text-yellow-400" />
                        <span className="text-sm font-medium ml-1">{averageRating}</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        ({totalReviewsLength} reviews)
                      </span>
                    </div>
                  </div>
                  <button
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-sm font-medium transition-colors flex items-center gap-2"
                    onClick={handleMessageSubmit}
                  >
                    <FiMessageSquare size={18} />
                    Contact Seller
                  </button>
                </Link>
              </div>
            </div>
          </div>

          {/* Product Details Info Tabs */}
          <div className="w-[95%] md:w-11/12 max-w-7xl mt-8">
            <ProductDetailsInfo
              data={data}
              products={products}
              totalReviewsLength={totalReviewsLength}
              averageRating={averageRating}
            />
          </div>
        </>
      ) : null}
    </div>
  );
};

const ProductDetailsInfo = ({
  data,
  products,
  totalReviewsLength,
  averageRating,
}) => {
  const [active, setActive] = useState(1);

  const tabs = [
    { id: 1, label: 'Product Details', icon: <FiPackage /> },
    { id: 2, label: 'Reviews', icon: <FiStar /> },
    { id: 3, label: 'Seller Info', icon: <FiUser /> },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Tabs */}
      <div className="flex flex-wrap border-b border-gray-200 bg-gray-50/50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`flex items-center gap-2 px-4 md:px-6 py-3 md:py-4 text-sm md:text-base font-medium transition-all relative ${active === tab.id
                ? 'text-orange-600 bg-white'
                : 'text-gray-600 hover:text-orange-500 hover:bg-white/50'
              }`}
            onClick={() => setActive(tab.id)}
          >
            <span className="text-lg">{tab.icon}</span>
            {tab.label}
            {active === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4 md:p-6">
        {active === 1 && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">Product Description</h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {data.description}
            </p>
            {data.specifications && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(data.specifications).map(([key, value]) => (
                  <div key={key} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-600">{key}:</span>
                    <span className="text-sm text-gray-800">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {active === 2 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Customer Reviews</h3>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center">
                    <Ratings rating={data?.ratings} size={18} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {averageRating} out of 5
                  </span>
                  <span className="text-sm text-gray-500">
                    ({data?.reviews?.length || 0} reviews)
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {data?.reviews?.length > 0 ? (
                data.reviews.map((item, index) => (
                  <div
                    className="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:shadow-md transition-shadow"
                    key={index}
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={`${item.user.avatar?.url}`}
                        alt={item.user.name}
                        className="w-12 h-12 rounded-full border-2 border-gray-200 object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = profilePlaceholderImg;
                        }}
                      />
                      <div className="flex-1">
                        <div className="flex items-center flex-wrap gap-2">
                          <h1 className="font-semibold text-gray-800">
                            {item.user.name}
                          </h1>
                          <Ratings rating={item.rating} size={14} />
                          <span className="text-xs text-gray-400">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-700 mt-1">{item.comment}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📝</div>
                  <h4 className="text-lg font-semibold text-gray-700">No Reviews Yet</h4>
                  <p className="text-gray-500">Be the first to review this product</p>
                </div>
              )}
            </div>
          </div>
        )}

        {active === 3 && (
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Link to={`/seller/profile/preview/${data.seller._id}`}>
                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl">
                  <img
                    src={`${data?.seller?.avatar?.url}`}
                    className="w-20 h-20 rounded-full border-2 border-orange-300 object-cover"
                    alt={data?.seller?.name || "Seller"}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = profilePlaceholderImg;
                    }}
                  />
                  <div>
                    <h3 className="text-xl font-bold text-orange-600">
                      {data.seller.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        <AiOutlineStar className="text-yellow-400" />
                        <span className="font-medium ml-1">{averageRating}</span>
                      </div>
                      <span className="text-sm text-gray-500">
                        ({totalReviewsLength} reviews)
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
              <p className="mt-4 text-gray-700 leading-relaxed">
                {data.seller.description || 'No description provided'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-600">Joined</span>
                <span className="text-gray-800">
                  {data.seller?.createdAt?.slice(0, 10)}
                </span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-600">Total Products</span>
                <span className="text-gray-800 font-semibold">
                  {products && products.length}
                </span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-600">Total Reviews</span>
                <span className="text-gray-800 font-semibold">
                  {totalReviewsLength}
                </span>
              </div>
              <Link to={`/seller/profile/preview/${data.seller._id}`}>
                <button className="w-full mt-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg">
                  Visit Full Profile
                </button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;