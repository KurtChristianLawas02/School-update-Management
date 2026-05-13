import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Menu,
  X,
  ChevronDown,
  Calendar as CalendarIcon,
} from "lucide-react";
import cecLogo from "../../assets/cec.jpg";
import Calendar from "../organization/EnhancedCalendar";
import { useEventStore } from "../../store/eventStore";
import { useOrganizationStore } from "../../store/organizationStore";

const Navbar = ({ onSearch, selectedOrg, setSelectedOrg }) => {
  const { events, fetchEvents } = useEventStore();
  const { organizations, fetchOrganizations } = useOrganizationStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [isOrgOpen, setIsOrgOpen] = useState(false);
  

  // Match API: public calendar uses approved + public (not "published")
  const publicEvents = events.filter((event) => {
    const isValid =
      event.isPublic !== false && event.status === "approved";

    const orgLabel =
      event.organizationName || event.organization || event.orgName || "";
    const matchesOrg =
      selectedOrg === "All" ||
      orgLabel === selectedOrg ||
      event.organization === selectedOrg;

    return isValid && matchesOrg;
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    fetchOrganizations({ status: "approved" });
  }, [fetchOrganizations]);

  useEffect(() => {
    if (showCalendarModal) {
      document.body.style.overflow = "hidden";
      fetchEvents({ page: 1, limit: 200 });
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showCalendarModal, fetchEvents]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    onSearch && onSearch(value);
  };
  
  const approvedOrganizations = organizations.filter(org => org.status === "approved");
  const orgNames = ["All", ...Array.from(new Set(approvedOrganizations.map(org => org.name || org.organizationName))).filter(Boolean)];

  return (
    <>
    <nav
      className={`fixed top-0 left-0 right-0 z-[60] transition-all duration-300 ${
        isScrolled
          ? "bg-white shadow-lg py-2"
          : "bg-white/95 backdrop-blur-sm py-3 sm:py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          {/* Logo & Branding */}
          <Link
            to="/"
            className="flex items-center space-x-2 sm:space-x-3 min-w-0 shrink pr-2"
          >
            <img
              src={cecLogo}
              alt="School Logo"
              className={`transition-all duration-300 shrink-0 object-contain ${
                isScrolled ? "h-9 sm:h-10" : "h-10 sm:h-12"
              }`}
            />
            <div className="hidden sm:block min-w-0">
              <div className="font-bold text-base sm:text-xl text-gray-900 truncate">
                Cebu Eastern College
              </div>
              <div className="text-[10px] sm:text-xs text-gray-600 truncate">
                Inspiring Excellence
              </div>
            </div>
          </Link>
          {/* Organization Filter — desktop only; mobile uses menu select */}
          <div className="relative z-[70] w-48 lg:w-52 max-w-[42vw] hidden lg:block shrink-0">
          <button
    onClick={() => setIsOrgOpen((prev) => !prev)}
    className="w-full flex items-center justify-between px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
  >
    <span className="truncate">
      {selectedOrg === "All" ? "All Organizations" : selectedOrg}
    </span>
    <ChevronDown
      size={16}
      className={`transition-transform ${
        isOrgOpen ? "rotate-180" : ""
      }`}
    />
  </button>

  {isOrgOpen && (
    <div className="absolute left-0 right-0 top-full z-[80] mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95">
      {orgNames.map((org) => (
        <div
          key={org}
          onClick={() => {
            setSelectedOrg(org);
            setIsOrgOpen(false);
          }}
          className={`px-4 py-2 text-sm cursor-pointer transition-colors flex items-center justify-between ${
            selectedOrg === org
              ? "bg-blue-50 text-blue-600 font-medium"
              : "hover:bg-gray-100 text-gray-700"
          }`}
        >
          <span>
            {org === "All" ? "All Organizations" : org}
          </span>

          {selectedOrg === org && (
            <span className="text-blue-500 text-xs">✔</span>
          )}
        </div>
      ))}
    </div>
  )}
</div>

          {/* Search Bar + actions — large screens */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-4 shrink-0">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-40 xl:w-48 transition-all text-sm"
              />
            </div>

            <button
              onClick={() => setShowCalendarModal(true)}
              className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all font-medium text-sm"
              title="View Calendar of Activities"
            >
              <CalendarIcon size={20} />
              <span className="hidden xl:inline">Events</span>
            </button>

            <Link
              to="/login"
              className="bg-blue-600 text-white px-4 xl:px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm whitespace-nowrap"
            >
              Sign In
            </Link>
          </div>

          {/* Mobile / tablet menu */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
            aria-expanded={isMobileMenuOpen}
            aria-label="Open menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Collapsed nav: search + quick access */}
        <div className="lg:hidden mt-3 sm:mt-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-3 pb-4 border-t border-gray-200 pt-3 sm:pt-4 animate-in slide-in-from-top duration-200">
            {/* Mobile Calendar Button */}
            <button
              onClick={() => {
                setShowCalendarModal(true);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors min-h-[44px] w-full"
            >
              <CalendarIcon size={20} />
              Calendar of Activities
            </button>
            <div className="mt-3">
          <select
            value={selectedOrg}
            onChange={(e) => setSelectedOrg(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {orgNames.map((org) => (
              <option key={org} value={org}>
                {org === "All" ? "All Organizations" : org}
              </option>
            ))}
          </select>
        </div>
            <Link
              to="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex mt-4 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium text-center min-h-[44px] items-center justify-center"
            >
              Portal Login
            </Link>
          </div>
        )}
      </div>

      
    </nav>
    {/* Calendar Modal */}
    {showCalendarModal && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-2 sm:p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden flex flex-col">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-4 sm:p-6 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <div className="flex items-center gap-2 sm:gap-3">
              <CalendarIcon size={24} className="sm:w-7 sm:h-7" />
              <div>
                <h2 className="text-lg sm:text-2xl font-bold">
                  Calendar of Events
                </h2>
                <p className="text-xs sm:text-sm text-blue-100 mt-1">
                  🔒 Public view - Events managed by administrator and organizations
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCalendarModal(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X size={20} className="sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Calendar Component */}
          <div className="flex-1 overflow-y-auto">
            <Calendar
              events={publicEvents}
              onEventClick={() => {}}
              onCreateEvent={() => {}}
              selectedDate={null}
              canCreateEvent={false}
            />
          </div>
        </div>
      </div>
    )}
    </>
  );
};

export default Navbar;
