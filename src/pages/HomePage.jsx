import React, { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "../components/public/Navbar";
import Hero from "../components/public/Hero";
import MainContent from "../components/public/MainContent";
import UpcomingEvents from "../components/public/UpcomingEvents";
import Footer from "../components/public/Footer";
import { usePostStore } from "../store/postStore";
import { useOrganizationStore } from "../store/organizationStore";
import { useEventStore } from "../store/eventStore";

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrg, setSelectedOrg] = useState("All");
  const { posts, fetchPublicPosts } = usePostStore();
  const { fetchOrganizations } = useOrganizationStore();
  const { fetchEvents } = useEventStore();

  // Sidebar upcoming: /events/upcoming. Navbar calendar uses store events (refetched when modal opens).
  useEffect(() => {
    fetchPublicPosts();
    fetchOrganizations({ status: "approved" });
    fetchEvents({ page: 1, limit: 200 });
  }, [fetchPublicPosts, fetchOrganizations, fetchEvents]);

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
  }, []);

  // Get only published posts for public view
  const publicPosts = useMemo(() => {
    let filtered = [...posts];

    if (selectedOrg !== "All") {
      filtered = filtered.filter(
        (post) =>
          post.organization === selectedOrg ||
          post.organizationName === selectedOrg,
      );
    }

    return filtered;
  }, [posts, selectedOrg]);

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <Navbar
        onSearch={handleSearch}
        selectedOrg={selectedOrg}
        setSelectedOrg={setSelectedOrg}
      />
      <Hero />

      {/* Main Content with Events */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 min-w-0">
          {/* Main Content */}
          <div className="lg:col-span-2 min-w-0">
            <MainContent posts={publicPosts} searchQuery={searchQuery} />
          </div>

          {/* Sidebar with Events */}
          <div className="lg:col-span-1 min-w-0">
            <UpcomingEvents />
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default HomePage;
