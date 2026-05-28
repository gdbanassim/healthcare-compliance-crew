"use client";

import { useState, useCallback } from "react";
import { api, getStreamUrl } from "@/lib/api";
import type { ScanEvent, ScanReport } from "@/types";
import toast from "react-hot-toast";

interface UseScanState {
  isLoading: boolean;
  progress: number;
  currentMessage: string;
  currentAgent: string | null;
  scanId: string | null;
  report: ScanReport | null;
  error: string | null;
}

const INITIAL_STATE: UseScanState = {
  isLoading: false,
  progress: 0,
  currentMessage: "",
  currentAgent: null,
  scanId: null,
  report: null,
  error: null,
};

export function useComplianceScan() {
  const [state, setState] = useState<UseScanState>(INITIAL_STATE);

  const reset = useCallback(() => setState(INITIAL_STATE), []);

  const startScan = useCallback(
    async (organizationName: string, timePeriod: string) => {
      reset();
      setState((s) => ({ ...s, isLoading: true, currentMessage: "Creating scan..." }));

      try {
        // 1. Create scan record
        const { data } = await api.post<{ scan_id: string }>("/scans", {
          organization_name: organizationName,
          time_period: timePeriod,
        });
        const scanId = data.scan_id;
        setState((s) => ({ ...s, scanId }));

        // 2. Connect to SSE stream via fetch (supports custom headers if needed)
        const response = await fetch(getStreamUrl(scanId), {
          headers: { Accept: "text/event-stream" },
        });

        if (!response.ok || !response.body) {
          throw new Error(`Stream failed: HTTP ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        // 3. Read SSE stream
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // SSE messages are separated by double newlines
          const parts = buffer.split("\n\n");
          buffer = parts.pop() ?? "";

          for (const part of parts) {
            const dataLine = part
              .split("\n")
              .find((l) => l.startsWith("data: "));
            if (!dataLine) continue;

            try {
              const event: ScanEvent = JSON.parse(dataLine.slice(6));

              setState((s) => ({
                ...s,
                progress: event.progress,
                currentMessage: event.message,
                currentAgent: event.agent ?? null,
              }));

              if (event.event_type === "scan_done") {
                // Fetch full report
                const { data: report } = await api.get<ScanReport>(
                  `/scans/${scanId}`
                );
                setState((s) => ({
                  ...s,
                  report,
                  isLoading: false,
                  progress: 100,
                }));
                toast.success("Compliance scan completed! 🎉");
                return;
              }

              if (event.event_type === "error") {
                throw new Error(event.message);
              }
            } catch {
              // Skip non-JSON lines
            }
          }
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "An unexpected error occurred";
        setState((s) => ({ ...s, isLoading: false, error: message }));
        toast.error(message);
      }
    },
    [reset]
  );

  return { ...state, startScan, reset };
}