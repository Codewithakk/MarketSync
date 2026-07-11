import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import EventCard from "../Misc/EventCard";
import {
  AiOutlineCalendar,
  AiOutlineFire,
  AiOutlineArrowRight,
  AiOutlineClockCircle,
  AiOutlineTag
} from "react-icons/ai";
import { BsStars } from "react-icons/bs";

const HotEvent = () => {
  const { allEvents } = useSelector((state) => state.events);

  // Find the featured event (highest sold count or only event)
  let featuredEvent = null;

  if (allEvents && allEvents.length === 1) {
    featuredEvent = allEvents[0];
  } else if (allEvents && allEvents.length > 1) {
    featuredEvent = [...allEvents].sort((a, b) => b.soldOut - a.soldOut)[0];
  }

  // Check if there are other events to display
  const otherEvents = allEvents && allEvents.length > 1
    ? allEvents.filter(event => event._id !== featuredEvent?._id)
    : [];

  return (
    <div className="py-8 md:py-12 bg-gradient-to-b from-white to-gray-50/50">
      <div className="w-11/12 mx-auto max-w-7xl">
        {/* Header Section */}
        <div className="mb-8 md:mb-12 w-full flex flex-col sm:flex-row items-center sm:items-end justify-between text-center sm:text-left gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-xl">
              <AiOutlineFire className="w-6 h-6 md:w-7 md:h-7 text-orange-500" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-800 leading-snug">
                Hot <span className="text-orange-500">Events</span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1 flex items-center gap-1">
                <BsStars className="text-orange-400" />
                Featured event of the moment
              </p>
            </div>
          </div>

          {featuredEvent && (
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-gray-100">
              <div className="flex items-center gap-1.5">
                <AiOutlineClockCircle className="w-4 h-4 text-orange-500" />
                <span className="text-xs sm:text-sm text-gray-600 font-medium">
                  Limited Time
                </span>
              </div>
              <div className="w-px h-4 bg-gray-200"></div>
              <div className="flex items-center gap-1.5">
                <AiOutlineTag className="w-4 h-4 text-orange-500" />
                <span className="text-xs sm:text-sm text-gray-600 font-medium">
                  Special Offer
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Main Event Display */}
        <div className="w-full grid">
          {featuredEvent ? (
            <div className="relative">
              {/* Featured Badge */}
              <div className="absolute -top-3 -left-3 z-10 md:-top-4 md:-left-4">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-lg shadow-lg flex items-center gap-1.5 animate-pulse">
                  <AiOutlineFire className="w-4 h-4" />
                  <span className="text-xs md:text-sm font-bold">Featured</span>
                </div>
              </div>

              {/* Event Card */}
              <EventCard data={featuredEvent} />

              {/* Quick Stats Row */}
              <div className="mt-4 md:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
                <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center">
                  <p className="text-lg md:text-2xl font-bold text-orange-500">
                    {featuredEvent.soldOut || 0}
                  </p>
                  <p className="text-[10px] md:text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Sold Out
                  </p>
                </div>
                <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center">
                  <p className="text-lg md:text-2xl font-bold text-green-500">
                    Rs.{featuredEvent.discountPrice}
                  </p>
                  <p className="text-[10px] md:text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Discount Price
                  </p>
                </div>
                <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center">
                  <p className="text-lg md:text-2xl font-bold text-gray-700">
                    {featuredEvent.stock || 0}
                  </p>
                  <p className="text-[10px] md:text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Available
                  </p>
                </div>
                <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 text-center">
                  <p className="text-lg md:text-2xl font-bold text-purple-500">
                    ★ {featuredEvent.ratings || 0}
                  </p>
                  <p className="text-[10px] md:text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Rating
                  </p>
                </div>
              </div>

              {/* Other Events Section */}
              {otherEvents.length > 0 && (
                <div className="mt-8 md:mt-12">
                  <div className="flex items-center justify-between mb-4 md:mb-6">
                    <h3 className="text-lg md:text-xl font-bold text-gray-800 flex items-center gap-2">
                      <span className="text-orange-500">✦</span>
                      More Events
                      <span className="text-xs font-normal text-gray-400 ml-2">
                        ({otherEvents.length})
                      </span>
                    </h3>
                    <Link
                      to="/events"
                      className="text-xs md:text-sm text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1 transition-colors group"
                    >
                      View All
                      <AiOutlineArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {otherEvents.slice(0, 3).map((event) => (
                      <EventCard key={event._id} data={event} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Empty State
            <div className="col-span-full flex flex-col items-center justify-center py-16 md:py-24 text-center bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-4 md:p-6 bg-orange-50 rounded-full mb-4 md:mb-6">
                <AiOutlineCalendar className="w-12 h-12 md:w-16 md:h-16 text-orange-400" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
                No Events Available
              </h3>
              <p className="text-sm md:text-base text-gray-500 max-w-md mx-auto">
                Stay tuned for upcoming events and exclusive offers from our sellers.
              </p>
              <div className="mt-6 md:mt-8 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/"
                  className="px-6 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors text-sm"
                >
                  Browse Products
                </Link>
                <button
                  className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm"
                  onClick={() => window.location.reload()}
                >
                  Refresh
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HotEvent;