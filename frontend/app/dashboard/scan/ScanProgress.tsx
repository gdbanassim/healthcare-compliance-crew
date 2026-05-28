"use client";

const AGENTS = [
  { name: "Regulation Monitor Agent", icon: "🔍", threshold: 10 },
  { name: "Impact Assessment Agent",  icon: "📊", threshold: 35 },
  { name: "Policy Writer Agent",      icon: "📝", threshold: 60 },
  { name: "QA Review Agent",          icon: "✅", threshold: 85 },
];

interface Props {
  progress: number;
  message: string;
  activeAgent: string | null;
}

export default function ScanProgress({ progress, message, activeAgent }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow p-6 space-y-6 animate-in fade-in">
      {/* Bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm font-semibold text-gray-700">Running Compliance Scan</p>
          <span className="text-sm font-bold text-blue-600">{progress}%</span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2 animate-pulse">{message}</p>
      </div>

      {/* Agent Steps */}
      <div className="space-y-2.5">
        {AGENTS.map(({ name, icon, threshold }) => {
          const isActive = activeAgent === name;
          const isDone   = progress > threshold && !isActive;

          return (
            <div
              key={name}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl border transition-all
                ${isActive ? "bg-blue-50 border-blue-200"
                  : isDone  ? "bg-green-50 border-green-200"
                  :           "bg-gray-50 border-gray-100"}
              `}
            >
              <span className="text-lg">{icon}</span>
              <p className={`text-sm font-medium flex-1 ${
                isActive ? "text-blue-700" : isDone ? "text-green-700" : "text-gray-400"
              }`}>
                {name}
              </p>
              {isActive && (
                <svg className="animate-spin h-4 w-4 text-blue-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              )}
              {isDone && <span className="text-green-500 font-bold text-sm">✓</span>}
              {!isActive && !isDone && (
                <span className="w-4 h-4 rounded-full border-2 border-gray-300 inline-block" />
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-center text-gray-400">
        This may take 2–5 minutes depending on the AI model.
      </p>
    </div>
  );
}