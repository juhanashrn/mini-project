import { Layout } from "@/components/Layout";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Loader2, RotateCcw, Sparkles } from "lucide-react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const SUGGESTIONS = [
  "What foods should I eat during pregnancy?",
  "Is my heart rate normal?",
  "Tips for morning sickness?",
  "How to track fetal movement?",
  "What is a normal temperature?",
];

const GREETING: Message = {
  id: "greeting",
  role: "assistant",
  content:
    "Hi! I'm PREGOO, your pregnancy care assistant 🌸\n\nI'm here to help with questions about symptoms, health metrics, comfort tips, and general pregnancy guidance.\n\nHow can I support you today?",
};

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center ${
          isUser ? "bg-[#EB7575]" : "bg-[#FEF5F5] border"
        }`}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 text-white" />
        ) : (
          <Bot className="w-3.5 h-3.5 text-[#EB7575]" />
        )}
      </div>

      <div
        className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
          isUser
            ? "bg-[#EB7575] text-white"
            : "bg-white border text-gray-800"
        }`}
      >
        {msg.content}
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2 items-center">
      <Bot className="w-4 h-4 text-[#EB7575]" />
      <span className="text-sm text-gray-500">Typing...</span>
    </div>
  );
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const history = updatedMessages
        .filter((m) => m.id !== "greeting")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmed,
          history,
        }),
      });

      const data = await res.json();

      const botReply =
        data.reply ||
        "I'm here to support you. Please consult a doctor for serious concerns.";

      // AI-like delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString() + "-bot",
          role: "assistant",
          content: botReply,
        },
      ]);
    } catch (err: any) {
      setError("Failed to get response. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([GREETING]);
    setInput("");
    setError(null);
  };

  return (
    <Layout>
      <div className="flex flex-col h-full">

        {/* Header */}
        <div className="p-4 flex justify-between items-center border-b">
          <div className="flex items-center gap-2">
            <Bot className="text-[#EB7575]" />
            <h1 className="font-bold">PREGOO Assistant</h1>
          </div>
          <button onClick={handleReset}>
            <RotateCcw />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} />
          ))}

          {isLoading && <TypingIndicator />}

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {messages.length === 1 && (
          <div className="p-2 flex gap-2 overflow-x-auto">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="text-xs bg-gray-100 px-3 py-1 rounded-full"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="p-3 flex gap-2 border-t">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask something..."
            className="flex-1 border rounded-lg px-3 py-2"
          />
          <button
            onClick={() => sendMessage(input)}
            className="bg-[#EB7575] text-white px-4 rounded-lg"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </Layout>
  );
}