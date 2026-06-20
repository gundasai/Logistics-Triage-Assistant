import React, { useState, useEffect } from "react";
import { Copy, Check, FileCheck, Archive, Trash2, Send, Clock, Sparkles, Pin } from "lucide-react";
import { TriagedMessage } from "../types";

interface MessageCardProps {
  key?: any;
  message: TriagedMessage;
  onUpdate: (id: string | number, updates: Partial<TriagedMessage>) => void;
  onDelete: (id: string | number) => void;
}

export default function MessageCard({ message, onUpdate, onDelete }: MessageCardProps) {
  const [draftReply, setDraftReply] = useState(message.draft_reply);
  const [copied, setCopied] = useState(false);
  const [isEditingSender, setIsEditingSender] = useState(false);
  const [senderVal, setSenderVal] = useState(message.sender);

  // Sync state if backend updates
  useEffect(() => {
    setDraftReply(message.draft_reply);
  }, [message.draft_reply]);

  useEffect(() => {
    setSenderVal(message.sender);
  }, [message.sender]);

  const handleCopy = () => {
    navigator.clipboard.writeText(draftReply);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleBlurDraft = () => {
    if (draftReply !== message.draft_reply) {
      onUpdate(message.id, { draft_reply: draftReply });
    }
  };

  const handleBlurSender = () => {
    setIsEditingSender(false);
    if (senderVal !== message.sender) {
      onUpdate(message.id, { sender: senderVal });
    }
  };

  const toggleCategory = () => {
    const newCategory = message.category === "Urgent" ? "Routine" : "Urgent";
    onUpdate(message.id, { category: newCategory });
  };

  const setStatus = (status: "Pending" | "Sent" | "Archived") => {
    onUpdate(message.id, { status });
  };

  const formattedDate = () => {
    try {
      const d = new Date(message.created_at);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " - " + d.toLocaleDateString([], { month: "short", day: "numeric" });
    } catch {
      return "";
    }
  };

  const isUrgent = message.category === "Urgent";

  return (
    <div
      className={`relative bg-white border rounded-xl overflow-hidden shadow-sm transition duration-200 border-l-4 ${
        isUrgent ? "border-l-red-500 border-slate-200" : "border-l-slate-300 border-slate-200"
      } ${message.status === "Sent" ? "opacity-75" : ""}`}
    >
      <div className="p-4 sm:p-5">
        {/* Top bar with Sender details and Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {isEditingSender ? (
              <input
                type="text"
                value={senderVal}
                onChange={(e) => setSenderVal(e.target.value)}
                onBlur={handleBlurSender}
                onKeyDown={(e) => e.key === "Enter" && handleBlurSender()}
                className="text-sm font-semibold text-slate-800 border-b border-blue-400 focus:outline-none focus:border-blue-600 bg-slate-50 px-1 py-0.5 rounded font-sans"
                autoFocus
              />
            ) : (
              <h3 
                onClick={() => setIsEditingSender(true)}
                className="font-sans font-bold text-slate-800 text-base hover:underline hover:cursor-pointer flex items-center gap-1.5"
                title="Click to edit sender"
              >
                {message.sender}
                <span className="text-[10px] text-slate-400 font-normal opacity-0 hover:opacity-100 transition">edit</span>
              </h3>
            )}

            <div className="flex gap-1.5 items-center">
              {/* Category Badge Toggle */}
              <button
                onClick={toggleCategory}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide transition hover:opacity-90 cursor-pointer border ${
                  isUrgent
                    ? "bg-red-50 text-red-700 border-red-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
                title="Click to override priority"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isUrgent ? "bg-red-500" : "bg-slate-400"}`}></span>
                {isUrgent ? "URGENT ISSUE" : "ROUTINE UPDATE"}
              </button>

              {/* Status Badge */}
              <span className={`inline-flex items-center text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border ${
                message.status === "Sent" 
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                  : message.status === "Archived"
                  ? "bg-slate-100 text-slate-600 border-slate-250"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}>
                {message.status}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{formattedDate()}</span>
          </div>
        </div>

        {/* Message Core Content Box */}
        <div className="bg-slate-50 border-l-2 border-slate-200 p-3 sm:p-4 rounded-r-lg text-sm leading-relaxed text-slate-600 italic mb-4 whitespace-pre-wrap font-normal">
          <span>&ldquo;{message.original_text}&rdquo;</span>
        </div>

        {/* AI Actionable Draft Response Form */}
        <div className="bg-blue-50/60 rounded-xl p-3.5 border border-blue-100 space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-[10px] font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              Empathetic AI Draft Reply (Editable)
            </label>
            <span className="text-[10px] text-blue-600/75 italic">Saves to cloud automatically</span>
          </div>
          <textarea
            value={draftReply}
            onChange={(e) => setDraftReply(e.target.value)}
            onBlur={handleBlurDraft}
            rows={3}
            className="w-full text-sm font-sans text-slate-705 bg-white border border-blue-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400 p-3 rounded-lg focus:outline-none transition leading-relaxed font-normal shadow-2xs"
            placeholder="Edit draft reply..."
          />
        </div>

        {/* AI Reasoning / Notes Sub-bubble */}
        {message.notes && (
          <div className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-500 bg-slate-50 p-2.5 border border-slate-100 rounded-md">
            <span className="font-semibold text-blue-700 shrink-0">💡 Triage Analysis:</span>
            <span className="italic leading-normal text-slate-600">{message.notes}</span>
          </div>
        )}

        {/* Message Footer Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-150">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopy}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied Draft!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Ready Reply</span>
                </>
              )}
            </button>

            {message.status !== "Sent" && (
              <button
                onClick={() => setStatus("Sent")}
                className="px-3.5 py-2 bg-white hover:bg-emerald-50 text-emerald-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-200 rounded-lg text-xs font-bold transition flex items-center gap-1"
                title="Mark this request response as sent to recipient"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Mark Sent</span>
              </button>
            )}

            {message.status !== "Archived" && (
              <button
                onClick={() => setStatus("Archived")}
                className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold transition flex items-center gap-1"
                title="Archive complete"
              >
                <Archive className="w-3.5 h-3.5 text-slate-500" />
                <span>Archive</span>
              </button>
            )}

            {message.status !== "Pending" && (
              <button
                onClick={() => setStatus("Pending")}
                className="px-3.5 py-2 bg-white hover:bg-yellow-50 text-yellow-700 border border-slate-200 rounded-lg text-xs font-bold transition flex items-center gap-1"
                title="Mark as active unread/unhandled"
              >
                <span>Reopen Unprocessed</span>
              </button>
            )}
          </div>

          <button
            onClick={() => onDelete(message.id)}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
            title="Delete permanently"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
