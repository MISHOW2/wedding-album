// The rest of the app only talks to `api`.
// To move away from Google Drive later, write a new service with the same
// two functions: loadAlbum() and upload(file, categoryId, onProgress).
import { CONFIG } from "../config.js";
import { driveService } from "./driveService.js";
import { demoService } from "./demoService.js";

export const api = CONFIG.API_URL ? driveService : demoService;
