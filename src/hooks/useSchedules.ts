import { useCallback, useEffect, useState } from 'react';
import type { Schedule } from '../types';
import { scheduleService } from '../services/scheduleService';
export function useSchedules() { const [schedules,setSchedules]=useState<Schedule[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState<string|null>(null); const refresh=useCallback(async()=>{try{setError(null);setSchedules(await scheduleService.list());}catch(e){setError(e instanceof Error?e.message:'Could not load schedules');}finally{setLoading(false);}},[]); useEffect(()=>{void refresh();},[refresh]); const save=async(s:Schedule)=>{await scheduleService.save(s);await refresh();}; return {schedules,loading,error,refresh,save}; }
