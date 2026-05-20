export type ModuleStatus = "locked" | "unlocked" | "completed";

export type TrainingModule = {
  day: number;
  title: string;
  status: ModuleStatus;
};

export const trainingModules: TrainingModule[] = [
  { day: 1, title: "Orientation & Safety", status: "unlocked" },
  { day: 2, title: "Prompt Engineering", status: "locked" },
  { day: 3, title: "First Print Project", status: "locked" },
  { day: 4, title: "Robotics Introduction", status: "locked" },
  { day: 5, title: "AI Robotic Arm Design", status: "locked" },
  { day: 6, title: "Printing Robotic Parts", status: "locked" },
  { day: 7, title: "Assembly Base", status: "locked" },
  { day: 8, title: "Arm Assembly", status: "locked" },
  { day: 9, title: "AI Code Generation", status: "locked" },
  { day: 10, title: "Final Showcase", status: "locked" },
];

export const quickActions = [
  {
    title: "AI 3D DESIGN",
    description: "Generate 3D models with AI",
    meta: "10 TOKENS",
    button: "START DESIGNING →",
    primary: true,
    href: "/student/ai-design",
  },
  {
    title: "AI ASSISTANT",
    description: "Learning guide and prompt engineering",
    meta: null,
    button: "OPEN ASSISTANT →",
    primary: false,
    href: "/student/ai-assistant",
  },
  {
    title: "PRINT MONITOR",
    description: "Watch your prints live",
    meta: null,
    button: "VIEW QUEUE →",
    primary: false,
  },
] as const;

export const stats = [
  { label: "TOKENS REMAINING", value: "10" },
  { label: "MODELS GENERATED", value: "0" },
  { label: "PRINTS COMPLETED", value: "0" },
  { label: "DAYS COMPLETED", value: "0" },
] as const;
