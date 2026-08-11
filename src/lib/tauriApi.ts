import { invoke } from "@tauri-apps/api/core";
import type { NamecardEntry } from "../types/namecard";

export function readNamecards(): Promise<NamecardEntry[]> {
  return invoke<NamecardEntry[]>("read_namecards");
}

export function readImage(path: string): Promise<string> {
  return invoke<string>("read_image", { path });
}
