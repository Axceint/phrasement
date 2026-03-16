// Transformation chain types and utilities

export interface ChainStep {
  id: string;
  category: TransformCategory;
  action: string;
  instruction: string;
  parameters?: Record<string, string>;
  createdAt: number;
}

export type TransformCategory =
  | "quality"
  | "creative"
  | "structural"
  | "constraint";

export const CATEGORIES: Record<
  TransformCategory,
  { label: string; color: string }
> = {
  quality: {
    label: "Quality Transformation",
    color: "bg-blue-500",
  },
  creative: {
    label: "Creative Deviation",
    color: "bg-purple-500",
  },
  structural: {
    label: "Structural Manipulation",
    color: "bg-green-500",
  },
  constraint: {
    label: "Constraint-Based Rewriting",
    color: "bg-orange-500",
  },
};

export const ACTIONS: Record<
  TransformCategory,
  { action: string; instruction: string }[]
> = {
  quality: [
    {
      action: "Rewrite",
      instruction:
        "Rewrite this text to improve its quality and clarity while preserving the original meaning.",
    },
    {
      action: "Diagnose Issues",
      instruction:
        "Identify and list the issues in this text, including grammar, clarity, structure, and logic problems.",
    },
    {
      action: "Summarize Intent",
      instruction:
        "Summarize the core intent and purpose of this text in a concise statement.",
    },
    {
      action: "Explain the Fix",
      instruction:
        "Explain what changes should be made to improve this text and why.",
    },
    {
      action: "Compare Before/After",
      instruction:
        "Rewrite this text and then provide a comparison showing the original and improved versions side by side.",
    },
    {
      action: "Highlight Weaknesses",
      instruction:
        "Identify and highlight the weaknesses in this text, including unclear arguments, weak evidence, or logical fallacies.",
    },
    {
      action: "Strengthen Argument",
      instruction:
        "Strengthen the arguments in this text by adding supporting evidence, improving logic, and making claims more persuasive.",
    },
    {
      action: "Rephrase for Audience",
      instruction:
        "Rephrase this text to be more appropriate and effective for a general audience.",
    },
    {
      action: "Remove Filler",
      instruction:
        "Remove all filler words, redundant phrases, and unnecessary content from this text.",
    },
    {
      action: "Sharpen Vocabulary",
      instruction:
        "Replace weak, vague, or imprecise words with stronger, more specific, and more impactful vocabulary.",
    },
    {
      action: "Neutralize Bias",
      instruction:
        "Rewrite this text to remove any bias, making it more objective and balanced.",
    },
  ],
  creative: [
    {
      action: "Transform Style",
      instruction:
        "Transform the style of this text to be more engaging, creative, and expressive while keeping the core message.",
    },
    {
      action: "Generate Variants",
      instruction:
        "Generate 3 different variations of this text, each with a unique style and approach.",
    },
    {
      action: "Shift Perspective",
      instruction:
        "Rewrite this text from a different perspective or point of view.",
    },
    {
      action: "Change Voice",
      instruction:
        "Change the voice of this text from passive to active (or vice versa) for more impact.",
    },
  ],
  structural: [
    {
      action: "Restructure",
      instruction:
        "Restructure this text to improve its organization, flow, and logical progression.",
    },
    {
      action: "Expand",
      instruction:
        "Expand this text by adding more details, examples, and explanations while maintaining coherence.",
    },
    {
      action: "Compress",
      instruction:
        "Compress this text to be more concise without losing essential information.",
    },
    {
      action: "Extract Key Points",
      instruction:
        "Extract and list the key points and main ideas from this text.",
    },
  ],
  constraint: [
    { action: "Apply Constraint", instruction: "" }, // User will provide custom constraint
  ],
};

// Generate instruction for a step
export function generateInstruction(
  category: TransformCategory,
  action: string,
  customInstruction?: string
): string {
  if (category === "constraint" && customInstruction) {
    return `Apply this constraint to the text: ${customInstruction}`;
  }

  const categoryActions = ACTIONS[category];
  const found = categoryActions.find((a) => a.action === action);

  return found?.instruction || `${action} this text.`;
}

// Create a new chain step
export function createChainStep(
  category: TransformCategory,
  action: string,
  customInstruction?: string,
  parameters?: Record<string, string>
): ChainStep {
  return {
    id: `step-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    category,
    action,
    instruction: generateInstruction(category, action, customInstruction),
    parameters,
    createdAt: Date.now(),
  };
}

// Reorder chain steps
export function reorderChainSteps(
  steps: ChainStep[],
  fromIndex: number,
  toIndex: number
): ChainStep[] {
  const result = [...steps];
  const [removed] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, removed);
  return result;
}

// Delete a chain step
export function deleteChainStep(
  steps: ChainStep[],
  stepId: string
): ChainStep[] {
  return steps.filter((step) => step.id !== stepId);
}

// Format step for display
export function formatStepDisplay(step: ChainStep): string {
  const categoryInfo = CATEGORIES[step.category];
  return `[${categoryInfo.label}] ${step.action}`;
}
