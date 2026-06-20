import React, { useState } from "react";
import { Sparkles, Trash2, ArrowRight } from "lucide-react";

interface RawInputFormProps {
  onTriage: (text: string) => void;
  loading: boolean;
}

const SAMPLE_X = `[08:14] +1 (555) 902-8811 (Jose - Rig 11): Riya! Rig 11 left front tire just blew out on I-80 near Mile 94. We are stuck on the hard shoulder, high speed lanes. I missed the 8:30 drop appointment for terminal B. I need roadside assistance on the double.

FROM: sarah.freightlane@vendorlogistics.com
TO: Riya Gunda <riya@hublogistics.co>
SUBJECT: BOL REQUIRED - DRIVER DEPARTURE BLOCKED
Hi Riya, Keith is parked at bay 12 with full container. Paperwork was resolved but he CANNOT leave the yard without your authorized digital BOL signature on our warehouse portal. Please sign ASAP. He's already 30 minutes late.

James (Dispatch Center 10:05 AM): Just finished loading Rig 14. Contain #90128. Drivers rolling out. ETA to Dallas is 15:30. Paperwork is clean, signed POD left with terminal supervisor. Cheers.

09:44 AM - Dave (North Route): Riya, quick heads up, forklift broke down at North Terminal load zone. They missed my slot, I'm waiting in a 2-hour queue now. This will delay Seattle delivery schedule by at least half the day. Should we reschedule the afternoon route?

+1 (555) 341-9988: Hey Riya, thanks for the quick help yesterday with the gate code! Terminal looks quiet today. No issues. Have a nice Friday!

08:55 AM: Driver Sarah - Container C23 confirmed handoff to customer signoff complete. Paperwork was left at physical drop box #2. Rig is available for next container assignment!`;

const SAMPLE_Y = `[07:11 AM] Dispatcher Frank: Status on Rig 04: driver had to pull over due to severe flashing transmission warning light on Highway 101. Flatbed requested for tow. Route canceled.
[07:33 AM] Frank: Update on Rig 04, dispatcher Jose is trying to see if we can transfer the container load to the backup tractor Rig 02. Need approvals.

08:22 AM - Driver Mike: Rig 08 rolling. Container #45112 dropoff complete. Signed receiver paper is uploaded to drive folder. Thanks!

Email from: customerservice@freightbuilders.com
Hey hub team... Rig 07 arrived at our warehouse gate but gatekeeper says the manifest lists the wrong PO reference number. Keith is blocked at the fence and security won't let him inside. Please call custom service or revise BOL PO number to match #90112 and resend to Keith or he will miss the day.

09:12 AM: +1 (555) 554-0012: Confirming pickup docket #5449 completed at Seattle Terminal 3. Safe journey. ETA Seattle gate is 12:50.`;


export default function RawInputForm({ onTriage, loading }: RawInputFormProps) {
  const [rawText, setRawText] = useState("");

  const handleLoadSample = (sample: string) => {
    setRawText(sample);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) return;
    onTriage(rawText);
  };

  const handleClear = () => {
    setRawText("");
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
        <div>
          <h2 className="font-sans font-semibold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
            Input Buffer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dump chaotic WhatsApp copy-pastes, transcripts, or email clips.
          </p>
        </div>
        {rawText && (
          <button 
            type="button" 
            onClick={handleClear} 
            className="text-xs text-blue-600 font-medium hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2 mb-3">
        <label className="text-xs font-semibold text-slate-700">Pre-seeded Test Scenarios:</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleLoadSample(SAMPLE_X)}
            className="px-3 py-1.5 text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md border border-blue-200 transition"
          >
            📋 Morning Chaos (Breakdowns & BOLs)
          </button>
          <button
            type="button"
            onClick={() => handleLoadSample(SAMPLE_Y)}
            className="px-3 py-1.5 text-xs font-medium bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-md border border-amber-200 transition"
          >
            📋 Security Blocks & Gate Issues
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Example copy-paste:
+1 (555) 902-1111: rig 03 broke down on I-80 mile 12. tire blew.
sarah@freight: Keith cannot leave without Digital BOL signed check bay 11...
Drop-off container #8932 done James..."
            rows={14}
            className="w-full text-sm font-mono text-slate-600 bg-slate-50/40 border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition placeholder:text-slate-300 font-normal leading-relaxed"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !rawText.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-lg shadow-blue-200 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Processing Batch via Gemini...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Process Batch</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
