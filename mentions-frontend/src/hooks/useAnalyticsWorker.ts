import { useCallback, useEffect, useRef, useState } from 'react'

interface WorkerTask {
  id: string
  type: string
  resolve: (value: unknown) => void
  reject: (error: Error) => void
}

export const useAnalyticsWorker = () => {
  const workerRef = useRef<Worker>()
  const tasksRef = useRef<Map<string, WorkerTask>>(new Map())
  const [isReady, setIsReady] = useState(false)
  
  useEffect(() => {
    workerRef.current = new Worker(
      new URL('../workers/analyticsWorker.ts', import.meta.url),
      { type: 'module' }
    )
    
    workerRef.current.onmessage = (e) => {
      const { data, id, error } = e.data
      const task = tasksRef.current.get(id)
      
      if (task) {
        tasksRef.current.delete(id)
        
        if (error) {
          task.reject(new Error(error))
        } else {
          task.resolve(data)
        }
      }
    }
    
    workerRef.current.onerror = (error) => {
      console.error('Analytics Worker Error:', error)
      tasksRef.current.forEach(task => {
        task.reject(new Error('Worker error'))
      })
      tasksRef.current.clear()
    }
    
    setIsReady(true)
    
    return () => {
      workerRef.current?.terminate()
      tasksRef.current.clear()
    }
  }, [])
  
  const executeTask = useCallback((type: string, data: unknown): Promise<unknown> => {
    return new Promise((resolve, reject) => {
      if (!workerRef.current || !isReady) {
        reject(new Error('Worker not ready'))
        return
      }
      
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9)
      tasksRef.current.set(id, { id, type, resolve, reject })
      
      workerRef.current.postMessage({ type, data, id })
      
      setTimeout(() => {
        const task = tasksRef.current.get(id)
        if (task) {
          tasksRef.current.delete(id)
          reject(new Error('Worker task timeout'))
        }
      }, 30000)
    })
  }, [isReady])
  
  const processTimeSeriesData = useCallback((data: unknown[]) => {
    return executeTask('PROCESS_TIME_SERIES', data)
  }, [executeTask])
  
  const calculateMetrics = useCallback((data: unknown) => {
    return executeTask('CALCULATE_METRICS', data)
  }, [executeTask])
  
  const generateInsights = useCallback((data: unknown) => {
    return executeTask('GENERATE_INSIGHTS', data)
  }, [executeTask])
  
  return {
    isReady,
    processTimeSeriesData,
    calculateMetrics,
    generateInsights
  }
}
