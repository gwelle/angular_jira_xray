import { performance } from 'node:perf_hooks';

/**
 * Measures the performance of an asynchronous action and logs the elapsed time
 * @template T The return type of the asynchronous action
 * @param {string} label A label to identify the action in the log
 * @param {() => Promise<T>} action The asynchronous action to measure
 * @returns {Promise<T>} The result of the asynchronous action
 */
export async function measurePerformance<T>(label: string, action: () => Promise<T>): Promise<T> {
  const start = performance.now();
  try {
    return await action();
  } 
  finally {
    console.log(`${label} : ${(performance.now() - start).toFixed(2)} ms`);
  }
}