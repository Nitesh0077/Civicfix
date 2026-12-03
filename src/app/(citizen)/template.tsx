import React from "react";
import { PageTransition } from "@/components/shared/motion";

export default function CitizenTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageTransition>{children}</PageTransition>;
}

