import { useSelector } from "react-redux";
import ProductCard from "../Products/ProductCard";

const FeaturedProducts = () => {
  const { allProducts } = useSelector((state) => state.products);

  // Safeguard the featured section so it doesn't overflow the page 
  // if the global store contains dozens of items.
  const featuredItems = allProducts?.slice(0, 10) || [];

  return (
    <section className="w-full py-12 sm:py-16 lg:py-20 bg-white">
      <div className="w-[92%] max-w-7xl mx-auto space-y-10 sm:space-y-12">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 pb-6">
          <div className="space-y-1 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900">
              Featured Products
            </h2>
            <p className="text-gray-500 text-sm sm:text-base font-medium">
              Handpicked for you
            </p>
          </div>
        </div>

        {/* Products Grid / Empty State */}
        <div>
          {featuredItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {featuredItems.map((product, index) => (
                <ProductCard
                  data={product}
                  key={product.id || product._id || index}
                />
              ))}
            </div>
          ) : (
            /* Premium Empty State Container */
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-gray-50/50 border border-dashed border-gray-200 rounded-2xl max-w-2xl mx-auto">
              <div className="w-16 h-16 mb-5 bg-orange-50 rounded-full flex items-center justify-center text-orange-500 shadow-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-8 h-8"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M20 13V5H4v8M4 13v6h16v-6"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 tracking-tight">
                No featured products available
              </h3>
              <p className="text-sm mt-1 text-gray-500 max-w-sm leading-relaxed">
                Our top picks will appear here once added. Check back soon for our fresh curation.
              </p>
            </div>
          )}
        </div>

      </div>
    </section>
  );
};

export default FeaturedProducts;