const MESHY_API_BASE = "https://api.meshy.ai/openapi/v2";

export type MeshyTaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELED";

export type MeshyTask = {
  id: string;
  status: MeshyTaskStatus;
  model_urls?: {
    stl?: string;
    glb?: string;
    obj?: string;
    fbx?: string;
  };
  task_error?: { message?: string };
};

function getMeshyApiKey() {
  const key = process.env.NEXT_PUBLIC_MESHY_API_KEY;
  if (!key) {
    throw new Error("Missing NEXT_PUBLIC_MESHY_API_KEY");
  }
  return key;
}

function meshyHeaders() {
  return {
    Authorization: `Bearer ${getMeshyApiKey()}`,
    "Content-Type": "application/json",
  };
}

export async function createTextTo3dTask(prompt: string) {
  const response = await fetch(`${MESHY_API_BASE}/text-to-3d`, {
    method: "POST",
    headers: meshyHeaders(),
    body: JSON.stringify({
      mode: "preview",
      prompt,
      target_formats: ["stl", "glb"],
    }),
  });

  const payload = (await response.json()) as {
    result?: string;
    message?: string;
  };

  if (!response.ok) {
    throw new Error(payload.message ?? `Meshy API error (${response.status})`);
  }

  if (!payload.result) {
    throw new Error("Meshy did not return a task id");
  }

  return payload.result;
}

export async function getTextTo3dTask(taskId: string): Promise<MeshyTask> {
  const response = await fetch(`${MESHY_API_BASE}/text-to-3d/${taskId}`, {
    headers: meshyHeaders(),
    cache: "no-store",
  });

  const payload = (await response.json()) as MeshyTask & { message?: string };

  if (!response.ok) {
    throw new Error(payload.message ?? `Meshy API error (${response.status})`);
  }

  return payload;
}

export function getModelUrlFromTask(task: MeshyTask) {
  return (
    task.model_urls?.stl ??
    task.model_urls?.glb ??
    task.model_urls?.obj ??
    null
  );
}

export async function pollTextTo3dTask(
  taskId: string,
  options: { maxAttempts?: number; intervalMs?: number } = {},
) {
  const maxAttempts = options.maxAttempts ?? 30;
  const intervalMs = options.intervalMs ?? 3000;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const task = await getTextTo3dTask(taskId);

    if (task.status === "SUCCEEDED") {
      const modelUrl = getModelUrlFromTask(task);
      if (!modelUrl) {
        throw new Error("Meshy task succeeded but no model URL was returned");
      }
      return { task, modelUrl };
    }

    if (task.status === "FAILED" || task.status === "CANCELED") {
      throw new Error(
        task.task_error?.message ?? "Meshy generation failed",
      );
    }

    if (attempt < maxAttempts - 1) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  throw new Error("Generation timed out. Try again.");
}
