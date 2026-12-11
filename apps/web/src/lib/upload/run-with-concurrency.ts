export async function runWithConcurrency<T>(
  items: readonly T[],
  limit: number,
  worker: (item: T, index: number) => Promise<void>,
): Promise<void> {
  let nextIndex = 0;
  let failed = false;

  const runner = async (): Promise<void> => {
    while (!failed) {
      const index = nextIndex;
      nextIndex += 1;
      const item = items[index];
      if (index >= items.length || item === undefined) return;

      try {
        await worker(item, index);
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  };

  const runners = Array.from(
    {
      length: Math.min(limit, items.length),
    },
    runner,
  );
  await Promise.all(runners);
}
