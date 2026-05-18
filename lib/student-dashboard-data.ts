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
    title: "AI 3D Design",
    description: "Generate 3D models with AI",
    button: "Start Designing",
    primary: true,
  },
  {
    title: "Print Monitor",
    description: "Watch your prints live",
    button: "View Queue",
    primary: false,
  },
  {
    title: "Robot Code",
    description: "Generate robot code with AI",
    button: "Generate Code",
    primary: false,
  },
] as const;

export const stats = [
  { label: "Tokens Remaining", value: "10" },
  { label: "Models Generated", value: "0" },
  { label: "Prints Completed", value: "0" },
  { label: "Days Completed", value: "0" },
] as const;
