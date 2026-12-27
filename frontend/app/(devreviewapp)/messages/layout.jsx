import MessagesLayoutWrapper from "@/Components/DevReviewLayout/chat/MessagesLayoutWrapper";

export default function MessagesLayout({ children }) {
  return (
    <div className="h-[calc(100vh-3.5rem)] md:h-screen p-0">
      <div className="h-full bg-surface overflow-hidden">
        <MessagesLayoutWrapper>{children}</MessagesLayoutWrapper>
      </div>
    </div>
  );
}
