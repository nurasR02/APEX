/**
 * Answers and hidden test cases. SERVER ONLY — never import this from a file
 * marked 'use client', or the whole thing ships in the browser bundle.
 */
import type { SupportedLanguage } from './judge0';

export interface TestCase {
  input: string;
  expectedOutput: string;
}

type Secret = {
  idealSolution: Record<SupportedLanguage, string>;
  testCases: TestCase[];
};

const SECRETS: Record<string, Secret> = {
  "sleep-in": {
    "idealSolution": {
      "python": "def sleep_in(weekday, vacation):\n    return not weekday or vacation",
      "javascript": "function sleepIn(weekday, vacation) {\n    return !weekday || vacation;\n}",
      "java": "public static boolean sleepIn(boolean weekday, boolean vacation) {\n    return !weekday || vacation;\n}",
      "cpp": "bool sleepIn(bool weekday, bool vacation) {\n    return !weekday || vacation;\n}"
    },
    "testCases": [
      {
        "input": "False\nFalse",
        "expectedOutput": "True"
      },
      {
        "input": "True\nFalse",
        "expectedOutput": "False"
      },
      {
        "input": "False\nTrue",
        "expectedOutput": "True"
      },
      {
        "input": "True\nTrue",
        "expectedOutput": "True"
      }
    ]
  },
  "monkey-trouble": {
    "idealSolution": {
      "python": "def monkey_trouble(a_smile, b_smile):\n    return a_smile == b_smile",
      "javascript": "function monkeyTrouble(aSmile, bSmile) {\n    return aSmile === bSmile;\n}",
      "java": "public static boolean monkeyTrouble(boolean aSmile, boolean bSmile) {\n    return aSmile == bSmile;\n}",
      "cpp": "bool monkeyTrouble(bool aSmile, bool bSmile) {\n    return aSmile == bSmile;\n}"
    },
    "testCases": [
      {
        "input": "True\nTrue",
        "expectedOutput": "True"
      },
      {
        "input": "False\nFalse",
        "expectedOutput": "True"
      },
      {
        "input": "True\nFalse",
        "expectedOutput": "False"
      },
      {
        "input": "False\nTrue",
        "expectedOutput": "False"
      }
    ]
  },
  "sum-double": {
    "idealSolution": {
      "python": "def sum_double(a, b):\n    return a + b if a != b else 2 * (a + b)",
      "javascript": "function sumDouble(a, b) {\n    return a === b ? 2 * (a + b) : a + b;\n}",
      "java": "public static int sumDouble(int a, int b) {\n    return a == b ? 2 * (a + b) : a + b;\n}",
      "cpp": "int sumDouble(int a, int b) {\n    return a == b ? 2 * (a + b) : a + b;\n}"
    },
    "testCases": [
      {
        "input": "1\n2",
        "expectedOutput": "3"
      },
      {
        "input": "3\n2",
        "expectedOutput": "5"
      },
      {
        "input": "2\n2",
        "expectedOutput": "8"
      },
      {
        "input": "-1\n0",
        "expectedOutput": "-1"
      },
      {
        "input": "3\n3",
        "expectedOutput": "12"
      }
    ]
  },
  "diff21": {
    "idealSolution": {
      "python": "def diff21(n):\n    return abs(n - 21) if n <= 21 else 2 * abs(n - 21)",
      "javascript": "function diff21(n) {\n    return n <= 21 ? Math.abs(n - 21) : 2 * Math.abs(n - 21);\n}",
      "java": "public static int diff21(int n) {\n    return n <= 21 ? Math.abs(n - 21) : 2 * Math.abs(n - 21);\n}",
      "cpp": "int diff21(int n) {\n    return n <= 21 ? abs(n - 21) : 2 * abs(n - 21);\n}"
    },
    "testCases": [
      {
        "input": "19",
        "expectedOutput": "2"
      },
      {
        "input": "10",
        "expectedOutput": "11"
      },
      {
        "input": "21",
        "expectedOutput": "0"
      },
      {
        "input": "22",
        "expectedOutput": "2"
      },
      {
        "input": "25",
        "expectedOutput": "8"
      },
      {
        "input": "30",
        "expectedOutput": "18"
      }
    ]
  },
  "parrot-trouble": {
    "idealSolution": {
      "python": "def parrot_trouble(talking, hour):\n    return talking and (hour < 7 or hour > 20)",
      "javascript": "function parrotTrouble(talking, hour) {\n    return talking && (hour < 7 || hour > 20);\n}",
      "java": "public static boolean parrotTrouble(boolean talking, int hour) {\n    return talking && (hour < 7 || hour > 20);\n}",
      "cpp": "bool parrotTrouble(bool talking, int hour) {\n    return talking && (hour < 7 || hour > 20);\n}"
    },
    "testCases": [
      {
        "input": "True\n6",
        "expectedOutput": "True"
      },
      {
        "input": "True\n7",
        "expectedOutput": "False"
      },
      {
        "input": "False\n6",
        "expectedOutput": "False"
      },
      {
        "input": "True\n21",
        "expectedOutput": "True"
      },
      {
        "input": "False\n21",
        "expectedOutput": "False"
      },
      {
        "input": "True\n23",
        "expectedOutput": "True"
      },
      {
        "input": "True\n20",
        "expectedOutput": "False"
      }
    ]
  },
  "string-times": {
    "idealSolution": {
      "python": "def string_times(str, n):\n    return str * n",
      "javascript": "function stringTimes(str, n) {\n    return str.repeat(n);\n}",
      "java": "public static String stringTimes(String str, int n) {\n    return str.repeat(n);\n}",
      "cpp": "string stringTimes(string str, int n) {\n    string result = \"\";\n    for (int i = 0; i < n; i++) {\n        result += str;\n    }\n    return result;\n}"
    },
    "testCases": [
      {
        "input": "Hi\n3",
        "expectedOutput": "HiHiHi"
      },
      {
        "input": "Hi\n1",
        "expectedOutput": "Hi"
      },
      {
        "input": "Hi\n0",
        "expectedOutput": ""
      }
    ]
  },
  "front-times": {
    "idealSolution": {
      "python": "def front_times(str, n):\n    front_len = 3 if len(str) >= 3 else len(str)\n    front = str[:front_len]\n    return front * n",
      "javascript": "function frontTimes(str, n) {\n    const frontLen = str.length >= 3 ? 3 : str.length;\n    const front = str.substring(0, frontLen);\n    return front.repeat(n);\n}",
      "java": "public static String frontTimes(String str, int n) {\n    int frontLen = str.length() >= 3 ? 3 : str.length();\n    String front = str.substring(0, frontLen);\n    return front.repeat(n);\n}",
      "cpp": "string frontTimes(string str, int n) {\n    int frontLen = str.length() >= 3 ? 3 : str.length();\n    string front = str.substr(0, frontLen);\n    string result = \"\";\n    for (int i = 0; i < n; i++) {\n        result += front;\n    }\n    return result;\n}"
    },
    "testCases": [
      {
        "input": "Chocolate\n2",
        "expectedOutput": "ChoCho"
      },
      {
        "input": "Chocolate\n3",
        "expectedOutput": "ChoChoCho"
      },
      {
        "input": "Abc\n3",
        "expectedOutput": "AbcAbcAbc"
      },
      {
        "input": "Hi\n4",
        "expectedOutput": "HiHiHiHi"
      }
    ]
  },
  "array-123": {
    "idealSolution": {
      "python": "def array123(nums):\n    for i in range(len(nums) - 2):\n        if nums[i] == 1 and nums[i+1] == 2 and nums[i+2] == 3:\n            return True\n    return False",
      "javascript": "function array123(nums) {\n    for (let i = 0; i < nums.length - 2; i++) {\n        if (nums[i] === 1 && nums[i+1] === 2 && nums[i+2] === 3) {\n            return true;\n        }\n    }\n    return false;\n}",
      "java": "public static boolean array123(int[] nums) {\n    for (int i = 0; i < nums.length - 2; i++) {\n        if (nums[i] == 1 && nums[i+1] == 2 && nums[i+2] == 3) {\n            return true;\n        }\n    }\n    return false;\n}",
      "cpp": "bool array123(vector<int>& nums) {\n    for (int i = 0; i < nums.size() - 2; i++) {\n        if (nums[i] == 1 && nums[i+1] == 2 && nums[i+2] == 3) {\n            return true;\n        }\n    }\n    return false;\n}"
    },
    "testCases": [
      {
        "input": "1 1 2 3 1",
        "expectedOutput": "True"
      },
      {
        "input": "1 1 2 4 1",
        "expectedOutput": "False"
      },
      {
        "input": "1 1 2 1 2 3",
        "expectedOutput": "True"
      },
      {
        "input": "3 2 1 2 3",
        "expectedOutput": "True"
      }
    ]
  },
  "same-first-last": {
    "idealSolution": {
      "python": "def same_first_last(nums):\n    return len(nums) >= 1 and nums[0] == nums[-1]",
      "javascript": "function sameFirstLast(nums) {\n    return nums.length >= 1 && nums[0] === nums[nums.length - 1];\n}",
      "java": "public static boolean sameFirstLast(int[] nums) {\n    return nums.length >= 1 && nums[0] == nums[nums.length - 1];\n}",
      "cpp": "bool sameFirstLast(vector<int>& nums) {\n    return nums.size() >= 1 && nums[0] == nums[nums.size() - 1];\n}"
    },
    "testCases": [
      {
        "input": "1 2 3 1",
        "expectedOutput": "True"
      },
      {
        "input": "1 2 3",
        "expectedOutput": "False"
      },
      {
        "input": "7",
        "expectedOutput": "True"
      },
      {
        "input": "5 5 5 5",
        "expectedOutput": "True"
      }
    ]
  },
  "two-sum": {
    "idealSolution": {
      "python": "def twoSum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []",
      "javascript": "function twoSum(nums, target) {\n    const seen = {};\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (complement in seen) {\n            return [seen[complement], i];\n        }\n        seen[nums[i]] = i;\n    }\n    return [];\n}",
      "java": "public static int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n        int complement = target - nums[i];\n        if (seen.containsKey(complement)) {\n            return new int[]{seen.get(complement), i};\n        }\n        seen.put(nums[i], i);\n    }\n    return new int[0];\n}",
      "cpp": "vector<int> twoSum(vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < nums.size(); i++) {\n        int complement = target - nums[i];\n        if (seen.find(complement) != seen.end()) {\n            return {seen[complement], i};\n        }\n        seen[nums[i]] = i;\n    }\n    return {};\n}"
    },
    "testCases": [
      {
        "input": "[2, 7, 11, 15]\n9",
        "expectedOutput": "[0, 1]"
      },
      {
        "input": "[3, 2, 4]\n6",
        "expectedOutput": "[1, 2]"
      },
      {
        "input": "[3, 3]\n6",
        "expectedOutput": "[0, 1]"
      },
      {
        "input": "[1, 5, 8, 10, 13]\n18",
        "expectedOutput": "[2, 4]"
      },
      {
        "input": "[0, 4, 3, 0]\n0",
        "expectedOutput": "[0, 3]"
      }
    ]
  }
};

export function getTestCases(problemId: string): TestCase[] | undefined {
  return SECRETS[problemId]?.testCases;
}

export function getIdealSolution(problemId: string, language: SupportedLanguage): string | undefined {
  const s = SECRETS[problemId];
  return s && (s.idealSolution[language] || s.idealSolution.python);
}
