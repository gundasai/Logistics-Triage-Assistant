export interface TriagedMessage {
  id: string | number;
  created_at: string;
  sender: string;
  original_text: string;
  category: "Urgent" | "Routine";
  draft_reply: string;
  status: "Pending" | "Sent" | "Archived";
  batch_id: string;
  notes?: string;
  local?: boolean;
}

export interface DbStatus {
  connected: boolean;
  tableExists: boolean;
  error?: string;
  supabaseUrl?: string;
  sqlSetup?: string;
}
