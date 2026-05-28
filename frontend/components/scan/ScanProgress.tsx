import { Loader2 } from "lucide-react";

interface ScanProgressProps {
  progress: number;
  message: string;
  activeAgent: string | null;
}

export default function ScanProgress({ progress, message, activeAgent }: ScanProgressProps) {
  return (
    <div className="bg-white rounded-2xl shadow p-8 text-center max-w-lg mx-auto mt-8">
      <div className="flex justify-center mb-6">
        <div className="relative">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              className="text-gray-100"
              strokeWidth="8"
              stroke="currentColor"
              fill="transparent"
              r="40"
              cx="48"
              cy="48"
            />
            <circle
              className="text-blue-600 transition-all duration-500 ease-out"
              strokeWidth="8"
              strokeDasharray={40 * 2 * Math.PI}
              strokeDashoffset={40 * 2 * Math.PI - (progress / 100) * 40 * 2 * Math.PI}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r="40"
              cx="48"
              cy="48"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-gray-800">{Math.round(progress)}%</span>
          </div>
        </div>
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {activeAgent ? `Agent: ${activeAgent}` : "Initializing Scan..."}
      </h3>
      
      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
        <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
        <p>{message || "Please wait while we gather data..."}</p>
      </div>
    </div>
  );
}
