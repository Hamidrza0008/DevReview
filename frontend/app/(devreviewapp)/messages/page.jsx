import { MessageSquare } from "lucide-react";

export const metadata = {
  title: "Messages",
  description: "Chat with other developers on DevReview.",
};

export default function MessagesPage() {
  return (
    <div
      className="flex flex-col items-center justify-center flex-1 min-w-0 text-center px-6 py-8 md:py-12 bg-page/40"
      role="status"
      aria-label="Select a conversation"
    >
      <div className="w-12 h-12 rounded-2xl bg-accent-soft text-accent flex items-center justify-center mb-3.5">
        <MessageSquare className="w-5 h-5" strokeWidth={1.75} />
      </div>
      <h2 className="text-sm font-semibold text-ink">Select a conversation</h2>
      <p className="text-xs text-muted mt-1 max-w-xs">
        Choose a conversation from the list to start chatting with fellow developers.
      </p>
    </div>
  );
}
