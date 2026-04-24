import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Network,
  Send,
  AlertCircle,
  Trophy,
  RefreshCcw,
  ChevronRight,
  TreePine,
  Layers,
  History,
  Info
} from "lucide-react";

interface Hierarchy {
  root: string;
  tree: any;
  depth?: number;
  has_cycle?: boolean;
}

interface ApiResponse {
  user_id: string;
  email_id: string;
  college_roll_number: string;
  hierarchies: Hierarchy[];
  invalid_entries: string[];
  duplicate_edges: string[];
  summary: {
    total_trees: number;
    total_cycles: number;
    largest_tree_root: string;
  };
}

export default function App() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      // Clean input: split by lines, comma, or spaces and filter empty
      const data = input
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const res = await fetch("/bfhl", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ data }),
      });

      if (!res.ok) {
        throw new Error(`API Error: ${res.status} ${res.statusText}`);
      }

      const result = await res.json();
      setResponse(result);
    } catch (err: any) {
      setError(err.message || "Failed to process request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1C1E] font-sans selection:bg-[#E2E8F0]">
      {/* Header */}
      <header className="border-b border-[#E2E8F0] bg-white sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#1A1C1E] p-2 rounded-lg text-white">
              <Network size={20} />
            </div>
            <h1 className="font-semibold tracking-tight text-lg">TierLink</h1>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-[#44474E]">
            <span className="hidden sm:inline">SRM FULL STACK CHALLENGE</span>
            <div className="h-4 w-[1px] bg-[#E2E8F0]" />
            <span className="bg-[#E2E8F0] px-2 py-1 rounded">v1.0.0</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-center gap-2 mb-4">
              <History size={16} className="text-[#44474E]" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#44474E]">Input Data</h2>
            </div>
            <p className="text-sm text-[#44474E] mb-4">
              Enter your nodes in <code className="bg-[#F1F3F4] px-1 rounded font-mono">X-&gt;Y</code> format. Separate by new lines or commas.
            </p>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='A->B, A->C, B->D'
              className="w-full h-64 bg-[#F8F9FA] border border-[#E2E8F0] rounded-xl p-4 font-mono text-sm focus:ring-2 focus:ring-[#1A1C1E] focus:border-transparent outline-none transition-all resize-none"
            />
            <button
              onClick={handleSubmit}
              disabled={loading || !input.trim()}
              className="w-full mt-4 bg-[#1A1C1E] text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-[#2C2E33] disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              {loading ? <RefreshCcw className="animate-spin" size={18} /> : <Send size={18} />}
              {loading ? "Processing..." : "Submit Nodes"}
            </button>
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-600 text-sm"
              >
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </motion.div>
            )}
          </motion.div>

          {/* Guidelines / Info */}
          <div className="bg-[#E2E8F0]/30 rounded-2xl p-6 border border-dashed border-[#E2E8F0]">
            <div className="flex items-center gap-2 mb-3 text-[#44474E]">
              <Info size={16} />
              <h3 className="text-xs font-bold uppercase tracking-widest">Processing Rules</h3>
            </div>
            <ul className="space-y-2 text-xs text-[#5E6268] leading-relaxed">
              <li className="flex gap-2">
                <span className="text-[#1A1C1E] font-bold">•</span>
                <span>Nodes must be single uppercase letters (A-Z).</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#1A1C1E] font-bold">•</span>
                <span>Self-loops and multiple parents are automatically filtered.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#1A1C1E] font-bold">•</span>
                <span>The first encountered parent for any child is preserved.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-7 space-y-8">
          <AnimatePresence mode="wait">
            {response ? (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Identity & Summary Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-3 text-[#44474E]">
                      <Trophy size={16} />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Collector Info</span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs text-[#5E6268]">User ID</div>
                      <div className="text-sm font-mono font-bold tracking-tight">{response.user_id}</div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-[#F1F3F4] flex justify-between gap-4">
                      <div className="space-y-0.5">
                        <div className="text-[10px] text-[#5E6268] uppercase font-bold tracking-wider">Email</div>
                        <div className="text-xs truncate max-w-[120px]">{response.email_id}</div>
                      </div>
                      <div className="space-y-0.5 text-right">
                        <div className="text-[10px] text-[#5E6268] uppercase font-bold tracking-wider">Roll No</div>
                        <div className="text-xs">{response.college_roll_number}</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#1A1C1E] text-white rounded-2xl p-5 shadow-lg shadow-gray-200">
                    <div className="flex items-center gap-2 mb-3 opacity-60">
                      <Layers size={16} />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Summary</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[28px] font-light leading-none">{response.summary.total_trees}</div>
                        <div className="text-[10px] uppercase font-bold tracking-widest mt-1 opacity-60">Trees</div>
                      </div>
                      <div>
                        <div className="text-[28px] font-light leading-none">{response.summary.total_cycles}</div>
                        <div className="text-[10px] uppercase font-bold tracking-widest mt-1 opacity-60">Cycles</div>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <div className="text-[10px] opacity-60 uppercase font-bold tracking-widest">Largest Root</div>
                      <div className="text-sm font-mono mt-1 flex items-center gap-2">
                        <TreePine size={14} className="text-emerald-400" />
                        {response.summary.largest_tree_root || "N/A"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hierarchies */}
                <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#F8F9FA] flex justify-between items-center">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#44474E]">Hierarchies Detected</h3>
                    <span className="text-[10px] bg-[#1A1C1E] text-white px-2 py-0.5 rounded-full">
                      {response.hierarchies.length} TOTAL
                    </span>
                  </div>
                  <div className="p-6">
                    {response.hierarchies.length > 0 ? (
                      <div className="space-y-6">
                        {response.hierarchies.map((h, idx) => (
                          <div key={idx} className="group">
                            <div className="flex items-center gap-3 mb-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm ${h.has_cycle ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                {h.root}
                              </div>
                              <div className="flex-1">
                                <div className="text-xs font-bold flex items-center gap-2">
                                  Root: {h.root}
                                  {h.has_cycle && (
                                    <span className="bg-red-50 text-red-600 px-1.5 py-0.5 rounded text-[10px] border border-red-100 italic uppercase">Cycle</span>
                                  )}
                                  {h.depth && (
                                    <span className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-[10px] border border-blue-100">Depth: {h.depth}</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {!h.has_cycle && h.tree && (
                              <div className="ml-4 pl-4 border-l-2 border-[#E2E8F0] space-y-2">
                                <RecursiveTree data={h.tree[h.root] || {}} />
                              </div>
                            )}

                            {idx < response.hierarchies.length - 1 && <div className="mt-6 border-b border-[#F1F3F4]" />}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10 text-[#5E6268] text-sm italic">
                        No hierarchies processed. Enter valid data to begin.
                      </div>
                    )}
                  </div>
                </div>

                {/* Issues (Invalid / Duplicates) */}
                {(response.invalid_entries.length > 0 || response.duplicate_edges.length > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {response.invalid_entries.length > 0 && (
                      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-red-500 mb-3 flex items-center gap-2">
                          <AlertCircle size={12} /> Invalid Entries
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {response.invalid_entries.map((item, idx) => (
                            <span key={idx} className="bg-red-50 text-red-600 px-2 py-1 rounded-md text-[10px] font-mono border border-red-100">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {response.duplicate_edges.length > 0 && (
                      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-3 flex items-center gap-2">
                          <RefreshCcw size={12} /> Duplicate Edges
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {response.duplicate_edges.map((item, idx) => (
                            <span key={idx} className="bg-amber-50 text-amber-600 px-2 py-1 rounded-md text-[10px] font-mono border border-amber-100">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white border border-[#E2E8F0] border-dashed rounded-2xl h-full min-h-[400px] flex flex-col items-center justify-center text-center p-12"
              >
                <div className="w-16 h-16 bg-[#F1F3F4] rounded-2xl flex items-center justify-center text-[#44474E] mb-6">
                  <Network size={32} strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-semibold tracking-tight mb-2">No Results Yet</h3>
                <p className="text-[#5E6268] text-sm max-w-xs">
                  Enter your tree data in the input section and click submit to analyze hierarchical structures.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] mt-auto py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[#5E6268] text-xs">
          <p>© 2026 @itzzSVR-tech</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-[#1A1C1E] transition-colors uppercase font-bold tracking-wider">Source</a>
            <a href="#" className="hover:text-[#1A1C1E] transition-colors uppercase font-bold tracking-wider">Docs</a>
            <a href="#" className="hover:text-[#1A1C1E] transition-colors uppercase font-bold tracking-wider">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function RecursiveTree({ data }: { data: any }) {
  const keys = Object.keys(data);

  if (keys.length === 0) return null;

  return (
    <ul className="space-y-4">
      {keys.map((key) => (
        <li key={key} className="relative">
          <div className="flex items-center gap-2 group/node">
            <ChevronRight size={12} className="text-[#E2E8F0] group-hover/node:text-[#1A1C1E] transition-colors" />
            <div className="flex items-center gap-2 bg-[#F1F3F4] group-hover/node:bg-white border border-transparent group-hover/node:border-[#E2E8F0] px-2 py-1 rounded transition-all">
              <span className="font-mono text-xs font-bold text-[#1A1C1E]">{key}</span>
            </div>
            {Object.keys(data[key]).length > 0 && (
              <div className="h-[1px] w-4 bg-[#E2E8F0]" />
            )}
          </div>
          {Object.keys(data[key]).length > 0 && (
            <div className="ml-[10px] pl-4 border-l border-[#E2E8F0] mt-2 ">
              <RecursiveTree data={data[key]} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
