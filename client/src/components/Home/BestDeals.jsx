import { useEffect, useState, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import ProductCard from "../Products/ProductCard";

const BestDeals = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { allProducts } = useSelector((state) => state.products);

  // Memoize sorted products for better performance
  const sortedProducts = useMemo(() => {
    if (!allProducts || allProducts.length === 0) return [];
    return [...allProducts].sort((a, b) => (b.soldOut || 0) - (a.soldOut || 0));
  }, [allProducts]);

  // Get top 5 products
  const topDeals = useMemo(() => {
    return sortedProducts.slice(0, 5);
  }, [sortedProducts]);

  // Update data when products change
  useEffect(() => {
    setIsLoading(true);
    // Small delay to show loading state if needed
    const timer = setTimeout(() => {
      setData(topDeals);
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [topDeals]);

  // Calculate discount percentage for each product
  const getDiscountPercentage = useCallback((originalPrice, discountPrice) => {
    if (!originalPrice || !discountPrice || originalPrice <= discountPrice) return 0;
    return Math.round(((originalPrice - discountPrice) / originalPrice) * 100);
  }, []);

  // Loading Skeleton
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 mb-12">
      {[...Array(5)].map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
            <div className="w-full h-56 bg-gray-200"></div>
            <div className="p-4 space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              <div className="flex justify-between items-center">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  // Empty State Component
  const EmptyState = () => (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center text-gray-500">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-16 h-16 mb-4 text-orange-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8c-1.1 0-2 .9-2 2m0 0c0 1.1.9 2 2 2m0 0c1.1 0 2-.9 2-2m-2 2v4m8-4a8 8 0 11-16 0 8 8 0 0116 0z"
        />
      </svg>
      <p className="text-lg font-medium">No deals available</p>
      <p className="text-sm mt-1 text-gray-400">
        Check back soon for discounts and offers.
      </p>
    </div>
  );

  // Sort products by different criteria
  const sortProducts = useCallback((criteria) => {
    if (!allProducts) return;

    let sorted = [...allProducts];
    switch (criteria) {
      case 'price-low':
        sorted.sort((a, b) => (a.discountPrice || 0) - (b.discountPrice || 0));
        break;
      case 'price-high':
        sorted.sort((a, b) => (b.discountPrice || 0) - (a.discountPrice || 0));
        break;
      case 'rating':
        sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'popular':
        sorted.sort((a, b) => (b.soldOut || 0) - (a.soldOut || 0));
        break;
      default:
        sorted.sort((a, b) => (b.soldOut || 0) - (a.soldOut || 0));
    }

    setData(sorted.slice(0, 5));
  }, [allProducts]);

  // Refresh deals
  const refreshDeals = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      setData(topDeals);
      setIsLoading(false);
    }, 300);
  }, [topDeals]);

  // Track view for analytics (optional)
  useEffect(() => {
    if (data.length > 0) {
      // Send analytics event
      console.log(`Best Deals loaded: ${data.length} products`);
    }
  }, [data]);

  return (
    <section className="w-full py-12 bg-gray-50">
      <div className="w-11/12 mx-auto">
        {/* Header Section */}
        <div className="mb-10 w-full flex flex-col sm:flex-row items-center sm:items-end justify-between text-center sm:text-left gap-2 sm:gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-800 leading-snug">
              <span className="text-gray-800">Best Deals</span>
              {data.length > 0 && (
                <span className="ml-2 text-sm font-medium text-orange-500 bg-orange-50 px-2 py-1 rounded-full">
                  {data.length} Products
                </span>
              )}
            </h2>
            <p className="text-gray-500 text-sm sm:text-base mt-1">
              Top selling products just for you
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* Sort dropdown */}
            <select
              className="text-xs sm:text-sm bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              onChange={(e) => sortProducts(e.target.value)}
              defaultValue="popular"
            >
              <option value="popular">Most Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            {/* Refresh button */}
            <button
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              onClick={refreshDeals}
              aria-label="Refresh deals"
              disabled={isLoading}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`w-5 h-5 text-gray-600 ${isLoading ? 'animate-spin' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 mb-12">
            {data && data.length > 0 ? (
              data.map((product, index) => {
                // Calculate discount percentage for each product
                const discount = getDiscountPercentage(
                  product.originalPrice,
                  product.discountPrice
                );

                // Add discount info to product data
                const productWithDiscount = {
                  ...product,
                  discountPercentage: discount,
                };

                return (
                  <div key={product._id || index} className="relative">
                    {/* Discount badge */}
                    {discount > 0 && (
                      <div className="absolute top-2 left-2 z-10 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                        {discount}% OFF
                      </div>
                    )}

                    {/* Best seller badge */}
                    {index === 0 && product.soldOut > 0 && (
                      <div className="absolute top-2 right-2 z-10 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md animate-pulse">
                        🏆 Best Seller
                      </div>
                    )}

                    <ProductCard data={productWithDiscount} />
                  </div>
                );
              })
            ) : (
              <EmptyState />
            )}
          </div>
        )}

        {/* View All Link */}
        {data.length > 0 && (
          <div className="text-center">
            <button
              className="inline-flex items-center gap-2 px-6 py-3 border-2 border-orange-500 text-orange-500 font-semibold rounded-lg hover:bg-orange-500 hover:text-white transition-all duration-200"
              onClick={() => window.location.href = '/products'}
            >
              View All Products
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default BestDeals;