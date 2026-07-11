import { useState, useEffect } from "react";
import { RxCross1 } from "react-icons/rx";
import { BsCartPlus, BsCartCheck } from "react-icons/bs";
import { AiOutlineHeart, AiFillHeart, AiOutlineShoppingCart } from "react-icons/ai";
import { FiTrash2 } from "react-icons/fi";
import { addToCart } from "../../redux/actions/cart";
import { useDispatch, useSelector } from "react-redux";
import { removeFromWishlist } from "../../redux/actions/wishlist";
import { productPlaceholderImg } from "../../assets";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const Wishlist = ({ setOpenWishlist }) => {
  const dispatch = useDispatch();
  const { wishlist } = useSelector((state) => state.wishlist);
  const { cart } = useSelector((state) => state.cart);
  const [wishlistVisible, setWishlistVisible] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [addingToCartId, setAddingToCartId] = useState(null);

  useEffect(() => {
    setTimeout(() => setWishlistVisible(true), 10);
  }, []);

  const addToCartHandler = (data) => {
    setAddingToCartId(data._id);
    const newData = { ...data, qty: 1 };
    dispatch(addToCart(newData));
    setTimeout(() => {
      setAddingToCartId(null);
      setOpenWishlist(false);
    }, 500);
  };

  const removeFromWishlistHandler = (data) => {
    setRemovingId(data._id);
    setTimeout(() => {
      dispatch(removeFromWishlist(data));
      setRemovingId(null);
    }, 300);
  };

  const handleClose = () => {
    setWishlistVisible(false);
    setTimeout(() => setOpenWishlist(false), 350);
  };

  // Calculate total price
  const totalPrice = wishlist?.reduce((acc, item) => acc + item.discountPrice, 0) || 0;

  return (
    <div
      className="fixed inset-0 bg-[#0000004b] backdrop-blur-sm z-50 transition-opacity duration-300"
      onClick={handleClose}
    >
      <div
        className={`fixed top-0 right-0 h-full w-[92%] sm:w-[80%] md:w-[60%] lg:w-[40%] xl:w-[30%] bg-white flex flex-col shadow-2xl transition-all duration-400 ${wishlistVisible
          ? "translate-x-0 opacity-100"
          : "translate-x-full opacity-0"
          }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500 rounded-full">
              <AiFillHeart className="text-white text-lg" />
            </div>
            <div>
              <h5 className="text-lg font-bold text-gray-800">Wishlist</h5>
              <p className="text-xs text-gray-500">
                {wishlist?.length || 0} items
              </p>
            </div>
          </div>
          <button
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            onClick={handleClose}
            aria-label="Close wishlist"
          >
            <RxCross1 size={22} className="text-gray-600 hover:text-orange-500 transition-colors" />
          </button>
        </div>

        {/* Content */}
        {wishlist && wishlist.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <AiOutlineHeart size={40} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">Your wishlist is empty</h3>
            <p className="text-sm text-gray-500 text-center max-w-xs">
              Start adding your favorite items to your wishlist and save them for later.
            </p>
            <button
              onClick={handleClose}
              className="mt-6 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-medium transition-colors"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {wishlist.map((item, index) => (
                <WishlistSingle
                  key={index}
                  data={item}
                  removeFromWishlistHandler={removeFromWishlistHandler}
                  addToCartHandler={addToCartHandler}
                  isRemoving={removingId === item._id}
                  isAddingToCart={addingToCartId === item._id}
                  isInCart={cart?.some(cartItem => cartItem._id === item._id)}
                />
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 p-4 bg-gray-50/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-600">Total Value</span>
                <span className="text-lg font-bold text-orange-500">
                  Rs.{totalPrice.toFixed(2)}
                </span>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    handleClose();
                    // Navigate to cart or show notification
                  }}
                  className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium py-2.5 rounded-xl transition-colors shadow-md hover:shadow-lg"
                >
                  <AiOutlineShoppingCart size={18} />
                  Add All to Cart
                </button>
                <button
                  onClick={() => {
                    // Clear wishlist
                    wishlist.forEach(item => {
                      dispatch(removeFromWishlist(item));
                    });
                    toast.success('Wishlist cleared');
                  }}
                  className="px-4 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl transition-colors"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const WishlistSingle = ({
  data,
  removeFromWishlistHandler,
  addToCartHandler,
  isRemoving,
  isAddingToCart,
  isInCart,
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className={`flex items-center gap-4 bg-white rounded-xl p-3 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 ${isRemoving ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
    >
      {/* Product Image */}
      <Link
        to={`/product/${data._id}`}
        className="flex-shrink-0 w-20 h-20 bg-gray-50 rounded-xl overflow-hidden border border-gray-200 flex items-center justify-center hover:border-orange-300 transition-colors"
        onClick={() => {
          // Close wishlist when navigating
          setTimeout(() => {
            document.querySelector('.fixed.inset-0.bg-\\[\\#0000004b\\]')?.click();
          }, 100);
        }}
      >
        <img
          src={imageError ? productPlaceholderImg : data?.images?.[0]?.url}
          alt={data.name}
          className="w-16 h-16 object-contain"
          onError={() => setImageError(true)}
        />
      </Link>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <Link
          to={`/product/${data._id}`}
          className="font-semibold text-gray-800 text-sm hover:text-orange-500 transition-colors line-clamp-2"
        >
          {data.name}
        </Link>

        <div className="flex items-center gap-2 mt-1">
          <span className="text-lg font-bold text-orange-500">
            Rs.{data.discountPrice}
          </span>
          {data.originalPrice && data.originalPrice !== data.discountPrice && (
            <span className="text-xs text-gray-400 line-through">
              Rs.{data.originalPrice}
            </span>
          )}
        </div>

        {data.stock < 5 && data.stock > 0 && (
          <span className="text-xs text-amber-500 font-medium">
            Only {data.stock} left
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <button
          className={`p-2 rounded-full transition-all duration-200 ${isInCart
            ? 'bg-green-100 text-green-600 cursor-not-allowed'
            : isAddingToCart
              ? 'bg-orange-100 text-orange-500'
              : 'bg-orange-50 text-orange-500 hover:bg-orange-500 hover:text-white'
            }`}
          onClick={() => addToCartHandler(data)}
          disabled={isInCart || isAddingToCart}
          title={isInCart ? "Already in cart" : "Add to cart"}
        >
          {isInCart ? (
            <BsCartCheck size={18} />
          ) : isAddingToCart ? (
            <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <BsCartPlus size={18} />
          )}
        </button>

        <button
          className="p-2 bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-all duration-200"
          onClick={() => removeFromWishlistHandler(data)}
          title="Remove from wishlist"
        >
          <FiTrash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default Wishlist;