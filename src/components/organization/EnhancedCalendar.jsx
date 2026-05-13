import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  List,
  Grid,
  Filter,
  Download,
  Upload,
  Trash2,
  Edit,
  MoreVertical,
  AlertTriangle,
  Check,
  Ban,
} from "lucide-react";
import {
  toLocalDateString,
  parseLocalDate,
  formatEventDateEnUS,
} from "../../utils/calendarDate";

const startOfTodayLocal = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
};

const EnhancedCalendar = ({
  events = [],
  onEventClick,
  onCreateEvent,
  onEditEvent,
  onDeleteEvent,
  onBulkDeleteEvents,
  onApproveEvent,
  onRejectEvent,
  selectedDate,
  canCreateEvent = true, // Default to true so organizations can create
  canManageEvents = false,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState("month"); // month, week, list
  const [filterType, setFilterType] = useState("all");
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [showEventMenu, setShowEventMenu] = useState(null);
  const menuRef = useRef(null);

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const locationTypes = [
    { value: "all", label: "All Locations", color: null },
    { value: "upperGym", label: "Upper Gym", color: "#3B82F6" },
    { value: "lowerGym", label: "Lower Gym", color: "#EF4444" },
    { value: "auditorium", label: "Auditorium", color: "#10B981" },
    { value: "gaisanoBldg", label: "Gaisano Building", color: "#F59E0B" },
  ];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getEventsForDate = (date) => {
    if (!date) return [];
    // Use local date string so calendar day matches events regardless of timezone
    const dateStr = toLocalDateString(date);
    const eventDateOnly = (d) =>
      d && typeof d === "string" ? d.slice(0, 10) : d;
    let dayEvents = events.filter(
      (event) => eventDateOnly(event.date) === dateStr,
    );

    if (filterType !== "all") {
      dayEvents = dayEvents.filter(
        (event) => event.locationType === filterType,
      );
    }

    return dayEvents;
  };

  const getFilteredEvents = () => {
    if (filterType === "all") return events;
    return events.filter((event) => event.locationType === filterType);
  };

  const navigateMonth = (direction) => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + (direction === "next" ? 1 : -1));
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateClick = (date) => {
    if (!date || !canCreateEvent || !onCreateEvent) return;
    const dayStart = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );
    if (dayStart < startOfTodayLocal()) return;
    onCreateEvent(toLocalDateString(date));
  };

  // Event management functions
  const toggleEventSelection = (eventId) => {
    setSelectedEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId],
    );
  };

  const handleEventAction = (event, action) => {
    setShowEventMenu(null);
    if (action === "edit" && onEditEvent) {
      onEditEvent(event);
    } else if (action === "delete" && onDeleteEvent) {
      if (window.confirm(`Are you sure you want to delete "${event.title}"?`)) {
        onDeleteEvent(event.id);
      }
    } else if (action === "approve" && onApproveEvent) {
      onApproveEvent(event.id);
    } else if (action === "reject" && onRejectEvent) {
      if (
        window.confirm(`Reject "${event.title}"? It will stay visible as rejected.`)
      ) {
        onRejectEvent(event.id);
      }
    }
  };

  const handleBulkDelete = () => {
    if (selectedEvents.length === 0) return;
    if (typeof onBulkDeleteEvents !== "function") return;
    if (
      window.confirm(
        `Are you sure you want to delete ${selectedEvents.length} events?`,
      )
    ) {
      onBulkDeleteEvents(selectedEvents);
      setSelectedEvents([]);
    }
  };

  const selectAllEvents = () => {
    const filteredEvents = getFilteredEvents();
    setSelectedEvents(filteredEvents.map((event) => event.id));
  };

  const clearSelection = () => {
    setSelectedEvents([]);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowEventMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const calendarDays = useMemo(
    () => getDaysInMonth(currentDate),
    [currentDate],
  );
  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const filtered =
      filterType === "all"
        ? events
        : events.filter((event) => event.locationType === filterType);
    // Compare using local-date-only parsing to avoid UTC-midnight timezone bugs
    return filtered
      .filter((event) => {
        const eventDate = parseLocalDate(event.date);
        return eventDate ? eventDate >= today : false;
      })
      .sort((a, b) => {
        const da = parseLocalDate(a.date);
        const db = parseLocalDate(b.date);
        return (da || 0) - (db || 0);
      })
      .slice(0, 20);
  }, [events, filterType]);

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden min-w-0">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 lg:p-6 border-b bg-gradient-to-r from-gray-50 to-white">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <CalendarIcon className="text-blue-600 shrink-0" size={22} />
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 truncate">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
          </div>
          <button
            type="button"
            onClick={goToToday}
            className="w-full sm:w-auto px-3 sm:px-4 py-2 text-xs sm:text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium shadow-sm"
          >
            Today
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          {/* View Mode Toggles */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={`p-2.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:p-2 rounded transition-colors flex items-center justify-center ${
                viewMode === "month"
                  ? "bg-white shadow-sm text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              title="Month View"
            >
              <Grid size={18} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`p-2.5 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:p-2 rounded transition-colors flex items-center justify-center ${
                viewMode === "list"
                  ? "bg-white shadow-sm text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              title="List View"
            >
              <List size={18} />
            </button>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => navigateMonth("prev")}
              className="p-2 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => navigateMonth("next")}
              className="p-2 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Next month"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Legend */}
      <div className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4 border-b bg-gradient-to-r from-blue-50 to-gray-50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 lg:gap-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <Filter size={16} className="text-gray-500 shrink-0" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="min-w-0 flex-1 sm:flex-none max-w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {locationTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2 min-w-0 sm:border-l sm:border-gray-200 sm:pl-4">
            <span className="text-xs sm:text-sm font-medium text-gray-600 shrink-0">
              Location legend
            </span>
            <div className="flex flex-wrap gap-x-3 gap-y-2 items-center">
              {locationTypes.slice(1).map((type) => (
                <div key={type.value} className="flex items-center gap-1.5 shrink-0">
                  <div
                    className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full shrink-0"
                    style={{ backgroundColor: type.color }}
                  />
                  <span className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
                    {type.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:flex-wrap gap-2 sm:gap-4 min-w-0">
          {canManageEvents && (
            <div className="flex items-center gap-2">
              {selectedEvents.length > 0 && (
                <>
                  <button
                    onClick={handleBulkDelete}
                    className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors font-medium shadow-sm"
                  >
                    <Trash2 size={14} />
                    Delete ({selectedEvents.length})
                  </button>
                  <button
                    onClick={clearSelection}
                    className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    Clear
                  </button>
                </>
              )}
              {selectedEvents.length === 0 && (
                <button
                  onClick={selectAllEvents}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors font-medium border border-gray-300"
                >
                  Select All Events
                </button>
              )}
            </div>
          )}
          <div className="text-sm text-gray-600">
            {getFilteredEvents().length} total events
            {selectedEvents.length > 0 &&
              ` • ${selectedEvents.length} selected`}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-2 sm:p-4 lg:p-6 bg-white min-w-0">
        {viewMode === "month" ? (
          <>
            <div className="overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0">
              <div className="min-w-[280px] sm:min-w-0">
            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-2 sm:mb-3">
              {dayNames.map((day) => (
                <div
                  key={day}
                  className="p-1.5 sm:p-2 lg:p-3 text-center text-[10px] sm:text-xs lg:text-sm font-semibold text-gray-600 bg-gray-50 rounded-md sm:rounded-lg"
                >
                  <span className="sm:hidden">{day.slice(0, 3)}</span>
                  <span className="hidden sm:inline">{day}</span>
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
              {calendarDays.map((day, index) => {
                const isToday =
                  day && day.toDateString() === new Date().toDateString();
                const dayStart =
                  day &&
                  new Date(day.getFullYear(), day.getMonth(), day.getDate());
                const isPastDay = Boolean(
                  dayStart && dayStart < startOfTodayLocal(),
                );
                const canPickDayForCreate =
                  Boolean(day && canCreateEvent && !isPastDay);
                const selectedStr =
                  selectedDate instanceof Date
                    ? toLocalDateString(selectedDate)
                    : selectedDate;
                const isSelected =
                  selectedStr && day && toLocalDateString(day) === selectedStr;
                const dayEvents = getEventsForDate(day);

                return (
                  <div
                    key={index}
                    className={`
                      min-h-[4.5rem] sm:min-h-[6rem] lg:min-h-[7.5rem] p-1 sm:p-2 lg:p-3 border transition-all rounded-md sm:rounded-lg
                      ${
                        !day
                          ? "bg-gray-50 border-gray-100"
                          : isPastDay
                            ? "bg-gray-50/90 border-gray-200 cursor-default"
                            : "bg-white border-gray-200"
                      }
                      ${
                        canPickDayForCreate
                          ? "cursor-pointer hover:border-blue-300 hover:shadow-md"
                          : ""
                      }
                      ${
                        isToday
                          ? "bg-blue-50 border-blue-300 ring-2 ring-blue-200 shadow-md"
                          : ""
                      }
                      ${
                        isSelected
                          ? "bg-blue-100 border-blue-400 shadow-md"
                          : ""
                      }
                    `}
                    onClick={() => handleDateClick(day)}
                  >
                    {day && (
                      <>
                        <div
                          className={`text-xs sm:text-sm font-medium mb-0.5 sm:mb-1 ${
                            isToday
                              ? "text-blue-600 font-bold"
                              : "text-gray-700"
                          }`}
                        >
                          {day.getDate()}
                        </div>
                        <div className="space-y-0.5 sm:space-y-1">
                          {dayEvents.slice(0, 3).map((event) => (
                            <div
                              key={event.id}
                              className={`text-[9px] sm:text-xs p-0.5 sm:p-1 rounded text-white truncate cursor-pointer hover:opacity-90 transition-all relative group ${
                                selectedEvents.includes(event.id)
                                  ? "ring-2 ring-white ring-opacity-50"
                                  : ""
                              }`}
                              style={{ backgroundColor: event.color }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (canManageEvents && e.ctrlKey) {
                                  toggleEventSelection(event.id);
                                } else {
                                  onEventClick(event);
                                }
                              }}
                              title={`${event.title}${
                                canManageEvents ? " (Ctrl+Click to select)" : ""
                              }`}
                            >
                              {canManageEvents && (
                                <div className="absolute -left-1 -top-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <input
                                    type="checkbox"
                                    checked={selectedEvents.includes(event.id)}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      toggleEventSelection(event.id);
                                    }}
                                    className="w-3 h-3 rounded border-white bg-white/20"
                                  />
                                </div>
                              )}
                              <div className="flex items-center justify-between">
                                <span className="flex-1 truncate">
                                  {event.time ? `${event.time} - ` : ""}
                                  {event.title}
                                </span>
                                {canManageEvents && (
                                  <div className="opacity-0 group-hover:opacity-100 transition-opacity ml-1">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setShowEventMenu(
                                          showEventMenu === event.id
                                            ? null
                                            : event.id,
                                        );
                                      }}
                                      className="p-0.5 hover:bg-white/20 rounded"
                                    >
                                      <MoreVertical size={10} />
                                    </button>
                                  </div>
                                )}
                              </div>
                              {showEventMenu === event.id &&
                                canManageEvents && (
                                  <div
                                    ref={menuRef}
                                    className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[120px]"
                                  >
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEventAction(event, "edit");
                                      }}
                                      className="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                    >
                                      <Edit size={12} />
                                      Edit
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEventAction(event, "delete");
                                      }}
                                      className="w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                                    >
                                      <Trash2 size={12} />
                                      Delete
                                    </button>
                                    {event.status === "pending" &&
                                      onApproveEvent &&
                                      onRejectEvent && (
                                        <>
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleEventAction(
                                                event,
                                                "approve",
                                              );
                                            }}
                                            className="w-full px-3 py-2 text-left text-xs text-green-700 hover:bg-green-50 flex items-center gap-2 border-t border-gray-100"
                                          >
                                            <Check size={12} />
                                            Approve
                                          </button>
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleEventAction(
                                                event,
                                                "reject",
                                              );
                                            }}
                                            className="w-full px-3 py-2 text-left text-xs text-amber-700 hover:bg-amber-50 flex items-center gap-2"
                                          >
                                            <Ban size={12} />
                                            Reject
                                          </button>
                                        </>
                                      )}
                                  </div>
                                )}
                            </div>
                          ))}
                          {dayEvents.length > 3 && (
                            <div className="text-xs text-gray-500 text-center font-medium">
                              +{dayEvents.length - 3} more
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-3 max-h-[min(60vh,500px)] sm:max-h-[500px] overflow-y-auto -mx-1 px-1">
            {upcomingEvents.length === 0 ? (
              <div className="text-center py-12">
                <CalendarIcon className="mx-auto h-16 w-16 text-gray-300" />
                <p className="mt-4 text-gray-500">
                  No {filterType !== "all" ? filterType : ""} events found
                </p>
              </div>
            ) : (
              upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className={`flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg hover:shadow-md transition-all cursor-pointer group min-w-0 ${
                    selectedEvents.includes(event.id)
                      ? "border-blue-300 bg-blue-50 ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                  onClick={() => {
                    if (canManageEvents && window.event?.ctrlKey) {
                      toggleEventSelection(event.id);
                    } else {
                      onEventClick(event);
                    }
                  }}
                >
                  {canManageEvents && (
                    <div className="flex-shrink-0 self-start sm:self-center">
                      <input
                        type="checkbox"
                        checked={selectedEvents.includes(event.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleEventSelection(event.id);
                        }}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    </div>
                  )}
                  <div
                    className="hidden sm:block w-2 h-14 sm:h-16 rounded-full flex-shrink-0"
                    style={{ backgroundColor: event.color }}
                  />
                  <div className="flex-1 min-w-0 sm:flex sm:items-center sm:gap-3">
                    <div
                      className="sm:hidden w-1 h-10 rounded-full flex-shrink-0 mb-2"
                      style={{ backgroundColor: event.color }}
                    />
                    <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 line-clamp-2">
                      {event.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs sm:text-sm text-gray-500">
                      <span>{formatEventDateEnUS(event.date)}</span>
                      {event.time && <span>{event.time}</span>}
                    </div>
                    </div>
                  </div>
                  <div className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs rounded-full font-medium self-start sm:self-center max-w-full truncate">
                    {event.location || "No Location"}
                  </div>
                  {canManageEvents && (
                    <div className="flex-shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex justify-end sm:justify-start">
                      <div className="flex flex-wrap items-center gap-1">
                        {event.status === "pending" &&
                          onApproveEvent &&
                          onRejectEvent && (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEventAction(event, "approve");
                                }}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                title="Approve event"
                              >
                                <Check size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEventAction(event, "reject");
                                }}
                                className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                title="Reject event"
                              >
                                <Ban size={16} />
                              </button>
                            </>
                          )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEventAction(event, "edit");
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Event"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEventAction(event, "delete");
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Event"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-6 border-t bg-gradient-to-r from-gray-50 to-blue-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors">
            <Download size={16} />
            Export
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors">
            <Upload size={16} />
            Import
          </button>
        </div>

        {canCreateEvent && (
          <button
            onClick={() => onCreateEvent(null)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium shadow-lg hover:shadow-xl"
          >
            <Plus size={18} />
            Add New Event
          </button>
        )}
      </div>
    </div>
  );
};

export default EnhancedCalendar;
