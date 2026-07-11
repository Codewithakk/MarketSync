import { useEffect, useState, useRef } from "react";
import { FaqData } from "../../static/data";
import { Header, Footer, Breadcrumb } from "../../components";
import {
  AiOutlinePlus,
  AiOutlineMinus,
  AiOutlineSearch,
  AiOutlineQuestionCircle,
  AiOutlineMail,
  AiOutlineMessage,
  AiOutlinePhone
} from "react-icons/ai";
import { BsChatDots, BsStars } from "react-icons/bs";
import { FiHelpCircle } from "react-icons/fi";

const FaqPage = () => {
  const [activeTab, setActiveTab] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredFaqs, setFilteredFaqs] = useState(FaqData);
  const [expandedAll, setExpandedAll] = useState(false);
  const faqRefs = useRef({});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredFaqs(FaqData);
    } else {
      const filtered = FaqData.filter(
        (faq) =>
          faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredFaqs(filtered);
    }
  }, [searchTerm]);

  const toggleTab = (idx) => {
    setActiveTab(activeTab === idx ? null : idx);
    // Scroll to the FAQ when opened
    if (activeTab !== idx) {
      setTimeout(() => {
        const element = faqRefs.current[idx];
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  };

  const toggleAll = () => {
    setExpandedAll(!expandedAll);
    setActiveTab(expandedAll ? null : 0);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  // Group FAQs by category (if categories exist in data)
  const faqCategories = filteredFaqs.reduce((acc, faq, idx) => {
    const category = faq.category || "General";
    if (!acc[category]) acc[category] = [];
    acc[category].push({ ...faq, idx });
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header />
      <Breadcrumb mainTitle="Questions" page="FAQ" />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 py-12 md:py-16">
        <div className="w-11/12 max-w-6xl mx-auto text-center text-white">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FiHelpCircle className="w-8 h-8 md:w-10 md:h-10" />
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold">
              How Can We Help?
            </h1>
          </div>
          <p className="text-base md:text-lg text-white/90 max-w-2xl mx-auto mb-6">
            Find answers to frequently asked questions or get in touch with our support team
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <div className="flex items-center bg-white rounded-full shadow-lg overflow-hidden">
              <div className="pl-4 text-gray-400">
                <AiOutlineSearch className="w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder="Search for questions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 py-3 md:py-4 px-3 text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent"
              />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="pr-4 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>
            {searchTerm && (
              <div className="text-sm text-white/80 mt-2 text-left">
                Found {filteredFaqs.length} result{filteredFaqs.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-11/12 max-w-4xl mx-auto my-8 md:my-12">
        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <BsStars className="text-orange-500" />
            <span className="text-sm font-medium text-gray-600">
              {filteredFaqs.length} Questions
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={toggleAll}
              className="px-4 py-2 text-sm font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-full transition-colors"
            >
              {expandedAll ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
        </div>

        {/* FAQ Categories */}
        {Object.keys(faqCategories).length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <AiOutlineQuestionCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Results Found</h3>
            <p className="text-gray-500">
              Try adjusting your search terms or browse our categories
            </p>
            <button
              onClick={clearSearch}
              className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              Clear Search
            </button>
          </div>
        ) : (
          Object.entries(faqCategories).map(([category, faqs]) => (
            <div key={category} className="mb-8">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-orange-500 rounded-full"></span>
                {category}
                <span className="text-sm font-normal text-gray-400 ml-2">
                  ({faqs.length})
                </span>
              </h2>
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {faqs.map((faq, index) => {
                  const isActive = activeTab === faq.idx;
                  return (
                    <div
                      key={faq.idx}
                      ref={(el) => (faqRefs.current[faq.idx] = el)}
                      className={`border-b border-gray-100 last:border-0 transition-colors ${isActive ? 'bg-orange-50/50' : 'hover:bg-gray-50'
                        }`}
                    >
                      <button
                        className="flex items-center justify-between w-full px-4 md:px-6 py-4 md:py-5 text-left focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-inset rounded-lg transition-all"
                        onClick={() => toggleTab(faq.idx)}
                        aria-expanded={isActive}
                      >
                        <span className={`text-sm md:text-base font-semibold pr-4 transition-colors ${isActive ? 'text-orange-600' : 'text-gray-800'
                          }`}>
                          {faq.question}
                        </span>
                        <span
                          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isActive
                            ? 'bg-orange-500 text-white rotate-0'
                            : 'bg-gray-100 text-gray-500 rotate-0'
                            }`}
                        >
                          {isActive ? (
                            <AiOutlineMinus className="w-4 h-4" />
                          ) : (
                            <AiOutlinePlus className="w-4 h-4" />
                          )}
                        </span>
                      </button>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${isActive ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                          }`}
                      >
                        <div className="px-4 md:px-6 pb-4 md:pb-6 text-sm md:text-base text-gray-600 leading-relaxed">
                          {faq.answer}
                          {faq.additionalInfo && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-lg text-xs md:text-sm text-blue-700">
                              💡 {faq.additionalInfo}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}

        {/* Contact Support Section */}
        <div className="mt-12 bg-gradient-to-r from-gray-50 to-orange-50/50 rounded-2xl p-6 md:p-8 border border-gray-100">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500 rounded-full">
                <BsChatDots className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  Still have questions?
                </h3>
                <p className="text-sm text-gray-600">
                  Our support team is ready to help
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2">
                <AiOutlineMessage className="w-4 h-4" />
                Live Chat
              </button>
              <button className="px-5 py-2.5 border border-gray-300 hover:border-orange-500 text-gray-700 hover:text-orange-500 rounded-lg font-medium transition-colors flex items-center gap-2">
                <AiOutlineMail className="w-4 h-4" />
                Email Us
              </button>
            </div>
          </div>

          {/* Quick Contact Info */}
          <div className="mt-6 pt-6 border-t border-gray-200 grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <AiOutlinePhone className="text-orange-500" />
              <span>+91 9685741230</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <AiOutlineMail className="text-orange-500" />
              <span>support@marketsync.com</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 col-span-2 md:col-span-1">
              <AiOutlineMessage className="text-orange-500" />
              <span>24/7 Live Support</span>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default FaqPage;