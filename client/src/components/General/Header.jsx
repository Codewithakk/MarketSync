import { useEffect, useRef, useState } from "react";
import {
  logo,
  productPlaceholderImg,
  profilePlaceholderImg,
} from "../../assets";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { categoriesData } from "../../static/data";
import { RiShoppingCartLine } from "react-icons/ri";
import { FiMenu, FiX, FiUser } from "react-icons/fi";
import { AiOutlineHeart, AiOutlineSearch, AiOutlineShop } from "react-icons/ai";
import { BsLightningCharge, BsTruck } from "react-icons/bs";
import Navbar from "./Navbar";
import Cart from "../General/Cart";
import DropDown from "./DropDown";
import Wishlist from "../General/Wishlist";

const Header = () => {
  const searchRef = useRef(null);
  const categoriesRef = useRef(null);
  const navigate = useNavigate();
  const [active, setActive] = useState(false);
  const [dropDown, setDropDown] = useState(false);
  const [openCart, setOpenCart] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchData, setSearchData] = useState(null);
  const [openWishlist, setOpenWishlist] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [showTracking, setShowTracking] = useState(false);
  const { cart } = useSelector((state) => state.cart);
  const { isSeller } = useSelector((state) => state.seller);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { allProducts } = useSelector((state) => state.products);
  const { isAuthenticated, user } = useSelector((state) => state.user);

  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (term.length > 0) {
      const filteredProducts =
        allProducts &&
        allProducts.filter((product) =>
          product.name.toLowerCase().includes(term.toLowerCase())
        );
      setSearchData(filteredProducts);
    } else {
      setSearchData(null);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${searchTerm}`);
      setSearchData(null);
      setSearchTerm("");
    }
  };

  const handleTrackingSubmit = (e) => {
    e.preventDefault();
    if (trackingNumber.trim()) {
      // Open external tracking site with tracking number
      window.open(
        `https://trackfleet00.netlify.app/?tracking=${trackingNumber.trim()}`,
        '_blank'
      );
      setTrackingNumber("");
      setShowTracking(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setActive(window.scrollY > 70);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        categoriesRef.current &&
        !categoriesRef.current.contains(event.target)
      ) {
        setDropDown(false);
      }
    }

    if (dropDown) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropDown]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchData(null);
        setIsSearchFocused(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Cart and wishlist counts
  const cartCount = cart?.length || 0;
  const wishlistCount = wishlist?.length || 0;

  return (
    <>
      {/* Main Header */}
      <div className={`w-full bg-white border-b border-gray-200 transition-shadow duration-300 ${active ? 'shadow-md' : ''
        }`}>
        <div className="w-[95%] sm:w-11/12 mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between py-3 md:py-4 gap-3">
            {/* Logo */}
            <Link to="/" className="flex-shrink-0">
              <img
                src={logo}
                alt="Multivendor"
                className="h-8 sm:h-10 md:h-12 w-auto object-contain"
              />
            </Link>

            {/* Desktop Search & Actions */}
            <div className="hidden lg:flex items-center flex-1 max-w-2xl mx-4">
              <form onSubmit={handleSearchSubmit} className="w-full relative" ref={searchRef}>
                <div className={`flex items-center bg-gray-50 rounded-full border transition-all duration-300 ${isSearchFocused ? 'border-orange-500 shadow-md bg-white' : 'border-gray-200'
                  }`}>
                  <input
                    type="text"
                    placeholder="Search for products, brands, categories..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onFocus={() => setIsSearchFocused(true)}
                    className="w-full bg-transparent rounded-full py-2.5 pl-5 pr-12 text-sm focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1/2 -translate-y-1/2 bg-orange-500 hover:bg-orange-600 text-white p-2 rounded-full transition-colors"
                    aria-label="Search"
                  >
                    <AiOutlineSearch size={18} />
                  </button>
                </div>

                {/* Search Results */}
                {searchData && searchData.length > 0 && (
                  <div className="absolute left-0 right-0 mt-2 bg-white shadow-xl rounded-xl border border-gray-100 z-50 max-h-96 overflow-y-auto">
                    <div className="p-2">
                      {searchData.slice(0, 8).map((i) => (
                        <Link
                          to={`/product/${i._id}`}
                          key={i._id}
                          className="flex items-center gap-3 px-3 py-2 hover:bg-orange-50 rounded-lg transition-colors"
                          onClick={() => {
                            setSearchData(null);
                            setSearchTerm("");
                            setIsSearchFocused(false);
                          }}
                        >
                          <img
                            src={i.images?.[0]?.url || productPlaceholderImg}
                            alt={i.name}
                            className="w-10 h-10 rounded-lg object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = productPlaceholderImg;
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{i.name}</p>
                            <p className="text-xs text-orange-500 font-semibold">${i.discountPrice}</p>
                          </div>
                        </Link>
                      ))}
                      {searchData.length > 8 && (
                        <div className="text-center py-2 text-sm text-orange-500 font-medium">
                          +{searchData.length - 8} more results
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-1">
              {/* Shipment Tracking - Always Visible */}
              <div className="relative">
                <button
                  onClick={() => setShowTracking(!showTracking)}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-50 hover:bg-orange-100 text-orange-600 hover:text-orange-700 rounded-full transition-colors border border-orange-200"
                  aria-label="Track Shipment"
                >
                  <BsTruck size={18} />
                  <span className="text-sm font-medium">Track Order</span>
                </button>

                {/* Tracking Input Popup */}
                {showTracking && (
                  <div className="absolute right-0 top-full mt-2 bg-white shadow-xl rounded-xl border border-gray-200 p-4 w-80 z-50">
                    <form onSubmit={handleTrackingSubmit} className="flex flex-col gap-3">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-800 mb-1">
                          Track Your Shipment
                        </h4>
                        <p className="text-xs text-gray-500">
                          Enter your tracking number to get real-time updates
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Enter tracking number"
                          value={trackingNumber}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                          className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                        >
                          Track
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <a
                          href="https://trackfleet00.netlify.app/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-orange-500 hover:text-orange-600 hover:underline"
                          onClick={() => setShowTracking(false)}
                        >
                          Track multiple shipments →
                        </a>
                        <button
                          type="button"
                          onClick={() => setShowTracking(false)}
                          className="text-xs text-gray-400 hover:text-gray-600"
                        >
                          Close
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* Wishlist */}
              <button
                onClick={() => setOpenWishlist(true)}
                className="relative p-2 hover:bg-orange-50 rounded-full transition-colors group"
                aria-label="Wishlist"
              >
                <AiOutlineHeart size={22} className="text-gray-600 group-hover:text-orange-500 transition-colors" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-orange-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 border-2 border-white">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {/* Cart */}
              <button
                onClick={() => setOpenCart(true)}
                className="relative p-2 hover:bg-orange-50 rounded-full transition-colors group"
                aria-label="Cart"
              >
                <RiShoppingCartLine size={22} className="text-gray-600 group-hover:text-orange-500 transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-orange-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* User Profile / Login */}
              <div className="ml-1">
                {isAuthenticated ? (
                  <Link to="/user/profile" className="block">
                    <img
                      src={user?.avatar?.url || profilePlaceholderImg}
                      className="w-9 h-9 rounded-full object-cover border-2 border-gray-200 hover:border-orange-500 transition-colors"
                      alt="profile"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = profilePlaceholderImg;
                      }}
                    />
                  </Link>
                ) : (
                  <Link
                    to="/user/login"
                    className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-orange-500 transition-colors rounded-full hover:bg-orange-50"
                  >
                    <FiUser size={20} />
                    <span className="text-sm font-medium">Login</span>
                  </Link>
                )}
              </div>

              {/* Seller Button */}
              <Link
                to={isSeller ? "/seller/dashboard" : "/seller/register"}
                className="ml-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 shadow-sm hover:shadow-md"
              >
                {isSeller ? (
                  <>
                    <AiOutlineShop size={16} />
                    Dashboard
                  </>
                ) : (
                  <>
                    <BsLightningCharge size={16} />
                    Sell
                  </>
                )}
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="lg:hidden flex items-center text-gray-700 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <FiMenu size={26} />
            </button>
          </div>
        </div>
      </div>

      {/* Categories & Navbar - Desktop */}
      <div
        className={`hidden lg:flex items-center w-full bg-gray-800 ${active ? 'shadow-md' : ''
          } transition-shadow duration-300`}
      >
        <div className="w-[95%] sm:w-11/12 mx-auto max-w-7xl flex justify-between items-center h-[50px]">
          <div
            ref={categoriesRef}
            className="relative h-full"
            style={{ zIndex: 20 }}
          >
            <button
              className="h-full px-6 flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium transition-colors rounded-t-lg"
              onClick={() => setDropDown((prev) => !prev)}
              type="button"
            >
              <span>All Categories</span>
              {dropDown ? (
                <IoIosArrowUp size={16} />
              ) : (
                <IoIosArrowDown size={16} />
              )}
            </button>
            {dropDown && (
              <div className="absolute left-0 top-full min-w-[260px] bg-white shadow-xl rounded-b-lg border-t-2 border-orange-500">
                <DropDown
                  categoriesData={categoriesData}
                  setDropDown={setDropDown}
                />
              </div>
            )}
          </div>

          <Navbar />
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${mobileMenuOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
          } lg:hidden`}
        onClick={() => setMobileMenuOpen(false)}
      >
        <div
          className={`fixed top-0 left-0 h-full w-[85%] max-w-sm bg-white shadow-2xl transform transition-transform duration-300 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mobile Header */}
          <div className="flex items-center justify-between px-4 py-4 border-b">
            <img src={logo} alt="Logo" className="h-8" />
            <button
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="p-4 space-y-4 h-[calc(100vh-64px)] overflow-y-auto">
            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="relative" ref={searchRef}>
              <div className="flex items-center bg-gray-50 rounded-full border border-gray-200">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="w-full bg-transparent rounded-full py-2 pl-4 pr-12 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 bg-orange-500 text-white p-1.5 rounded-full"
                >
                  <AiOutlineSearch size={16} />
                </button>
              </div>

              {searchData && searchData.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-white shadow-xl rounded-xl border border-gray-100 z-50 max-h-60 overflow-y-auto">
                  {searchData.slice(0, 5).map((i) => (
                    <Link
                      to={`/product/${i._id}`}
                      key={i._id}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-orange-50"
                      onClick={() => {
                        setSearchData(null);
                        setSearchTerm("");
                        setMobileMenuOpen(false);
                      }}
                    >
                      <img
                        src={i.images?.[0]?.url || productPlaceholderImg}
                        alt={i.name}
                        className="w-8 h-8 rounded object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = productPlaceholderImg;
                        }}
                      />
                      <span className="text-sm truncate">{i.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </form>

            {/* Mobile Actions - Added Tracking Here */}
            <div className="grid grid-cols-2 gap-2 py-2 border-t border-gray-100">
              {/* Mobile Tracking Button - Full Width */}
              <div className="col-span-2">
                <a
                  href="https://trackfleet00.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full p-3 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-xl transition-colors border border-orange-200"
                >
                  <BsTruck size={20} />
                  <span className="text-sm font-medium">Track Your Order</span>
                </a>
              </div>

              <button
                onClick={() => {
                  setOpenWishlist(true);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 p-3 hover:bg-orange-50 rounded-xl transition-colors border border-gray-100"
              >
                <AiOutlineHeart size={20} className="text-gray-600" />
                <span className="text-sm font-medium">Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => {
                  setOpenCart(true);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 p-3 hover:bg-orange-50 rounded-xl transition-colors border border-gray-100"
              >
                <RiShoppingCartLine size={20} className="text-gray-600" />
                <span className="text-sm font-medium">Cart</span>
                {cartCount > 0 && (
                  <span className="bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>

            {/* User Section */}
            <div className="py-2 border-t border-gray-100">
              {isAuthenticated ? (
                <Link
                  to="/user/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <img
                    src={user?.avatar?.url || profilePlaceholderImg}
                    className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                    alt="profile"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = profilePlaceholderImg;
                    }}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{user?.name || 'User'}</p>
                    <p className="text-xs text-gray-500">View Profile</p>
                  </div>
                </Link>
              ) : (
                <Link
                  to="/user/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <FiUser size={20} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Login</p>
                    <p className="text-xs text-gray-500">Access your account</p>
                  </div>
                </Link>
              )}
            </div>

            {/* Seller Link */}
            <Link
              to={isSeller ? "/seller/dashboard" : "/seller/register"}
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full p-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium text-center transition-colors"
            >
              {isSeller ? "Go to Dashboard" : "Become a Seller"}
            </Link>

            {/* Mobile Navbar */}
            <div className="pt-2 border-t border-gray-100">
              <div className="bg-gray-50 rounded-xl p-2">
                <Navbar />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cart & Wishlist Overlays */}
      {openCart && <Cart setOpenCart={setOpenCart} />}
      {openWishlist && <Wishlist setOpenWishlist={setOpenWishlist} />}
    </>
  );
};

export default Header;