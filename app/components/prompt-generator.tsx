// app/components/prompt-generator.tsx
"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface PromptGeneratorProps {
  onPromptGenerated?: (prompt: string) => void;
}

interface ValidationResult {
  rule: string;
  passed: boolean;
}

export function PromptGenerator({ onPromptGenerated }: PromptGeneratorProps) {
  const [description, setDescription] = useState("");
  const [scale, setScale] = useState<"small" | "medium" | "large">("medium");
  const [purpose, setPurpose] = useState("STEM education");
  const [material, setMaterial] = useState("PLA+");

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string>("");
  const [validation, setValidation] = useState<{
    score: number;
    passed: boolean;
    results: ValidationResult[];
    qualityFeedback: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string>("");

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError("Please describe what you want to build");
      return;
    }

    setIsGenerating(true);
    setError("");

    try {
      const response = await fetch("/api/ai/prompt-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userDescription: description,
          armScale: scale,
          purpose,
          material,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate prompt");
      }

      const data = await response.json();

      setGeneratedPrompt(data.generatedPrompt);
      setValidation(data.validation);
      onPromptGenerated?.(data.generatedPrompt);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate prompt"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (generatedPrompt) {
    return (
      <div className="space-y-6 bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-lg p-6">
        {/* Validation Results */}
        {validation && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-primary text-white font-bold">
                PROMPT QUALITY SCORE
              </h3>
              <div className="text-2xl font-bold text-[var(--accent-intelligence)]">
                {validation.score}%
              </div>
            </div>

            <p
              className={`font-primary text-sm ${
                validation.score >= 90
                  ? "text-[var(--accent-intelligence)]"
                  : validation.score >= 75
                    ? "text-yellow-500"
                    : "text-orange-500"
              }`}
            >
              {validation.qualityFeedback}
            </p>

            {/* Validation checklist */}
            <div className="space-y-2 bg-[var(--bg-primary)] p-4 rounded-md border border-[var(--border-default)]">
              <p className="text-gray-400 font-primary text-xs mb-3">
                VALIDATION RESULTS:
              </p>
              {validation.results.map((result, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 text-xs font-primary text-gray-300"
                >
                  <div
                    className={`w-4 h-4 rounded-sm flex items-center justify-center text-white text-xs ${
                      result.passed
                        ? "bg-[var(--accent-intelligence)]"
                        : "bg-gray-600 border border-gray-500"
                    }`}
                  >
                    {result.passed && "✓"}
                  </div>
                  <span>{result.rule}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Generated Prompt */}
        <div className="space-y-3">
          <h3 className="font-primary text-white font-bold">
            GENERATED PROMPT FOR AI DESIGN STUDIO
          </h3>

          <div className="bg-[var(--bg-primary)] p-4 rounded-md border border-[var(--accent-intelligence)] max-h-96 overflow-y-auto">
            <p className="text-white font-primary text-sm leading-relaxed whitespace-pre-wrap">
              {generatedPrompt}
            </p>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[var(--accent-intelligence)] text-[var(--bg-primary)] border border-[var(--accent-intelligence)] rounded-md font-primary font-bold hover:bg-[#00FFF0] transition-colors"
          >
            {copied ? (
              <>
                <Check size={16} />
                COPIED!
              </>
            ) : (
              <>
                <Copy size={16} />
                COPY TO CLIPBOARD
              </>
            )}
          </button>
        </div>

        {/* Instructions */}
        <div className="bg-[var(--bg-primary)] p-4 rounded-md border border-[var(--border-default)] space-y-2">
          <h4 className="font-primary text-white text-sm font-bold">
            NEXT STEPS:
          </h4>
          <ol className="space-y-1 text-gray-300 font-primary text-xs">
            <li>✓ 1. Copy the prompt (button above)</li>
            <li>✓ 2. Go to "AI 3D Design Studio"</li>
            <li>✓ 3. Paste into the prompt area</li>
            <li>✓ 4. Click GENERATE</li>
            <li>✓ 5. Your engineered design will be created</li>
          </ol>
        </div>

        {/* New Prompt Button */}
        <button
          onClick={() => {
            setGeneratedPrompt("");
            setValidation(null);
            setDescription("");
          }}
          className="w-full px-4 py-2 border border-[var(--accent-intelligence)] text-[var(--accent-intelligence)] rounded-md font-primary text-sm hover:bg-[var(--accent-intelligence)] hover:text-[var(--bg-primary)] transition-colors"
        >
          GENERATE ANOTHER PROMPT
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleGenerate} className="space-y-4">
      <div>
        <label className="block text-gray-400 font-primary text-xs mb-2">
          WHAT DO YOU WANT TO BUILD?
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="E.g., A 5-axis robotic arm with a gripper for sorting objects..."
          className="w-full bg-[var(--bg-primary)] text-white border border-[var(--border-default)] rounded-md px-4 py-3 font-primary text-sm focus:outline-none focus:border-[var(--accent-intelligence)] resize-none h-24"
        />
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-gray-400 font-primary text-xs mb-2">
            ARM SCALE
          </label>
          <select
            value={scale}
            onChange={(e) => setScale(e.target.value as any)}
            className="w-full bg-[var(--bg-primary)] text-white border border-[var(--border-default)] rounded-md px-3 py-2 font-primary text-sm focus:outline-none focus:border-[var(--accent-intelligence)]"
          >
            <option value="small">Small (Micro)</option>
            <option value="medium">Medium (Standard)</option>
            <option value="large">Large (Heavy)</option>
          </select>
        </div>

        <div>
          <label className="block text-gray-400 font-primary text-xs mb-2">
            PURPOSE
          </label>
          <select
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full bg-[var(--bg-primary)] text-white border border-[var(--border-default)] rounded-md px-3 py-2 font-primary text-sm focus:outline-none focus:border-[var(--accent-intelligence)]"
          >
            <option>STEM education</option>
            <option>Competition robotics</option>
            <option>Learning project</option>
            <option>Maker hobby</option>
          </select>
        </div>

        <div>
          <label className="block text-gray-400 font-primary text-xs mb-2">
            MATERIAL
          </label>
          <select
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            className="w-full bg-[var(--bg-primary)] text-white border border-[var(--border-default)] rounded-md px-3 py-2 font-primary text-sm focus:outline-none focus:border-[var(--accent-intelligence)]"
          >
            <option>PLA+</option>
            <option>PETG</option>
            <option>ABS</option>
            <option>Nylon</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-900 bg-opacity-30 border border-red-500 text-red-300 px-4 py-3 rounded-md font-primary text-sm">
          {error}
        </div>
      )}

      {/* Generate Button */}
      <button
        type="submit"
        disabled={isGenerating || !description.trim()}
        className="w-full px-4 py-3 bg-[var(--accent-intelligence)] text-[var(--bg-primary)] border border-[var(--accent-intelligence)] rounded-md font-primary font-bold hover:bg-[#00FFF0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isGenerating ? "GENERATING..." : "GENERATE ENGINEERING PROMPT"}
      </button>
    </form>
  );
}