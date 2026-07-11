import { useRef } from "react";
import { brandingData, sponsoredBrands } from "../../static/data";

const Brands = () => {
  const scrollRef = useRef(null);

  return (
    <section className="w-full py-12 sm:py-16 lg:py-20 bg-white">
      <div className="w-[92%] max-w-7xl mx-auto space-y-12 sm:space-y-16">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 pb-6">
          <div className="space-y-1 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900">
              Sponsored Brands
            </h2>
            <p className="text-gray-500 text-sm sm:text-base font-medium">
              Trusted brands, handpicked for you
            </p>
          </div>
        </div>

        {/* Brands Display Container */}
        <div>
          {/* Mobile Horizontal Carousel */}
          <div
            ref={scrollRef}
            className="sm:hidden flex overflow-x-auto gap-4 py-3 px-1 scrollbar-hide snap-x snap-mandatory"
            style={{ scrollBehavior: "smooth" }}
            aria-label="Sponsored Brands Carousel"
          >
            {sponsoredBrands.map((brand, idx) => (
              <div
                key={idx}
                className="flex-shrink-0 w-24 h-24 bg-white border border-gray-150 rounded-2xl shadow-sm flex items-center justify-center p-3 snap-center active:scale-95 transition-transform duration-200"
              >
                <img
                  src={brand.src}
                  alt={brand.alt}
                  className="max-w-full max-h-full object-contain filter grayscale hover:grayscale-0 transition-all duration-300"
                />
              </div>
            ))}
          </div>

          {/* Desktop/Tablet Responsive Grid */}
          <div className="hidden sm:grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {sponsoredBrands.map((brand, idx) => (
              <div
                key={idx}
                className="group relative bg-gray-50/50 border border-gray-100 rounded-2xl p-6 aspect-square flex flex-col items-center justify-center text-center transition-all duration-300 hover:bg-white hover:border-transparent hover:shadow-xl hover:-translate-y-1"
              >
                <div className="h-14 w-full flex items-center justify-center mb-3">
                  <img
                    src={brand.src}
                    alt={brand.alt}
                    className="max-h-full max-w-[85%] object-contain filter contrast-125 opacity-75 group-hover:opacity-100 transition-all duration-300"
                  />
                </div>
                <span className="text-xs font-bold tracking-wide text-gray-400 group-hover:text-gray-700 transition-colors duration-300 uppercase">
                  {brand.alt}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Branding/Value Perks Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
          {brandingData?.map((item, idx) => (
            <div
              key={idx}
              className="
        group relative overflow-hidden
        flex flex-col sm:flex-row items-center sm:items-start
        text-center sm:text-left
        bg-white/5 backdrop-blur-xl
        border border-white/10
        rounded-3xl p-6
        transition-all duration-500 ease-out
        hover:-translate-y-3
        hover:scale-[1.03]
        hover:bg-white/10
        hover:border-white/20
        hover:shadow-[0_20px_50px_rgba(255,255,255,0.08)]
      "
            >
              {/* Animated Glow */}
              <div className="
        absolute inset-0 opacity-0
        bg-gradient-to-br
        from-white/10 via-transparent to-white/5
        transition-opacity duration-500
        group-hover:opacity-100
      " />

              {/* Animated Top Border */}
              <div className="
        absolute top-0 left-0 h-[2px] w-0
        bg-gradient-to-r from-white via-gray-300 to-white
        transition-all duration-500
        group-hover:w-full
      " />

              {/* Icon */}
              <div
                className="
          relative z-10
          flex-shrink-0
          w-14 h-14 sm:w-16 sm:h-16
          rounded-2xl
          bg-white/10
          border border-white/20
          flex items-center justify-center
          text-2xl text-white
          mb-4 sm:mb-0 sm:mr-5
          transition-all duration-500
          group-hover:bg-white
          group-hover:text-black
          group-hover:rotate-12
          group-hover:scale-110
          group-hover:shadow-lg
        "
              >
                {item.icon}
              </div>

              {/* Content */}
              <div className="relative z-10 space-y-2">
                <h3 className="
          font-bold text-lg text-black
          transition-all duration-300
          group-hover:translate-x-1
        ">
                  {item.title}
                </h3>

                <p className="
          text-sm text-gray-400 leading-relaxed
          transition-colors duration-300
          group-hover:text-gray-300
        ">
                  {item.description || item.Description}
                </p>
              </div>

              {/* Corner Glow */}
              <div className="
        absolute -bottom-10 -right-10
        w-24 h-24 rounded-full
        bg-white/10 blur-3xl
        opacity-0
        transition-opacity duration-500
        group-hover:opacity-100
      " />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Brands;