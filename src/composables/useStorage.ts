export function useStorage<T>(key: string) {
  function read(fallback: T): T {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    try {
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  }

  function write(value: T): void {
    localStorage.setItem(key, JSON.stringify(value))
  }

  function remove(): void {
    localStorage.removeItem(key)
  }

  return { read, write, remove }
}

