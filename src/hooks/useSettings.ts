import { useState } from 'react';
import type { AppSettings } from '../types';
const defaults:AppSettings={reminders:true,reminderOffset:10,snoozeMinutes:15,defaultDuration:30,timezone:'Africa/Johannesburg',sound:'Default'};
export function useSettings(){const [settings,setSettings]=useState(defaults);return {settings,update:(patch:Partial<AppSettings>)=>setSettings(s=>({...s,...patch}))};}
