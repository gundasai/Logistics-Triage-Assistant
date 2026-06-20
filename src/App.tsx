import React, { useState, useEffect } from "react";
import { 
  AlertTriangle, 
  CheckCircle2, 
  Archive, 
  Trash2, 
  Search, 
  Database, 
  Sparkles, 
  RefreshCw, 
  Layers, 
  Copy, 
  Check, 
  Clock, 
  Plus, 
  Share2, 
  ArrowRight,
  Filter,
  FileSpreadsheet
} from "lucide-react";
import { TriagedMessage, DbStatus } from "./types";
import DbConnections from "./components/DbConnections";
import RawInputForm from "./components/RawInputForm";
import MessageCard from "./components/MessageCard";

export default function App() {
  const [messages, setMessages] = useState<TriagedMessage[]>([]);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [loadingTriage, setLoadingTriage] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [activeTab, setActiveTab] = useState<"Pending" | "Urgent" | "Routine" | "Historical">("Pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewByBatch, setViewByBatch] = useState(true);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Initial loads
  useEffect(() => {
    fetchMessages();
    fetchDbStatus();
  }, []);

  const showNotification = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/messages");
      const data = await res.json();
      if (Array.isArray(data)) {
        setMessages(data);
      }
    } catch (err) {
      console.error("Failed to fetch triaged messages:", err);
      showNotification("Could not retrieve messages. Running in offline standalone mode.", "info");
    }
  };

  const fetchDbStatus = async () => {
    setLoadingStatus(true);
    try {
      const res = await fetch("/api/db-status");
      const data = await res.json();
      setDbStatus(data);
    } catch (err) {
      console.error("Failed to check database sync status:", err);
      setDbStatus({ connected: false, tableExists: false, error: "Express server connection lost." });
    } finally {
      setLoadingStatus(false);
    }
  };

  const handleTriage = async (rawText: string) => {
    setLoadingTriage(true);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Triage processing failed");
      }
      
      showNotification(`Extracted & Triaged ${data.messages?.length || 0} messages successfully!`, "success");
      // Prepend newly triaged messages
      if (data.messages && data.messages.length > 0) {
        setMessages(prev => [...data.messages, ...prev]);
        setActiveTab("Pending");
      }
      fetchDbStatus(); // Update Supabase counts / alerts
    } catch (err: any) {
      console.error("Extraction error:", err);
      showNotification(err.message || "Failed to process text logs.", "error");
    } finally {
      setLoadingTriage(false);
    }
  };

  const handleUpdateMessage = async (id: string | number, updates: Partial<TriagedMessage>) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
        // Simple log
        if (updates.status) {
          showNotification(`Message updated to ${updates.status}.`, "success");
        }
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      console.error("Error updating message:", err);
      showNotification("Failed to save changes.", "error");
    }
  };

  const handleDeleteMessage = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this triaged entry?")) return;
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setMessages(prev => prev.filter(m => m.id !== id));
        showNotification("Triaged message deleted.", "success");
      }
    } catch (err) {
      console.error("Error deleting message:", err);
      showNotification("Failed to delete message.", "error");
    }
  };

  // Bulk actions for grouping/batches
  const handleBatchAction = async (batchId: string, action: "sent" | "archived" | "delete") => {
    if (action === "delete" && !confirm("Delete all messages in this batch?")) return;
    try {
      const res = await fetch(`/api/messages/batch-action/${batchId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        if (action === "delete") {
          setMessages(prev => prev.filter(m => m.batch_id !== batchId));
          showNotification("Full batch deleted successfully.", "success");
        } else {
          const statusVal = action === "sent" ? "Sent" : "Archived";
          setMessages(prev => prev.map(m => m.batch_id === batchId ? { ...m, status: statusVal } : m));
          showNotification(`Entire batch marked as ${statusVal}.`, "success");
        }
      }
    } catch (err) {
      console.error("Failed executing batch action:", err);
      showNotification("Batch action failed.", "error");
    }
  };

  const copyAllUrgentDrafts = (batchMessages: TriagedMessage[]) => {
    const urgents = batchMessages.filter(m => m.category === "Urgent");
    if (urgents.length === 0) {
      showNotification("No urgent logs found in this batch.", "info");
      return;
    }
    const compiled = urgents.map(m => `SENDER: ${m.sender}\nREPLY: ${m.draft_reply}\n`).join("\n---\n\n");
    navigator.clipboard.writeText(compiled);
    showNotification(`Copied replies for ${urgents.length} urgent escalations!`, "success");
  };

  // Stats
  const urgentCount = messages.filter(m => m.category === "Urgent" && m.status === "Pending").length;
  const routineCount = messages.filter(m => m.category === "Routine" && m.status === "Pending").length;
  const pendingCount = messages.filter(m => m.status === "Pending").length;
  const resolvedCount = messages.filter(m => m.status === "Sent" || m.status === "Archived").length;

  // Filters
  const filteredMessages = messages.filter(m => {
    // Tab filter
    if (activeTab === "Pending" && m.status !== "Pending") return false;
    if (activeTab === "Urgent" && (m.category !== "Urgent" || m.status !== "Pending")) return false;
    if (activeTab === "Routine" && (m.category !== "Routine" || m.status !== "Pending")) return false;
    if (activeTab === "Historical" && m.status === "Pending") return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        m.sender.toLowerCase().includes(q) ||
        m.original_text.toLowerCase().includes(q) ||
        m.draft_reply.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Group by batch
  const batches = filteredMessages.reduce((acc: { [key: string]: TriagedMessage[] }, msg) => {
    const key = msg.batch_id || "unbatched";
    if (!acc[key]) acc[key] = [];
    acc[key].push(msg);
    return acc;
  }, {});

  const sortedBatchKeys = Object.keys(batches).sort((a, b) => {
    // Sort batches by latest messages
    const aLatest = Math.max(...batches[a].map(m => new Date(m.created_at).getTime()));
    const bLatest = Math.max(...batches[b].map(m => new Date(m.created_at).getTime()));
    return bLatest - aLatest;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 antialiased flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between shadow-sm z-40 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">
            TriageStream <span className="font-normal text-slate-500">Logistics AI</span>
          </h1>
        </div>
        
        <div className="flex flex-wrap items-center gap-6 justify-center sm:justify-end">
          <div className="flex gap-4 items-center">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <span className={`w-2 h-2 rounded-full ${dbStatus?.connected ? "bg-green-500 animate-pulse" : "bg-blue-500"}`}></span> 
              Database: {dbStatus?.connected ? "Connected" : "Standalone Dev Failsafe"}
            </span>
            <span className="flex items-center gap-2 text-sm font-medium text-slate-400 italic">
              v1.4.2 Ready
            </span>
          </div>
          
          <div className="flex items-center gap-2 border-l pl-6 border-slate-200">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">R</div>
            <div className="text-sm">
              <p className="font-semibold leading-none text-slate-800">Riya Gupta</p>
              <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Lead Coordinator</p>
            </div>
          </div>
        </div>
      </header>

      {/* Slide-in Notifications */}
      {notification && (
        <div className="fixed bottom-5 right-5 sm:right-6 max-w-sm w-full bg-white border border-gray-200 rounded-xl shadow-xl p-4 z-50 flex items-start gap-3 transition-transform duration-300 transform translate-y-0 animate-fade-in-up">
          <span className={`w-3.5 h-3.5 rounded-full shrink-0 mt-1 ${
            notification.type === "success" ? "bg-emerald-500" : notification.type === "error" ? "bg-red-500" : "bg-blue-500"
          }`} />
          <div className="flex-1">
            <p className="text-xs font-semibold text-gray-900">
              {notification.type === "success" ? "Operational Update" : notification.type === "error" ? "System Delay" : "Status Alert"}
            </p>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notification.message}</p>
          </div>
        </div>
      )}

      {/* Main Content Arena */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        
        {/* Left Triage Console - 2/5 width equivalent on desktop */}
        <div className="w-full lg:w-[380px] xl:w-[420px] lg:shrink-0 flex flex-col gap-6">
          <RawInputForm onTriage={handleTriage} loading={loadingTriage} />
          
          <DbConnections 
            status={dbStatus} 
            loading={loadingStatus} 
            onRefresh={fetchDbStatus} 
          />
        </div>

        {/* Right Dashboard Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Quick Analytics Band */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Unprocessed Box</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-sans font-bold text-slate-800">{pendingCount}</span>
                <span className="text-[10px] text-slate-500 font-semibold font-sans">pending</span>
              </div>
            </div>

            <div className="bg-white border border-red-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
              <p className="text-[10px] uppercase font-bold text-red-600 tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                Critical Alerts
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-sans font-bold text-red-650">{urgentCount}</span>
                <span className="text-[10px] text-red-500 font-bold font-sans animate-pulse">active</span>
              </div>
            </div>

            <div className="bg-white border border-blue-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
              <p className="text-[10px] uppercase font-bold text-blue-700 tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Routine Checkups
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-sans font-bold text-blue-800">{routineCount}</span>
                <span className="text-[10px] text-blue-550 font-bold font-sans">waiting</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Resolved Issues</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-sans font-bold text-emerald-650">{resolvedCount}</span>
                <span className="text-[10px] text-emerald-505 font-bold font-sans">completed</span>
              </div>
            </div>
          </div>

          {/* Filtering & Layout controls to maintain modular look */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              {/* Tabs */}
              <div className="flex border border-slate-200 rounded-lg p-0.5 bg-slate-50 self-start">
                <button
                  onClick={() => setActiveTab("Pending")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${
                    activeTab === "Pending" ? "bg-white text-slate-900 shadow-sm border border-slate-200/60" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Active Inbox ({pendingCount})
                </button>
                <button
                  onClick={() => setActiveTab("Urgent")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${
                    activeTab === "Urgent" ? "bg-white text-red-600 shadow-sm border border-slate-200/60" : "text-slate-500 hover:text-red-650"
                  }`}
                >
                  Urgent ({urgentCount})
                </button>
                <button
                  onClick={() => setActiveTab("Routine")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${
                    activeTab === "Routine" ? "bg-white text-blue-600 shadow-sm border border-slate-200/60" : "text-slate-500 hover:text-blue-650"
                  }`}
                >
                  Routine ({routineCount})
                </button>
                <button
                  onClick={() => setActiveTab("Historical")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${
                    activeTab === "Historical" ? "bg-white text-slate-900 shadow-sm border border-slate-200/60" : "text-slate-500 hover:text-slate-950"
                  }`}
                >
                  History / Logs
                </button>
              </div>

              {/* View options */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">View format:</span>
                <button
                  onClick={() => setViewByBatch(true)}
                  className={`px-2.5 py-1 text-xs font-medium rounded ${
                    viewByBatch ? "bg-blue-50 text-blue-700 border border-blue-200" : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  Batch groups
                </button>
                <button
                  onClick={() => setViewByBatch(false)}
                  className={`px-2.5 py-1 text-xs font-medium rounded ${
                    !viewByBatch ? "bg-blue-50 text-blue-700 border border-blue-200" : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  Timeline list
                </button>
              </div>
            </div>

            {/* Search Input bar */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search triaged logs by sender name, raw message text, or draft Keywords..."
                className="w-full text-xs font-sans pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500 transition placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Triaged Content Output Section */}
          <div className="space-y-6 flex-1">
            {filteredMessages.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-10 text-center shadow-3xs flex flex-col items-center justify-center min-h-[300px]">
                <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-4 animate-bounce">
                  <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                </div>
                <h3 className="font-sans font-semibold text-gray-900 text-sm">
                  {searchQuery ? "No search matches found" : "Clean Slate. Standard Operations."}
                </h3>
                <p className="text-xs text-gray-500 mt-2 max-w-sm leading-relaxed mx-auto">
                  {searchQuery 
                    ? "Try adjusting your search query, or clear the search to view all results."
                    : "No unhandled messages are currently flagged in Riya's inbox. Try uploading a copy-paste log or load one of the preset morning chaos cards on the left."}
                </p>
              </div>
            ) : viewByBatch ? (
              /* Grouped by Batch Layout */
              <div className="space-y-8 animate-fade-in">
                {sortedBatchKeys.map((batchKey) => {
                  const batchItems = batches[batchKey];
                  const urgentsCount = batchItems.filter(m => m.category === "Urgent").length;
                  const localizedDate = () => {
                    try {
                      // Attempt to derive date from batch_id suffix
                      const stamp = batchKey.split("_")[1];
                      if (stamp && !isNaN(Number(stamp))) {
                        return new Date(Number(stamp)).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " - " + new Date(Number(stamp)).toLocaleDateString([], { month: "short", day: "numeric" });
                      }
                      return "";
                    } catch {
                      return "";
                    }
                  };

                  return (
                    <div key={batchKey} className="space-y-4">
                      {/* Batch Header divider */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="p-1 bg-slate-100 border border-slate-200 text-slate-700 rounded-md">
                            <Layers className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <span className="text-xs font-semibold text-slate-900 uppercase tracking-widest block sm:inline">
                              BATCH {batchKey.replace("pb_", "").substring(0, 6)}
                            </span>
                            <span className="text-[10px] text-gray-400 ml-0 sm:ml-2 font-medium">
                              ({batchItems.length} messages extracted · {localizedDate()})
                            </span>
                          </div>
                        </div>

                        {/* Batch-level controls */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {urgentsCount > 0 && (
                            <button
                              onClick={() => copyAllUrgentDrafts(batchItems)}
                              className="px-2.5 py-1 text-[10px] font-semibold bg-red-50 text-red-700 border border-red-250 rounded hover:bg-red-100 transition flex items-center gap-1"
                              title="Bulk copy all prompt replies for urgent issues"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Copy All {urgentsCount} Urgent</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleBatchAction(batchKey, "sent")}
                            className="px-2.5 py-1 text-[10px] font-semibold bg-gray-100 text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 border border-gray-250 hover:border-emerald-250 rounded transition"
                          >
                            Mark All Sent
                          </button>
                          <button
                            onClick={() => handleBatchAction(batchKey, "archived")}
                            className="px-2.5 py-1 text-[10px] font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-250 rounded transition"
                          >
                            Archive All
                          </button>
                          <button
                            onClick={() => handleBatchAction(batchKey, "delete")}
                            className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-red-50 transition"
                            title="Delete Batch"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Batch Message cards list */}
                      <div className="grid grid-cols-1 gap-4">
                        {batchItems.map((msg) => (
                          <MessageCard
                            key={msg.id}
                            message={msg}
                            onUpdate={handleUpdateMessage}
                            onDelete={handleDeleteMessage}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Chronological Timeline Layout */
              <div className="grid grid-cols-1 gap-4 animate-fade-in">
                {filteredMessages.map((msg) => (
                  <MessageCard
                    key={msg.id}
                    message={msg}
                    onUpdate={handleUpdateMessage}
                    onDelete={handleDeleteMessage}
                  />
                ))}
              </div>
            )}
          </div>

        </div>
      </main>

      {/* Footer Info line avoiding credit or telemetry clutter */}
      <footer className="bg-white border-t border-gray-100 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[11px] text-gray-500 leading-normal font-sans font-medium">
            Logistics Triage Desk · All operations configured securely on SSL Express.
          </p>
          <div className="flex items-center gap-4 text-[11px] text-gray-400">
            <span>Failsafe local JSON database enabled during missing relations</span>
            <span>Ref: PO-9012a</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
