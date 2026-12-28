"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import ConversationList from "./ConversationList";

export default function MessagesLayoutWrapper({ children }) {
  const pathname = usePathname();
  const hasConversation = /\/messages\/[^/]+/.test(pathname);
  const [contactsCollapsed, setContactsCollapsed] = useState(false);

  // Only allow collapsing contacts when a chat is actually open so the view never feels empty
  const isCompact = hasConversation && contactsCollapsed;

  return (
    <div className="h-full flex flex-col md:flex-row bg-page">
      <div
        className={`h-full transition-[width] duration-200 shrink-0 ${
          hasConversation
            ? isCompact
              ? "hidden md:flex md:w-[68px]"
              : "hidden md:flex md:w-64 lg:w-72"
            : "flex flex-1 min-h-0 md:flex-none md:w-64 lg:w-72"
        }`}
      >
        <ConversationList
          collapsed={isCompact}
          canCollapse={hasConversation}
          onToggleCollapse={() => setContactsCollapsed((prev) => !prev)}
        />
      </div>
      <div
        className={`h-full flex-1 min-w-0 bg-surface ${
          hasConversation ? "flex" : "flex border-t md:border-t-0 border-line shrink-0 md:shrink"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
