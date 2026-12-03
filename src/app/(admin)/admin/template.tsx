import React from "react";
import { PageTransition } from "@/components/shared/motion";

export default function AdminTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageTransition>{children}</PageTransition>;
}

