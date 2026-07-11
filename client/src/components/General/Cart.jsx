import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { RxCross1 } from "react-icons/rx";
import { IoBagHandleOutline, IoBagCheckOutline } from "react-icons/io5";
import { HiOutlineMinus, HiPlus } from "react-icons/hi";
import { FiTrash2, FiShoppingBag } from "react-icons/fi";
import { AiOutlineShoppingCart, AiOutlineArrowRight } from "react-icons/ai";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, removeFromCart } from "../../redux/actions/cart";
import { productPlaceholderImg } from "../../assets";

const Cart = ({ setOpenCart }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart } = useSelector((state) => state.cart);
  const [cartVisible, setCartVisible] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [isCheckoutHovered, setIsCheckoutHovered] = useState(false);

  useEffect(() => {
    setTimeout(() => setCartVisible(true), 10);
  }, []);

  const removeFromCartHandler = (data) => {
    setRemovingId(data._id);
    setTimeout(() => {
      dispatch(removeFromCart(data));
      setRemovingId(null);
      toast.info("Item removed from cart");
    }, 300);
  };

  const totalPrice = cart.reduce(
    (acc, item) => acc + item.qty * item.discountPrice,
    0
  );

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);

  const quantityChangeHandler = (data) => {
    dispatch(addToCart(data));
  };

  const handleClose = () => {
    setCartVisible(false);
    setTimeout(() => setOpenCart(false), 350);
  };

  const handleCheckout = () => {
    handleClose();
    setTimeout(() => navigate("/cart/checkout"), 400);
  };

  // Calculate savings
  const totalOriginalPrice = cart.reduce(
    (acc, item) => acc + item.qty * (item.originalPrice || item.discountPrice),
    0
  );
  const totalSavings = totalOriginalPrice - totalPrice;

  return (
    <div
      className="fixed inset-0 bg-[#0000004b] backdrop-blur-sm z-50 transition-opacity duration-300"
      onClick={handleClose}
    >
      <div
        className={`fixed top-0 right-0 h-full w-[92%] sm:w-[80%] md:w-[60%] lg:w-[40%] xl:w-[30%] bg-white flex flex-col shadow-2xl transition-all duration-400 ${cartVisible
          ? "translate-x-0 opacity-100"
          : "translate-x-full opacity-0"
          }`}
        onClick={(e) => e.stopPropagation()}
      >
        {cart && cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="w-28 h-28 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FiShoppingBag size={48} className="text-gray-300" />
            </div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">Your cart is empty</h3>
            <p className="text-sm text-gray-500 text-center max-w-xs">
              Looks like you haven't added any items to your cart yet. Start shopping now!
            </p>
            <button
              onClick={handleClose}
              className="mt-6 px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-medium transition-colors shadow-lg hover:shadow-xl"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-500 rounded-full">
                  <IoBagHandleOutline className="text-white text-lg" />
                </div>
                <div>
                  <h5 className="text-lg font-bold text-gray-800">Your Cart</h5>
                  <p className="text-xs text-gray-500">
                    {totalItems} {totalItems === 1 ? 'item' : 'items'}
                  </p>
                </div>
              </div>
              <button
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                onClick={handleClose}
                aria-label="Close cart"
              >
                <RxCross1 size={22} className="text-gray-600 hover:text-orange-500 transition-colors" />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.map((item, index) => (
                <CartSingle
                  key={index}
                  data={item}
                  quantityChangeHandler={quantityChangeHandler}
                  removeFromCartHandler={removeFromCartHandler}
                  isRemoving={removingId === item._id}
                />
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 bg-gray-50/80 p-4">
              {/* Cart Summary */}
              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Subtotal ({totalItems} items)</span>
                  <span className="font-semibold text-gray-800">Rs.{totalPrice.toFixed(2)}</span>
                </div>
                {totalSavings > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-green-600">You Save</span>
                    <span className="font-semibold text-green-600">-Rs.{totalSavings.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-200">
                  <span className="font-bold text-gray-800">Total</span>
                  <span className="text-xl font-bold text-orange-500">
                    Rs.{totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleCheckout}
                  className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-xl"
                  onMouseEnter={() => setIsCheckoutHovered(true)}
                  onMouseLeave={() => setIsCheckoutHovered(false)}
                >
                  <IoBagCheckOutline size={20} />
                  Checkout
                  <AiOutlineArrowRight className={`transition-transform duration-300 ${isCheckoutHovered ? 'translate-x-1' : ''}`} />
                </button>
                <button
                  onClick={() => {
                    // Clear cart
                    cart.forEach(item => dispatch(removeFromCart(item)));
                    toast.success('Cart cleared');
                  }}
                  className="px-4 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl transition-colors"
                  aria-label="Clear cart"
                >
                  <FiTrash2 size={20} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const CartSingle = ({
  data,
  quantityChangeHandler,
  removeFromCartHandler,
  isRemoving
}) => {
  const [value, setValue] = useState(data.qty);
  const [imageError, setImageError] = useState(false);

  const totalPrice = data.discountPrice * value;

  const increment = (data) => {
    if (data.stock <= value) {
      toast.error("Product stock limited!");
    } else {
      const newQty = value + 1;
      setValue(newQty);
      const updatecart = { ...data, qty: newQty };
      quantityChangeHandler(updatecart);
    }
  };

  const decrement = (data) => {
    if (value > 1) {
      const newQty = value - 1;
      setValue(newQty);
      const updatecart = { ...data, qty: newQty };
      quantityChangeHandler(updatecart);
    }
  };

  const discountPercentage = data.originalPrice && data.originalPrice !== data.discountPrice
    ? Math.round(((data.originalPrice - data.discountPrice) / data.originalPrice) * 100)
    : 0;

  return (
    <div
      className={`flex gap-4 bg-white rounded-xl p-3 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 ${isRemoving ? 'opacity-0 scale-95 -translate-x-10' : 'opacity-100 scale-100 translate-x-0'
        }`}
    >
      {/* Product Image */}
      <Link
        to={`/product/${data._id}`}
        className="flex-shrink-0 w-20 h-20 bg-gray-50 rounded-xl overflow-hidden border border-gray-200 flex items-center justify-center hover:border-orange-300 transition-colors"
        onClick={() => {
          setTimeout(() => {
            const modal = document.querySelector('.fixed.inset-0.bg-\\[\\#0000004b\\]');
            if (modal) modal.click();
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
          onClick={() => {
            setTimeout(() => {
              const modal = document.querySelector('.fixed.inset-0.bg-\\[\\#0000004b\\]');
              if (modal) modal.click();
            }, 100);
          }}
        >
          {data.name}
        </Link>

        {/* Price & Quantity */}
        <div className="flex items-center justify-between mt-1">
          <div>
            <span className="text-lg font-bold text-orange-500">
              Rs.{data.discountPrice}
            </span>
            {discountPercentage > 0 && (
              <span className="ml-1 text-xs font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                -{discountPercentage}%
              </span>
            )}
            <span className="text-xs text-gray-400 ml-1">× {value}</span>
          </div>
          <span className="text-sm font-bold text-gray-800">
            Rs.{totalPrice.toFixed(2)}
          </span>
        </div>

        {/* Quantity Controls */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1 bg-gray-100 rounded-full p-1">
            <button
              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white hover:shadow-md transition-all disabled:opacity-50"
              onClick={() => decrement(data)}
              disabled={value <= 1}
            >
              <HiOutlineMinus size={16} className="text-gray-600" />
            </button>
            <span className="w-8 text-center font-semibold text-sm text-gray-700">
              {value}
            </span>
            <button
              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white hover:shadow-md transition-all disabled:opacity-50"
              onClick={() => increment(data)}
              disabled={value >= data.stock}
            >
              <HiPlus size={16} className="text-gray-600" />
            </button>
          </div>

          <button
            className="text-gray-400 hover:text-red-500 transition-colors p-1.5 hover:bg-red-50 rounded-full"
            onClick={() => removeFromCartHandler(data)}
            aria-label="Remove item"
          >
            <FiTrash2 size={16} />
          </button>
        </div>

        {/* Stock Warning */}
        {data.stock <= 5 && data.stock > 0 && (
          <div className="mt-1 text-xs text-amber-500 font-medium">
            ⚠️ Only {data.stock} left in stock
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;