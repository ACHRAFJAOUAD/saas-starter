"use client";

import { useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ToastProvider() {
  useEffect(() => {
    // Dismiss every visible toast when the user clicks anywhere on the screen.
    const dismissAll = () => toast.dismiss();

    document.addEventListener("pointerdown", dismissAll);

    return () => document.removeEventListener("pointerdown", dismissAll);
  }, []);

  return (
    <ToastContainer
      position="top-right"
      autoClose={4500}
      closeOnClick
      draggable
      newestOnTop
      theme="light"
    />
  );
}
