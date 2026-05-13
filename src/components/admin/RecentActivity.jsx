import React from "react";

const RecentActivity = ({ organizations, posts }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Recent Organizations</h3>
        <div className="space-y-3">
          {organizations.slice(0, 5).map((org) => (
            <div
              key={org.id}
              className="flex items-center justify-between py-2 border-b"
            >
              <div>
                <p className="font-medium">{org.name}</p>
                <p className="text-sm text-gray-500">{org.email}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs ${
                  org.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {org.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Popular Posts</h3>
        <div className="space-y-3">
          {posts.slice(0, 5).map((post) => (
            <div key={post.id} className="py-2 border-b">
              <p className="font-medium">{post.title}</p>
              <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                <span>{post.views} views</span>
                <span>{post.likes} likes</span>
                <span>{post.comments} comments</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecentActivity;

