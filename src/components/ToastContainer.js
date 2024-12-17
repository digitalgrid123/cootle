import React from "react";
import { ToastContainer } from "react-toastify";

const ToastWrapper = () => {
  return (
    <>
      <ToastContainer
        className="toast-message-wrapper"
        position="top-right"
        autoClose={3000}
        hideProgressBar={true}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
};

export default ToastWrapper;
