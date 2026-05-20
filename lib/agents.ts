export interface Agent {
  id: string;
  emoji: string;
  name: string;
  online: boolean;
  role: string;
  backgroundColor: string;
  gradientFrom: string;
  gradientTo: string;
  gradientColors: string;
  color: string;
  description: string;
  apiRoute: string;
}

export const KONSTRUKT_AGENTS: Agent[] = [
  {
    id: "sparkle",
    emoji: "✨",
    name: "Sparkle",
    online: false,
    role: "System",
    backgroundColor: "bg-cyan-300",
    gradientFrom: "from-cyan-400",
    gradientTo: "to-cyan-200",
    gradientColors: "#06B6D4, #A5F3FC",
    color: "#00FFC0",
    description: "Quick tips and guidance",
    apiRoute: "/api/system/sparkle",
  },
  {
    id: "ai-assistant",
    emoji: "🤖",
    name: "AI Assistant",
    online: true,
    role: "Chat Interface",
    backgroundColor: "bg-cyan-400",
    gradientFrom: "from-cyan-500",
    gradientTo: "to-cyan-300",
    gradientColors: "#06B6D4, #A5F3FC",
    color: "#00FFC0",
    description: "Talk with your AI mentor",
    apiRoute: "/api/ai/assistant",
  },
  {
    id: "design-agent",
    emoji: "🎨",
    name: "Design Agent",
    online: true,
    role: "3D Generation",
    backgroundColor: "bg-purple-400",
    gradientFrom: "from-purple-500",
    gradientTo: "to-purple-300",
    gradientColors: "#A855F7, #E9D5FF",
    color: "#C084FC",
    description: "Generate 3D models with AI",
    apiRoute: "/api/ai/generate-3d",
  },
  {
    id: "coding-agent",
    emoji: "💻",
    name: "Code Generator",
    online: true,
    role: "Engineering Prompts",
    backgroundColor: "bg-green-400",
    gradientFrom: "from-green-500",
    gradientTo: "to-green-300",
    gradientColors: "#22C55E, #DCFCE7",
    color: "#4ADE80",
    description: "Generate engineering specs",
    apiRoute: "/api/ai/prompt-generator",
  },
];
