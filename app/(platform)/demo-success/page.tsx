'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function DemoSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    // Demo data for testing the success page
    const demoData = {
      problemId: 'two-sum',
      language: 'python' as const,
      code: `def twoSum(nums, target):
    hash_map = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in hash_map:
            return [hash_map[complement], i]
        hash_map[num] = i
    return []

# Read input
input_line = input()
nums = ast.literal_eval(input_line)
target = int(input())

# Call function and print result
result = twoSum(nums, target)
print(result)`,
      executionTime: '0.002',
      memory: 15,
      testCasesPassed: 5,
      totalTestCases: 5,
      timestamp: new Date().toISOString(),
    };

    const encodedData = encodeURIComponent(JSON.stringify(demoData));
    router.push(`/success?data=${encodedData}`);
  }, [router]);

  return (
    <section className="container-apex py-24">
      <p className="label text-mist">
        Открываю пример результата
        <span className="cursor-blink ml-2 inline-block h-[2px] w-[0.8em] bg-signal align-baseline" />
      </p>
      <Button variant="outline" onClick={() => router.push('/problem')} className="mt-8">
        Лучше к задаче
      </Button>
    </section>
  );
}
