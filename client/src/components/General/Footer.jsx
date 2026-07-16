import { Link } from "react-router-dom";
import { footerAccountLinks, footerInformationLinks } from "../../static/data";
import {
  AiFillFacebook,
  AiFillYoutube,
  AiOutlineTwitter,
  AiFillLinkedin,
  AiFillPinterest,
} from "react-icons/ai";
import { BsTruck } from "react-icons/bs";

const Footer = () => {
  return (
    <footer className="bg-[#292c31] text-white pt-12">
      <div className="w-[95%] sm:w-11/12 mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-12">
        <div>
          <h2 className="text-lg font-semibold mb-4 tracking-wide">ABOUT US</h2>
          <p className="text-gray-300 mb-6">
            Welcome to MarketSync, your trusted online marketplace for a wide variety
            of quality products. We are committed to providing excellent
            customer service, secure shopping, and fast delivery.
          </p>
          <div className="flex space-x-4">
            <a href="#facebook" aria-label="Facebook">
              <AiFillFacebook
                size={24}
                className="hover:text-orange-500 transition"
              />
            </a>
            <a href="#twitter" aria-label="Twitter">
              <AiOutlineTwitter
                size={24}
                className="hover:text-orange-500 transition"
              />
            </a>
            <a href="#link" aria-label="LinkedIn">
              <AiFillLinkedin
                size={24}
                className="hover:text-orange-500 transition"
              />
            </a>
            <a href="#yt" aria-label="YouTube">
              <AiFillYoutube
                size={24}
                className="hover:text-orange-500 transition"
              />
            </a>
            <a href="#pin" aria-label="Pinterest">
              <AiFillPinterest
                size={24}
                className="hover:text-orange-500 transition"
              />
            </a>
          </div>
        </div>
        <div>
          <h2 className="text-lg font-semibold mb-4 tracking-wide">
            QUICK LINKS
          </h2>
          <ul className="space-y-2">
            {footerInformationLinks.map((link, idx) => (
              <li key={idx}>
                <Link
                  to={link.link}
                  className="text-gray-300 hover:text-orange-500 transition text-base"
                >
                  {link.name}
                </Link>
              </li>
            ))}
            {/* Added Shipment Tracking Link */}
            <li>
              <a
                href="https://trackfleet00.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-300 hover:text-orange-500 transition text-base flex items-center gap-2"
              >
                <BsTruck size={16} />
                Track Your Shipment
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-semibold mb-4 tracking-wide">ACCOUNT</h2>
          <ul className="space-y-2">
            {footerAccountLinks.map((link, idx) => (
              <li key={idx}>
                <Link
                  to={link.link}
                  className="text-gray-300 hover:text-orange-500 transition text-base"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-semibold mb-4 tracking-wide">
            NEWSLETTER
          </h2>
          <form className="mb-4">
            <input
              type="email"
              placeholder="Enter E-Mail Address"
              className="w-full px-4 py-3 rounded bg-transparent border border-gray-500 text-gray-200 placeholder-gray-400 focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              className="mt-4 w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-gray-700 transition text-white font-semibold py-3 rounded"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              Subscribe
            </button>
          </form>

          {/* Added Quick Tracking Section */}
          <div className="mt-6 pt-6 border-t border-gray-700">
            <h3 className="text-sm font-semibold mb-3 tracking-wide text-gray-300">
              TRACK YOUR ORDER
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trackingInput = e.target.elements.trackingNumber;
                if (trackingInput.value.trim()) {
                  window.open(
                    `https://trackfleet00.netlify.app/?tracking=${trackingInput.value.trim()}`,
                    '_blank'
                  );
                  trackingInput.value = '';
                }
              }}
              className="flex flex-col gap-2"
            >
              <input
                type="text"
                name="trackingNumber"
                placeholder="Enter tracking number"
                className="w-full px-3 py-2 rounded bg-transparent border border-gray-500 text-gray-200 placeholder-gray-400 focus:outline-none focus:border-orange-500 text-sm"
              />
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 transition text-white font-medium py-2 rounded text-sm"
              >
                <BsTruck size={16} />
                Track Now
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-700 py-6 bg-[#23262a]">
        <div className="w-[95%] sm:w-11/12 mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-gray-400 text-sm">
            © {new Date().getFullYear()} MarketSync. Made with
            <span className="text-orange-500"> ♥ </span>by{" "}
            <a
              href="https://porfolio-akshay.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline hover:text-orange-500 transition"
            >
              Akshay Singh
            </a>
            .
          </span>
          <div className="flex items-center gap-2">
            <img
              src="https://hamart-shop.vercel.app/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Ffooter-payment.a37c49ac.png&w=640&q=75"
              alt="Payments"
              className="h-7"
            />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;