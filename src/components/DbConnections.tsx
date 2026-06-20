import React, { useState } from "react";
import { Database, BrainCircuit, FileCode, CheckCircle2, AlertTriangle, Copy, Check } from "lucide-react";
import { DbStatus } from "../types";

interface DbConnectionsProps {
  status: DbStatus | null;
  loading: boolean;
  onRefresh: () => void;
}

export default function DbConnections({ status, loading, onRefresh }: DbConnectionsProps) {
  const [copied, setCopied] = useState(false);

  const copySql = () => {
    if (status?.sqlSetup) {
      navigator.clipboard.writeText(status.sqlSetup);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-sans font-semibold text-slate-800 flex items-center gap-2 text-sm uppercase tracking-wider">
            <LayersIcon className="w-4 h-4 text-slate-500" />
            Integrations & Config
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Visual status of active cloud pipelines and database states.
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 self-start sm:self-center disabled:opacity-50"
        >
          <svg
            className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 4.75"
            />
          </svg>
          Check Synced DB Status
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {/* Gemini status */}
        <div className="flex items-start gap-3 p-3 bg-slate-50/70 border border-slate-200 rounded-lg">
          <div className="p-2 bg-blue-105 bg-blue-100 text-blue-700 rounded-md mt-0.5">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Gemini 3.5 Flash Parser</span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                ● ACTIVE
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              Processes raw messy communications. Converts WhatsApp/Email lines into structured cards.
            </p>
          </div>
        </div>

        {/* Supabase status */}
        <div className="flex items-start gap-3 p-3 bg-slate-50/70 border border-slate-200 rounded-lg">
          <div className="p-2 bg-slate-200 text-slate-700 rounded-md mt-0.5">
            <Database className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-700">Supabase Cloud SQL</span>
              {status?.connected && status?.tableExists ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  CONNECTED
                </span>
              ) : status?.connected ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  TABLE MISSING (FALLBACK)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-105">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  STANDALONE DEV FAILSAFE
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed truncate font-mono">
              {status?.supabaseUrl || "https://hcmqfkjgptisrsirzkkg.supabase.co"}
            </p>
            {!status?.tableExists && (
              <p className="text-[10px] text-amber-600 font-medium mt-1">
                Failsafe memory active. Triage saves will cache locally automatically.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* SQL Setup Instruction if Table is Missing */}
      {status && !status.tableExists && (
        <div className="mt-5 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-xs font-semibold text-orange-850">
                Supabase Table "triaged_messages" Not Initialized Yet
              </h4>
              <p className="text-xs text-orange-700 mt-1 leading-relaxed">
                Riya, because you provided new Supabase credentials, the table needs to exist in your database project. 
                Our backend handles this by <strong>switching to a localized JSON storage fallback automatically</strong> so you can 
                instantly test the triage right now. To fully connect Supabase, copy the SQL below and paste it in your 
                <a 
                  href="https://supabase.com" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="font-semibold text-blue-600 underline mx-1 inline-flex items-center gap-0.5"
                >
                  Supabase Dashboard &gt; SQL Editor
                </a>:
              </p>
              
              <div className="relative mt-3">
                <pre className="text-[10px] font-mono bg-slate-900 text-slate-100 p-3 rounded-md overflow-x-auto max-h-40 border border-slate-800 leading-normal">
                  {status.sqlSetup}
                </pre>
                <button
                  onClick={copySql}
                  className="absolute top-2 right-2 p-1.5 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 rounded-md border border-slate-700 transition"
                  title="Copy SQL script"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LayersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={props.className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.429 9.75L2.25 12l4.179 2.25m11.142 0L21.75 12l-4.179-2.25M12 5.25L16.179 7.5 12 9.75 7.821 7.5 12 5.25zm0 9l4.179 2.25L12 18.75l-4.179-2.25L12 14.25z"
      />
    </svg>
  );
}
