import React from "react";
import Modal from "../Modal";
import PostForm from "./PostForm";

const PostModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  post = null, 
  userRole = "organization", 
  organizations = [],
  isLoading = false 
}) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={post ? "Edit Post" : "Create New Post"} 
      size="2xl"
    >
      <PostForm
        initialData={post}
        onSubmit={onSubmit}
        onCancel={onClose}
        userRole={userRole}
        organizations={organizations}
        isLoading={isLoading}
      />
    </Modal>
  );
};

export default PostModal;
