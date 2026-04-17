// electron/validator.ts
import fs from "fs";
import path from "path";
import type { WidgetConfig } from "../src/types/widget";

export interface ValidationResult {
  valid: boolean;
  error?: string;
  config?: WidgetConfig;
}

export const validateWidgetPackage = (folderPath: string): ValidationResult => {
  const configPath = path.join(folderPath, "config.json");
  if (!fs.existsSync(configPath)) {
    return { valid: false, error: "config.json not found" };
  }

  const indexPath = path.join(folderPath, "index.html");
  if (!fs.existsSync(indexPath)) {
    return { valid: false, error: "index.html not found" };
  }

  let config: WidgetConfig;
  try {
    const raw = fs.readFileSync(configPath, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return { valid: false, error: "config.json: root value must be an object" };
    }
    config = parsed as WidgetConfig;
  } catch {
    return { valid: false, error: "config.json is not valid JSON" };
  }

  if (!config.name || typeof config.name !== "string") {
    return { valid: false, error: "config.json: 'name' is required and must be a string" };
  }
  if (!config.version || typeof config.version !== "string") {
    return { valid: false, error: "config.json: 'version' is required and must be a string" };
  }
  if (!config.defaultSize || typeof config.defaultSize.width !== "number" || typeof config.defaultSize.height !== "number") {
    return { valid: false, error: "config.json: 'defaultSize' with width/height numbers is required" };
  }

  return { valid: true, config };
};
