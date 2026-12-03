"use client";

import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    id: "sign-in",
    question: "Do I need to sign in?",
    answer: "Yes. Sign in to submit a report, view the community map, and follow your reports. If you do not have an account, choose Sign up on the login screen.",
  },
  {
    id: "item-1",
    question: "Do I need a photo?",
    answer: "Photos are optional. A location and a clear description help the team identify the issue.",
  },
  {
    id: "item-2",
    question: "Where can I check progress?",
    answer: "Sign in and open My reports. Select your report to see its status and timeline.",
  },
  {
    id: "item-3",
    question: "Has someone already reported this?",
    answer: "Open the community map to look for reports near the same location.",
  },
  {
    id: "item-4",
    question: "Can I finish my report later?",
    answer: "When you see Draft saved, you can return to the report on the same device and browser. Keep the tab open if a save error appears.",
  },
];

export function FaqSection() {
  return (
    <section className="py-12 sm:py-16 bg-background border-b border-border">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-md mx-auto mb-8 space-y-2">
          <h2 className="heading-4 sm:heading-3 font-bold text-foreground tracking-tight text-balance">
            Frequently asked questions
          </h2>
          <p className="text-sm text-muted-foreground text-pretty">
            Help with filing a report and following its progress.
          </p>
        </div>

        {/* Clean Accordion in Frosted Card */}
        <div className="glass-card rounded-2xl border border-border p-4 sm:p-6">
          <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
            {FAQ_ITEMS.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger className="text-left font-semibold text-base text-foreground hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Concise Footer Note */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <span>Add a location, describe the issue, and follow its progress.</span>
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
