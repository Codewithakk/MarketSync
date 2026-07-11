import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { RxCross1 } from "react-icons/rx";
import { addToCart } from "../../redux/actions/cart";
import { useDispatch, useSelector } from "react-redux";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
  AiOutlineShoppingCart,
  AiOutlinePlus,
  AiOutlineMinus,
  AiOutlineStar,
  AiOutlineCheck,
  AiOutlineShareAlt,
  AiFillStar,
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
  FiMessageSquare
} from "react-icons/fi";
import { BsShieldCheck, BsTrophy } from "react-icons/bs";
import {
  addToWishlist,
  removeFromWishlist,
} from "../../redux/actions/wishlist";
import axios from "axios";
import { productPlaceholderImg, profilePlaceholderImg } from "../../assets";

const ProductDetailsCard = ({ setOpen, data }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [count, setCount] = useState(1);
  const [click, setClick] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [sellerProducts, setSellerProducts] = useState([]);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const { cart } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { user, isAuthenticated } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchSellerProducts = async () => {
      if (data && data?.seller._id) {
        try {
          const response = await axios.get(
            `${process.env.REACT_APP_BACKEND_URL}/products/seller/${data.seller._id}`
          );
          setSellerProducts(response.data.products);
        } catch (error) {
          console.error("Error fetching seller products:", error);
        }
      }
    };

    fetchSellerProducts();

    if (wishlist && wishlist.find((i) => i._id === data?._id)) {
      setClick(true);
    } else {
      setClick(false);
    }
  }, [data, wishlist]);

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

  const decrementCount = () => {
    if (count > 1) setCount(count - 1);
  };

  const incrementCount = () => {
    if (count < data.stock) {
      setCount(count + 1);
    } else {
      toast.warning("Maximum stock available");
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
    const existingItem = cart.find((item) => item._id === id);
    if (existingItem) {
      toast.error("Item already in cart. Please update quantity.");
      return;
    }
    if (data.stock < count) {
      toast.error("Product stock is limited. Please reduce quantity.");
      return;
    }

    setIsAddingToCart(true);
    const cartData = { ...data, qty: count };
    dispatch(addToCart(cartData));
    toast.success("🎉 Item added to cart!");
    setTimeout(() => setIsAddingToCart(false), 500);
  };

  const totalReviewsLength =
    sellerProducts &&
    sellerProducts.reduce((acc, product) => acc + product.reviews.length, 0);

  const totalRatings =
    sellerProducts &&
    sellerProducts.reduce(
      (acc, product) =>
        acc + product.reviews.reduce((sum, review) => sum + review.rating, 0),
      0
    );

  const avg = totalRatings / totalReviewsLength || 0;
  const averageRating = avg.toFixed(1);

  const isInCart = cart && cart.find((i) => i._id === data?._id);
  const discountPercentage = data.originalPrice && data.originalPrice !== data.discountPrice
    ? Math.round(((data.originalPrice - data.discountPrice) / data.originalPrice) * 100)
    : 0;

  return (
    <div>
      {data ? (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl relative animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              className="absolute right-4 top-4 z-10 bg-white rounded-full p-2.5 shadow-lg hover:bg-gray-100 transition-all hover:scale-110"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <RxCross1 size={20} className="text-gray-600" />
            </button>

            <div className="p-6 md:p-8">
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Left Column - Images */}
                <div className="lg:w-[45%]">
                  <div className="relative bg-gradient-to-br from-gray-50 to-white rounded-2xl overflow-hidden">
                    {discountPercentage > 0 && (
                      <div className="absolute top-4 left-4 z-10">
                        <span className="bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                          -{discountPercentage}% OFF
                        </span>
                      </div>
                    )}
                    {data.stock < 5 && data.stock > 0 && (
                      <div className="absolute top-4 right-4 z-10">
                        <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse">
                          Only {data.stock} left
                        </span>
                      </div>
                    )}
                    {data.stock === 0 && (
                      <div className="absolute top-4 right-4 z-10">
                        <span className="bg-gray-700 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                          Out of Stock
                        </span>
                      </div>
                    )}
                    <div className="flex justify-center p-6">
                      <img
                        src={
                          imgError
                            ? productPlaceholderImg
                            : data.images && data.images[selectedImage]?.url
                        }
                        alt={data.name}
                        className="w-full max-h-[350px] object-contain rounded-xl"
                        onError={() => setImgError(true)}
                      />
                    </div>
                  </div>

                  {/* Thumbnail Gallery */}
                  {data.images && data.images.length > 1 && (
                    <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                      {data.images.map((img, index) => (
                        <img
                          key={index}
                          src={img.url}
                          alt={`${data.name} ${index + 1}`}
                          className={`w-16 h-16 object-cover rounded-xl cursor-pointer transition-all flex-shrink-0 border-2 ${selectedImage === index
                            ? 'border-orange-500 shadow-md'
                            : 'border-gray-200 hover:border-gray-400'
                            }`}
                          onClick={() => setSelectedImage(index)}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = productPlaceholderImg;
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column - Product Info */}
                <div className="lg:flex-1 flex flex-col gap-4">
                  {/* Product Name */}
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-800 leading-tight">
                    {data.name}
                  </h1>

                  {/* Ratings */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <AiOutlineStar className="text-yellow-400 fill-current" />
                      <span className="font-semibold text-gray-700">{data.ratings || 0}</span>
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-sm text-gray-500">
                      {data.reviews?.length || 0} reviews
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-sm text-green-600 font-medium">
                      {data.soldOut || 0} sold
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 leading-relaxed text-sm">
                    {data.description}
                  </p>

                  {/* Price */}
                  <div className="flex items-end gap-3 py-2">
                    <h4 className="text-3xl font-bold text-orange-500">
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
                    <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                      <FiTruck className="text-orange-500" />
                      <span>Free Shipping</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                      <FiShield className="text-orange-500" />
                      <span>Secure Payment</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                      <FiClock className="text-orange-500" />
                      <span>24/7 Support</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                      <BsTrophy className="text-orange-500" />
                      <span>Quality Assured</span>
                    </div>
                  </div>

                  {/* Quantity Selector */}
                  <div className="flex items-center gap-6 mt-2">
                    <div className="flex items-center border-2 border-gray-200 rounded-full overflow-hidden bg-white shadow-sm">
                      <button
                        className="px-4 py-2.5 text-gray-600 hover:bg-orange-50 transition-colors disabled:opacity-50"
                        onClick={decrementCount}
                        disabled={count <= 1}
                      >
                        <AiOutlineMinus size={16} />
                      </button>
                      <span className="px-6 py-2.5 text-base font-semibold text-gray-800 min-w-[50px] text-center">
                        {count}
                      </span>
                      <button
                        className="px-4 py-2.5 text-gray-600 hover:bg-orange-50 transition-colors disabled:opacity-50"
                        onClick={incrementCount}
                        disabled={count >= data.stock}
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
                      className={`flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold rounded-full py-3 px-6 transition-all shadow-lg hover:shadow-xl ${isAddingToCart || data.stock === 0 || isInCart
                        ? 'opacity-70 cursor-not-allowed'
                        : ''
                        }`}
                      onClick={() => addToCartHandler(data._id)}
                      disabled={isAddingToCart || data.stock === 0 || isInCart}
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
                      ) : data.stock === 0 ? (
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

                  {/* Seller Info */}
                  <div className="mt-4 p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl border border-orange-100">
                    <Link
                      to={`/seller/profile/preview/${data.seller._id}`}
                      className="flex items-center gap-3"
                    >
                      <img
                        src={data?.seller?.avatar?.url}
                        alt={data.seller.name}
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
                            <AiFillStar className="text-yellow-400" />
                            <span className="text-sm font-medium ml-1">{averageRating}</span>
                          </div>
                          <span className="text-xs text-gray-500">
                            ({totalReviewsLength} reviews)
                          </span>
                        </div>
                      </div>
                      <button
                        className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-sm font-medium transition-colors flex items-center gap-2"
                        onClick={(e) => {
                          e.preventDefault();
                          handleMessageSubmit();
                        }}
                      >
                        <FiMessageSquare size={16} />
                        Contact
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Add animation styles */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scale-in {
          from { 
            opacity: 0;
            transform: scale(0.95) translateY(20px);
          }
          to { 
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ProductDetailsCard;