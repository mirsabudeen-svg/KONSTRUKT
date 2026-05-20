"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/app/components/ui/button";
import { Textarea } from "@/app/components/ui/input";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** Set when the message is created on the client (avoids SSR hydration drift). */
  timestamp?: Date;
}

const GREETING_MESSAGE: Message = {
  id: "greeting",
  role: "assistant",
  content:
    "Hey — I'm KONSTRUKT, your AI learning assistant. I can help with modules, tokens, progress, and robotics concepts. What would you like to know?",
};

export function AIChatWidget() {
  const [messages, setMessages] = useState<Message[]>(() => [GREETING_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const sent = input;
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: sent }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response from AI");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      let assistantContent = "";
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: "",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = new TextDecoder().decode(value);
        assistantContent += text;

        setMessages((prev) => [
          ...prev.slice(0, -1),
          { ...assistantMessage, content: assistantContent },
        ]);
      }
    } catch (error) {
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : "Unknown error"}. Please try again.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex h-full flex-col bg-[var(--bg-primary)]">
      <ScrollArea className="flex-1 px-4 py-6">
        <div className="space-y-4 pr-2">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-[var(--radius-md)] px-4 py-3",
                    message.role === "user"
                      ? "bg-[var(--accent-intelligence)] text-[var(--text-inverse)]"
                      : "border border-[var(--border-default)] bg-[var(--bg-surface-1)] text-[var(--text-primary)]",
                  )}
                >
                  <p className="text-[var(--text-sm)] leading-relaxed break-words whitespace-pre-wrap">
                    {message.content}
                  </p>
                  {message.timestamp ? (
                    <time
                      className={cn(
                        "mt-2 block text-[10px] opacity-70",
                        message.role === "user"
                          ? "text-[var(--text-inverse)]"
                          : "text-[var(--text-muted)]",
                      )}
                      dateTime={message.timestamp.toISOString()}
                    >
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  ) : null}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {isLoading ? (
              <motion.div
                key="typing"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex justify-start"
              >
                <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface-1)] px-4 py-3">
                  {[0, 1, 2].map((index) => (
                    <motion.span
                      key={index}
                      className="block h-2 w-2 rounded-full bg-[var(--accent-intelligence)]"
                      animate={{ y: [0, -5, 0] }}
                      transition={{
                        duration: 0.55,
                        repeat: Infinity,
                        delay: index * 0.12,
                      }}
                    />
                  ))}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <div className="border-t border-[var(--border-default)] bg-[var(--bg-surface-1)] p-4">
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <Textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSendMessage(e);
              }
            }}
            placeholder="Ask me anything about your course…"
            rows={1}
            disabled={isLoading}
            className="min-h-[44px] flex-1 resize-none"
            aria-label="Message"
          />
          <Button type="submit" disabled={isLoading || !input.trim()} size="md">
            {isLoading ? "…" : "SEND"}
          </Button>
        </form>
      </div>
    </div>
  );
}
