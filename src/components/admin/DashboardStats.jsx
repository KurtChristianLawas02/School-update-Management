import React from "react";
import { Users, FileText, Calendar } from "lucide-react";

const DashboardStats = ({
  organizationsCount,
  postsCount,
  pendingApprovals,
  upcomingEvents,
}) => {
  const stats = [
    {
      label: "Total Organizations",
      value: organizationsCount,
      icon: Users,
      color: "blue",
    },
    {
      label: "Total Posts",
      value: postsCount,
      icon: FileText,
      color: "green",
    },
    {
      label: "Pending Approvals",
      value: pendingApprovals,
      icon: Calendar,
      color: "yellow",
    },
    {
      label: "Upcoming Events",
      value: upcomingEvents,
      icon: Calendar,
      color: "purple",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-white p-4 sm:p-6 rounded-lg shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs sm:text-sm">{stat.label}</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-800">
                {stat.value}
              </p>
            </div>
            <stat.icon
              className={`w-8 h-8 sm:w-12 sm:h-12 ${
                stat.color === "blue"
                  ? "text-blue-500"
                  : stat.color === "green"
                  ? "text-green-500"
                  : stat.color === "yellow"
                  ? "text-yellow-500"
                  : "text-purple-500"
              } opacity-50`}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
