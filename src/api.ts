import { generateCompanies } from "./data/generate";
import type { Company, SimulationMode } from "./types";

let cache: Company[] | null = null;

function allCompanies(): Company[] {
  if (cache === null) cache = generateCompanies(240);
  return cache;
}

function abortError(): DOMException {
  return new DOMException("The request was cancelled", "AbortError");
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(abortError());
      },
      { once: true },
    );
  });
}

/**
 * Stand-in for a real API call. It waits like a network request would and can
 * be told to be slow, fail, or return nothing, so every state of the interface
 * can be demonstrated without a backend.
 */
export async function fetchCompanies(mode: SimulationMode, signal?: AbortSignal): Promise<Company[]> {
  await wait(mode === "slow" ? 3000 : 500, signal);
  if (mode === "error") {
    throw new Error("The workforce data service did not respond (simulated 503). Please try again.");
  }
  if (mode === "empty") return [];
  return allCompanies();
}
