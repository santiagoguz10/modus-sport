import { CONFIG } from '../../config.js';
import { demo } from './demo.js';
import { nube } from './supabase.js';
export const datos = CONFIG.supabaseUrl && CONFIG.supabaseKey ? nube : demo;
