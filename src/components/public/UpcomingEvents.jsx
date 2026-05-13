import React, { useEffect, useState } from "react";
import { Calendar, Clock, MapPin, ChevronRight } from "lucide-react";
import { eventsAPI } from "../../utils/api";
import { formatEventDateEnUS } from "../../utils/calendarDate";

const mapEvent = (event) => ({
  ...event,
  locationType: event.location_type || event.locationType,
  isPublic: event.is_public !== undefined ? event.is_public : event.isPublic,
});

const UpcomingEvents = () => {
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await eventsAPI.getUpcoming({ limit: 5 });
        const payload = res?.data ?? res;
        const items = payload?.events ?? [];
        if (!cancelled) {
          setUpcomingEvents(Array.isArray(items) ? items.map(mapEvent) : []);
        }
      } catch {
        if (!cancelled) setUpcomingEvents([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const formatTime = (timeString) => {
    if (!timeString) return "";
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getLocationLabel = (locationType) => {
    const locations = {
      upperGym: "Upper Gym",
      lowerGym: "Lower Gym",
      auditorium: "Auditorium",
      gaisanoBldg: "Gaisano Building",
    };
    return locations[locationType] || locationType;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-4 min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="h-5 w-5 shrink-0 text-blue-600" />
            Upcoming Events
          </h2>
        </div>
        <p className="text-sm text-gray-500 py-6 text-center">Loading events…</p>
      </div>
    );
  }

  if (upcomingEvents.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-4 min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="h-5 w-5 shrink-0 text-blue-600" />
            Upcoming Events
          </h2>
        </div>
        <div className="text-center py-8">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No upcoming events scheduled</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 min-w-0">
      <div className="flex items-center justify-between gap-2 mb-4 min-w-0">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2 min-w-0">
          <Calendar className="h-5 w-5 shrink-0 text-blue-600" />
          <span className="truncate">Upcoming Events</span>
        </h2>
        <span className="text-xs sm:text-sm text-gray-500 bg-blue-50 px-2 py-1 rounded-full shrink-0 whitespace-nowrap">
          {upcomingEvents.length} events
        </span>
      </div>

      <div className="space-y-4">
        {upcomingEvents.map((event) => (
          <div
            key={event.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">
                  {event.title}
                </h3>
                {event.description && (
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {event.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>{formatEventDateEnUS(event.date)}</span>
                  </div>

                  {event.time && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatTime(event.time)}</span>
                    </div>
                  )}

                  {event.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span>{event.location}</span>
                    </div>
                  )}
                </div>

                {event.locationType && (
                  <div className="mt-2">
                    <span
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: `${event.color || "#3B82F6"}20`,
                        color: event.color || "#3B82F6",
                      }}
                    >
                      {getLocationLabel(event.locationType)}
                    </span>
                  </div>
                )}
              </div>

              <ChevronRight className="h-4 w-4 text-gray-400 ml-2 flex-shrink-0" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <button className="w-full text-center text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors duration-200">
          View All Events
        </button>
      </div>
    </div>
  );
};

export default UpcomingEvents;
