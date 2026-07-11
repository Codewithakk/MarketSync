import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { RxCross1 } from "react-icons/rx";
import { useNavigate } from "react-router-dom";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import {
  CardNumberElement,
  CardCvcElement,
  CardExpiryElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import {
  AiOutlineCreditCard,
  AiOutlineCheck,
  AiOutlineArrowRight,
  AiOutlineLock,
  AiOutlineSafety,
  AiOutlineWallet
} from "react-icons/ai";
import { BsPaypal, BsCashCoin, BsShieldCheck, BsCreditCard } from "react-icons/bs";
import { FiCreditCard, FiLock } from "react-icons/fi";
import axios from "axios";

const UserPayment = () => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [orderData, setOrderData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { user } = useSelector((state) => state.user);

  useEffect(() => {
    const storedOrder = localStorage.getItem("latestOrder");
    if (storedOrder) {
      setOrderData(JSON.parse(storedOrder));
    }
  }, []);

  const order = {
    cart: orderData?.cart,
    shippingAddress: orderData?.shippingAddress,
    user: user && user,
    totalPrice: orderData?.totalPrice,
  };

  const createOrder = (data, actions) => {
    return actions.order
      .create({
        purchase_units: [
          {
            description: "Order Payment",
            amount: {
              currency_code: "USD",
              value: orderData?.totalPrice,
            },
          },
        ],
        application_context: {
          shipping_preference: "NO_SHIPPING",
        },
      })
      .then((orderID) => {
        return orderID;
      });
  };

  const paymentData = {
    amount: Math.round(orderData?.totalPrice * 100),
  };

  const onApprove = async (data, actions) => {
    return actions.order.capture().then(function (details) {
      const { payer } = details;
      let paymentInfo = payer;
      if (paymentInfo !== undefined) {
        paypalPaymentHandler(paymentInfo);
      }
    });
  };

  const paypalPaymentHandler = async (paymentInfo) => {
    const config = {
      headers: {
        "Content-Type": "application/json",
      },
    };

    order.paymentInfo = {
      id: paymentInfo.payerId,
      status: "succeeded",
      type: "Paypal",
    };

    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/orders/create`, order, config);
      setOpen(false);
      navigate("/order/success");
      toast.success("Order successful! 🎉");
      localStorage.setItem("cartItems", JSON.stringify([]));
      localStorage.setItem("latestOrder", JSON.stringify([]));
      window.location.reload();
    } catch (error) {
      toast.error("Payment failed. Please try again.");
    }
  };

  const paymentHandler = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    if (!stripe || !elements) {
      toast.error("Stripe has not loaded properly.");
      setIsProcessing(false);
      return;
    }

    const cardElement = elements.getElement(CardNumberElement);
    if (!cardElement) {
      toast.error("Card information is incomplete.");
      setIsProcessing(false);
      return;
    }

    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      };

      const { data } = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/payments/process`,
        paymentData,
        config
      );

      const clientSecret = data.clientSecret;
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (result.error) {
        toast.error(result.error.message);
        setIsProcessing(false);
      } else {
        if (result.paymentIntent.status === "succeeded") {
          order.paymentInfo = {
            id: result.paymentIntent.id,
            status: result.paymentIntent.status,
            type: "Credit Card",
          };

          await axios.post(
            `${process.env.REACT_APP_BACKEND_URL}/orders/create`,
            order,
            config
          );

          setOpen(false);
          navigate("/order/success");
          toast.success("Order successful! 🎉");
          localStorage.setItem("cartItems", JSON.stringify([]));
          localStorage.setItem("latestOrder", JSON.stringify([]));
          window.location.reload();
        }
        setIsProcessing(false);
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error(error?.response?.data?.message || "Payment failed.");
      setIsProcessing(false);
    }
  };

  const cashOnDeliveryHandler = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const config = {
      headers: {
        "Content-Type": "application/json",
      },
    };

    order.paymentInfo = {
      type: "Cash On Delivery",
    };

    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/orders/create`, order, config);
      setOpen(false);
      navigate("/order/success");
      toast.success("Order successful! 🎉");
      localStorage.setItem("cartItems", JSON.stringify([]));
      localStorage.setItem("latestOrder", JSON.stringify([]));
      window.location.reload();
    } catch (error) {
      toast.error("Failed to place order. Please try again.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center py-8 md:py-12 bg-gradient-to-b from-gray-50 to-white min-h-screen">
      <div className="w-[95%] md:w-11/12 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center gap-3">
            <BsCreditCard className="text-orange-500" />
            Payment
          </h1>
          <p className="text-gray-500 mt-1">Choose your preferred payment method</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            <PaymentInfo
              user={user}
              open={open}
              setOpen={setOpen}
              onApprove={onApprove}
              createOrder={createOrder}
              paymentHandler={paymentHandler}
              cashOnDeliveryHandler={cashOnDeliveryHandler}
              isProcessing={isProcessing}
            />
          </div>
          <div className="w-full lg:w-[420px]">
            <div className="lg:sticky lg:top-24">
              <CartData orderData={orderData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PaymentInfo = ({
  user,
  open,
  setOpen,
  onApprove,
  createOrder,
  paymentHandler,
  cashOnDeliveryHandler,
  isProcessing,
}) => {
  const [select, setSelect] = useState(1);

  const paymentMethods = [
    { id: 1, name: "Credit / Debit Card", icon: <FiCreditCard />, description: "Pay securely with your card" },
    { id: 2, name: "PayPal", icon: <BsPaypal />, description: "Pay with your PayPal account" },
    { id: 3, name: "Cash on Delivery", icon: <BsCashCoin />, description: "Pay when you receive" },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-orange-100 rounded-xl">
          <AiOutlineWallet className="text-orange-500 text-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Payment Method</h2>
          <p className="text-sm text-gray-500">Select how you want to pay</p>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div className="space-y-3 mb-8">
        {paymentMethods.map((method) => (
          <div
            key={method.id}
            className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer ${select === method.id
              ? "border-orange-500 bg-orange-50/50 shadow-md"
              : "border-gray-200 bg-white hover:border-orange-300 hover:shadow-sm"
              }`}
            onClick={() => setSelect(method.id)}
          >
            <div className="flex-shrink-0">
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${select === method.id ? "border-orange-500 bg-orange-500" : "border-gray-300"
                }`}>
                {select === method.id && (
                  <AiOutlineCheck className="text-white text-sm" />
                )}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className={`text-lg ${select === method.id ? 'text-orange-600' : 'text-gray-700'}`}>
                  {method.icon}
                </span>
                <span className={`font-semibold ${select === method.id ? 'text-orange-600' : 'text-gray-800'}`}>
                  {method.name}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">{method.description}</p>
            </div>
            {select === method.id && (
              <span className="text-orange-500 text-sm font-semibold">Selected</span>
            )}
          </div>
        ))}
      </div>

      {/* Payment Form */}
      <div className="mt-6">
        {select === 1 && (
          <form onSubmit={paymentHandler} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Name On Card
                </label>
                <input
                  required
                  placeholder={user && user.name}
                  className="w-full h-12 px-4 text-sm border border-gray-200 rounded-xl shadow-sm placeholder:text-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all bg-gray-50"
                  defaultValue={user?.name || ''}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Expiry Date
                </label>
                <div className="w-full h-12 flex items-center border border-gray-200 rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-orange-500 focus-within:border-transparent transition-all bg-gray-50">
                  <CardExpiryElement
                    className="w-full h-full px-4 py-3 bg-transparent"
                    options={{
                      style: {
                        base: {
                          fontSize: "14px",
                          fontWeight: "500",
                          color: "#333",
                          "::placeholder": {
                            color: "#aaa",
                            fontWeight: "400",
                          },
                        },
                        invalid: {
                          color: "#ef4444",
                        },
                      },
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Card Number
                </label>
                <div className="w-full h-12 flex items-center border border-gray-200 rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-orange-500 focus-within:border-transparent transition-all bg-gray-50">
                  <CardNumberElement
                    className="w-full h-full px-4 py-3 bg-transparent"
                    options={{
                      style: {
                        base: {
                          fontSize: "14px",
                          fontWeight: "500",
                          color: "#333",
                          "::placeholder": {
                            color: "#aaa",
                            fontWeight: "400",
                          },
                        },
                        invalid: {
                          color: "#ef4444",
                        },
                      },
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  CVV
                </label>
                <div className="w-full h-12 flex items-center border border-gray-200 rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-orange-500 focus-within:border-transparent transition-all bg-gray-50">
                  <CardCvcElement
                    className="w-full h-full px-4 py-3 bg-transparent"
                    options={{
                      style: {
                        base: {
                          fontSize: "14px",
                          fontWeight: "500",
                          color: "#333",
                          "::placeholder": {
                            color: "#aaa",
                            fontWeight: "400",
                          },
                        },
                        invalid: {
                          color: "#ef4444",
                        },
                      },
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-400 bg-blue-50 p-3 rounded-xl">
              <FiLock className="text-blue-500" />
              <span>Your payment information is secure and encrypted</span>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className={`w-full py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold text-lg transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''
                }`}
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : (
                <>
                  Pay Now
                  <AiOutlineArrowRight size={20} />
                </>
              )}
            </button>
          </form>
        )}

        {select === 2 && (
          <div className="w-full flex flex-col gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 p-6 rounded-xl border border-blue-200">
              <div className="flex items-center gap-3 mb-4">
                <BsPaypal className="text-3xl text-blue-600" />
                <span className="text-lg font-bold text-blue-800">PayPal</span>
              </div>
              <p className="text-sm text-gray-600">
                You will be redirected to PayPal to complete your payment securely.
              </p>
            </div>
            <button
              className="w-full py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold text-lg transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              onClick={() => setOpen(true)}
            >
              <BsPaypal size={20} />
              Pay with PayPal
            </button>
          </div>
        )}

        {select === 3 && (
          <form onSubmit={cashOnDeliveryHandler} className="w-full">
            <div className="bg-gradient-to-br from-green-50 to-green-100/50 p-6 rounded-xl border border-green-200 mb-4">
              <div className="flex items-center gap-3 mb-2">
                <BsCashCoin className="text-3xl text-green-600" />
                <span className="text-lg font-bold text-green-800">Cash on Delivery</span>
              </div>
              <p className="text-sm text-gray-600">
                Pay when you receive your order. No additional charges.
              </p>
            </div>
            <button
              type="submit"
              disabled={isProcessing}
              className={`w-full py-3.5 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl font-semibold text-lg transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''
                }`}
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : (
                'Confirm Order'
              )}
            </button>
          </form>
        )}
      </div>

      {/* PayPal Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md relative animate-scale-in">
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-full"
              onClick={() => setOpen(false)}
            >
              <RxCross1 size={22} />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <BsPaypal className="text-3xl text-blue-600" />
              <h3 className="text-xl font-bold text-gray-800">PayPal Checkout</h3>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl mb-4">
              <p className="text-sm text-blue-700 flex items-center gap-2">
                <BsShieldCheck size={16} />
                Secure payment powered by PayPal
              </p>
            </div>
            <PayPalScriptProvider
              options={{
                "client-id": `${process.env.REACT_APP_PAYPAL_CLIENT_ID}`,
              }}
            >
              <PayPalButtons
                style={{ layout: "vertical" }}
                onApprove={onApprove}
                createOrder={createOrder}
              />
            </PayPalScriptProvider>
          </div>
        </div>
      )}
    </div>
  );
};

const CartData = ({ orderData }) => {
  const shipping = orderData?.shipping?.toFixed(2) || '0.00';
  const discount = orderData?.discountPrice || 0;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-orange-100 rounded-xl">
          <AiOutlineCreditCard className="text-orange-500 text-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Order Summary</h2>
          <p className="text-sm text-gray-500">Review your order total</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-semibold text-gray-800">
            Rs.{orderData?.subTotalPrice?.toFixed(2) || '0.00'}
          </span>
        </div>
        <div className="flex justify-between py-2 border-b border-gray-100">
          <span className="text-gray-600 flex items-center gap-1">
            <AiOutlineSafety className="text-orange-500" />
            Shipping
          </span>
          <span className="font-semibold text-gray-800">
            {shipping === '0.00' ? 'Free' : `Rs.${shipping}`}
          </span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between py-2 border-b border-green-100 bg-green-50/50 px-3 rounded-lg">
            <span className="text-green-600 font-medium flex items-center gap-1">
              <AiOutlineCheck className="text-green-500" />
              Discount
            </span>
            <span className="font-bold text-green-600">
              -Rs.{discount.toFixed(2)}
            </span>
          </div>
        )}
        <div className="flex justify-between pt-3">
          <span className="text-lg font-bold text-gray-800">Total</span>
          <span className="text-2xl font-bold text-orange-500">
            Rs.{orderData?.totalPrice || '0.00'}
          </span>
        </div>
      </div>

      {/* Security Badge */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <AiOutlineLock className="text-green-500" />
            Secure Payment
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <BsShieldCheck className="text-green-500" />
            100% Protected
          </span>
        </div>
      </div>
    </div>
  );
};

export default UserPayment;

// Add this CSS to your global styles or tailwind config
const styles = `
  @keyframes scale-in {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
  .animate-scale-in {
    animation: scale-in 0.2s ease-out;
  }
`;