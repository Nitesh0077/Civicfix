"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {

  return (
    <Sonner
      theme="light"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast frosted-panel glass-overlay group-[.toaster]:text-text group-[.toaster]:border-line group-[.toaster]:rounded-2xl group-[.toaster]:duration-300 font-sans",
          description: "group-[.toast]:text-text-muted",
          actionButton:
            "group-[.toast]:bg-brand-600 group-[.toast]:text-white group-[.toast]:rounded-xl group-[.toast]:font-semibold group-[.toast]:hover:bg-brand-700",
          cancelButton:
            "group-[.toast]:bg-surface-muted group-[.toast]:text-text-muted group-[.toast]:rounded-xl",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
