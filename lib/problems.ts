/**
 * Public problem data. Safe for the browser: no test cases, no answers.
 * The answers live in lib/problemsPrivate.ts, which only server code imports.
 */
export interface Problem {
  id: string;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  sampleInput: string;
  sampleOutput: string;
  tags: string[];
  defaultCode: {
    python: string;
    javascript: string;
    java: string;
    cpp: string;
  };
  explanation?: string;
  videoUrl?: string;
}

export const PROBLEMS: Problem[] = [
  {
    "id": "sleep-in",
    "name": "Sleep In",
    "difficulty": "Easy",
    "description": "You can sleep in if it's not a weekday or you're on vacation. Write a function sleep_in(weekday, vacation).",
    "sampleInput": "sleep_in(False, False)",
    "sampleOutput": "True",
    "tags": [
      "booleans",
      "conditionals"
    ],
    "defaultCode": {
      "python": "def sleep_in(weekday, vacation):\n    # Your code here\n    pass\n\n# Read input\nweekday = input().lower() == 'true'\nvacation = input().lower() == 'true'\n\n# Call function and print result\nresult = sleep_in(weekday, vacation)\nprint(result)",
      "javascript": "function sleepIn(weekday, vacation) {\n    // Your code here\n}\n\n// Read input\nconst weekday = readline() === 'true';\nconst vacation = readline() === 'true';\n\n// Call function and print result\nconst result = sleepIn(weekday, vacation);\nconsole.log(result);",
      "java": "import java.util.*;\n\npublic class Main {\n    public static boolean sleepIn(boolean weekday, boolean vacation) {\n        // Your code here\n        return false;\n    }\n    \n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        boolean weekday = scanner.nextBoolean();\n        boolean vacation = scanner.nextBoolean();\n        \n        boolean result = sleepIn(weekday, vacation);\n        System.out.println(result);\n    }\n}",
      "cpp": "#include <iostream>\n#include <string>\nusing namespace std;\n\nbool sleepIn(bool weekday, bool vacation) {\n    // Your code here\n    return false;\n}\n\nint main() {\n    string weekdayStr, vacationStr;\n    cin >> weekdayStr >> vacationStr;\n    \n    bool weekday = (weekdayStr == \"true\");\n    bool vacation = (vacationStr == \"true\");\n    \n    bool result = sleepIn(weekday, vacation);\n    cout << (result ? \"true\" : \"false\") << endl;\n    \n    return 0;\n}"
    }
  },
  {
    "id": "monkey-trouble",
    "name": "Monkey Trouble",
    "difficulty": "Easy",
    "description": "We have two monkeys, a and b. We are in trouble if both are smiling or both are not smiling.",
    "sampleInput": "monkey_trouble(True, True)",
    "sampleOutput": "True",
    "tags": [
      "booleans",
      "logic"
    ],
    "defaultCode": {
      "python": "def monkey_trouble(a_smile, b_smile):\n    # Your code here\n    pass\n\n# Read input\na_smile = input().lower() == 'true'\nb_smile = input().lower() == 'true'\n\n# Call function and print result\nresult = monkey_trouble(a_smile, b_smile)\nprint(result)",
      "javascript": "function monkeyTrouble(aSmile, bSmile) {\n    // Your code here\n}\n\n// Read input\nconst aSmile = readline() === 'true';\nconst bSmile = readline() === 'true';\n\n// Call function and print result\nconst result = monkeyTrouble(aSmile, bSmile);\nconsole.log(result);",
      "java": "import java.util.*;\n\npublic class Main {\n    public static boolean monkeyTrouble(boolean aSmile, boolean bSmile) {\n        // Your code here\n        return false;\n    }\n    \n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        boolean aSmile = scanner.nextBoolean();\n        boolean bSmile = scanner.nextBoolean();\n        \n        boolean result = monkeyTrouble(aSmile, bSmile);\n        System.out.println(result);\n    }\n}",
      "cpp": "#include <iostream>\n#include <string>\nusing namespace std;\n\nbool monkeyTrouble(bool aSmile, bool bSmile) {\n    // Your code here\n    return false;\n}\n\nint main() {\n    string aSmileStr, bSmileStr;\n    cin >> aSmileStr >> bSmileStr;\n    \n    bool aSmile = (aSmileStr == \"true\");\n    bool bSmile = (bSmileStr == \"true\");\n    \n    bool result = monkeyTrouble(aSmile, bSmile);\n    cout << (result ? \"true\" : \"false\") << endl;\n    \n    return 0;\n}"
    },
    "explanation": "We need to check if both monkeys are smiling or not. If both are smiling or both are not smiling, we are in trouble. Otherwise, we are not in trouble.",
    "videoUrl": "https://youtu.be/b1i3u2lsT78?si=Fpef-BF0i1U4v7NJ"
  },
  {
    "id": "sum-double",
    "name": "Sum Double",
    "difficulty": "Easy",
    "description": "Given two int values, return their sum. If the values are the same, return double their sum.",
    "sampleInput": "sum_double(1, 2)",
    "sampleOutput": "3",
    "tags": [
      "math",
      "conditionals"
    ],
    "defaultCode": {
      "python": "def sum_double(a, b):\n    # Your code here\n    pass\n\n# Read input\na = int(input())\nb = int(input())\n\n# Call function and print result\nresult = sum_double(a, b)\nprint(result)",
      "javascript": "function sumDouble(a, b) {\n    // Your code here\n}\n\n// Read input\nconst a = parseInt(readline());\nconst b = parseInt(readline());\n\n// Call function and print result\nconst result = sumDouble(a, b);\nconsole.log(result);",
      "java": "import java.util.*;\n\npublic class Main {\n    public static int sumDouble(int a, int b) {\n        // Your code here\n        return 0;\n    }\n    \n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        int a = scanner.nextInt();\n        int b = scanner.nextInt();\n        \n        int result = sumDouble(a, b);\n        System.out.println(result);\n    }\n}",
      "cpp": "#include <iostream>\nusing namespace std;\n\nint sumDouble(int a, int b) {\n    // Your code here\n    return 0;\n}\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n    \n    int result = sumDouble(a, b);\n    cout << result << endl;\n    \n    return 0;\n}"
    }
  },
  {
    "id": "diff21",
    "name": "Diff21",
    "difficulty": "Easy",
    "description": "Given an int n, return the absolute difference between n and 21, except return double the absolute difference if n is over 21.",
    "sampleInput": "diff21(19)",
    "sampleOutput": "2",
    "tags": [
      "math",
      "abs"
    ],
    "defaultCode": {
      "python": "def diff21(n):\n    # Your code here\n    pass\n\n# Read input\nn = int(input())\n\n# Call function and print result\nresult = diff21(n)\nprint(result)",
      "javascript": "function diff21(n) {\n    // Your code here\n}\n\n// Read input\nconst n = parseInt(readline());\n\n// Call function and print result\nconst result = diff21(n);\nconsole.log(result);",
      "java": "import java.util.*;\n\npublic class Main {\n    public static int diff21(int n) {\n        // Your code here\n        return 0;\n    }\n    \n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        int n = scanner.nextInt();\n        \n        int result = diff21(n);\n        System.out.println(result);\n    }\n}",
      "cpp": "#include <iostream>\n#include <cstdlib>\nusing namespace std;\n\nint diff21(int n) {\n    // Your code here\n    return 0;\n}\n\nint main() {\n    int n;\n    cin >> n;\n    \n    int result = diff21(n);\n    cout << result << endl;\n    \n    return 0;\n}"
    }
  },
  {
    "id": "parrot-trouble",
    "name": "Parrot Trouble",
    "difficulty": "Easy",
    "description": "We are in trouble if the parrot is talking and the hour is before 7 or after 20.",
    "sampleInput": "parrot_trouble(True, 6)",
    "sampleOutput": "True",
    "tags": [
      "booleans",
      "time"
    ],
    "defaultCode": {
      "python": "def parrot_trouble(talking, hour):\n    # Your code here\n    pass\n\n# Read input\ntalking = input().lower() == 'true'\nhour = int(input())\n\n# Call function and print result\nresult = parrot_trouble(talking, hour)\nprint(result)",
      "javascript": "function parrotTrouble(talking, hour) {\n    // Your code here\n}\n\n// Read input\nconst talking = readline() === 'true';\nconst hour = parseInt(readline());\n\n// Call function and print result\nconst result = parrotTrouble(talking, hour);\nconsole.log(result);",
      "java": "import java.util.*;\n\npublic class Main {\n    public static boolean parrotTrouble(boolean talking, int hour) {\n        // Your code here\n        return false;\n    }\n    \n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        boolean talking = scanner.nextBoolean();\n        int hour = scanner.nextInt();\n        \n        boolean result = parrotTrouble(talking, hour);\n        System.out.println(result);\n    }\n}",
      "cpp": "#include <iostream>\n#include <string>\nusing namespace std;\n\nbool parrotTrouble(bool talking, int hour) {\n    // Your code here\n    return false;\n}\n\nint main() {\n    string talkingStr;\n    int hour;\n    cin >> talkingStr >> hour;\n    \n    bool talking = (talkingStr == \"true\");\n    \n    bool result = parrotTrouble(talking, hour);\n    cout << (result ? \"true\" : \"false\") << endl;\n    \n    return 0;\n}"
    }
  },
  {
    "id": "string-times",
    "name": "String Times",
    "difficulty": "Medium",
    "description": "Given a string and a non-negative int n, return a larger string that is n copies of the original string. Write a function string_times(str, n).",
    "sampleInput": "string_times('Hi', 3)",
    "sampleOutput": "HiHiHi",
    "tags": [
      "strings",
      "loops"
    ],
    "defaultCode": {
      "python": "def string_times(str, n):\n    # Your code here\n    pass\n\n# Read input\nstr_val = input()\nn = int(input())\n\n# Call function and print result\nresult = string_times(str_val, n)\nprint(result)",
      "javascript": "function stringTimes(str, n) {\n    // Your code here\n}\n\n// Read input\nconst strVal = readline();\nconst n = parseInt(readline(), 10);\n\n// Call function and print result\nconst result = stringTimes(strVal, n);\nconsole.log(result);",
      "java": "import java.util.*;\n\npublic class Main {\n    public static String stringTimes(String str, int n) {\n        // Your code here\n        return \"\";\n    }\n    \n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        String strVal = scanner.nextLine();\n        int n = scanner.nextInt();\n        \n        String result = stringTimes(strVal, n);\n        System.out.println(result);\n    }\n}",
      "cpp": "#include <iostream>\n#include <string>\nusing namespace std;\n\nstring stringTimes(string str, int n) {\n    // Your code here\n    return \"\";\n}\n\nint main() {\n    string strVal;\n    int n;\n    getline(cin, strVal);\n    cin >> n;\n    \n    string result = stringTimes(strVal, n);\n    cout << result << endl;\n    \n    return 0;\n}"
    }
  },
  {
    "id": "front-times",
    "name": "Front Times",
    "difficulty": "Medium",
    "description": "Given a string and a non-negative int n, we'll say that the 'front' of the string is the first 3 chars, or whatever is there if the string is less than length 3. Return n copies of the front.",
    "sampleInput": "front_times('Chocolate', 2)",
    "sampleOutput": "ChoCho",
    "tags": [
      "strings",
      "loops"
    ],
    "defaultCode": {
      "python": "def front_times(str, n):\n        # Your code here\n        pass\n    \n    # Read input\n    s = input()\n    n = int(input())\n    \n    # Call function and print result\n    result = front_times(s, n)\n    print(result)",
      "javascript": "function frontTimes(str, n) {\n        // Your code here\n    }\n    \n    // Read input\n    const s = readline();\n    const n = parseInt(readline());\n    \n    // Call function and print result\n    const result = frontTimes(s, n);\n    console.log(result);",
      "java": "import java.util.*;\n    \n    public class Main {\n        public static String frontTimes(String str, int n) {\n            // Your code here\n            return \"\";\n        }\n        \n        public static void main(String[] args) {\n            Scanner scanner = new Scanner(System.in);\n            String s = scanner.nextLine();\n            int n = scanner.nextInt();\n            \n            String result = frontTimes(s, n);\n            System.out.println(result);\n        }\n    }",
      "cpp": "#include <iostream>\n    #include <string>\n    using namespace std;\n    \n    string frontTimes(string str, int n) {\n        // Your code here\n        return \"\";\n    }\n    \n    int main() {\n        string s;\n        int n;\n        getline(cin, s);\n        cin >> n;\n        \n        string result = frontTimes(s, n);\n        cout << result << endl;\n        \n        return 0;\n    }"
    }
  },
  {
    "id": "array-123",
    "name": "Array 123",
    "difficulty": "Medium",
    "description": "Given an array of integers, return True if the sequence of numbers 1, 2, 3 appears in the array somewhere.",
    "sampleInput": "array123([1, 1, 2, 3, 1])",
    "sampleOutput": "True",
    "tags": [
      "arrays",
      "loops",
      "conditionals"
    ],
    "defaultCode": {
      "python": "def array123(nums):\n        # Your code here\n        pass\n    \n    # Read input\n    nums = list(map(int, input().split()))\n    \n    # Call function and print result\n    result = array123(nums)\n    print(result)",
      "javascript": "function array123(nums) {\n        // Your code here\n    }\n    \n    // Read input\n    const nums = readline().split(\" \").map(Number);\n    \n    // Call function and print result\n    const result = array123(nums);\n    console.log(result);",
      "java": "import java.util.*;\n    \n    public class Main {\n        public static boolean array123(int[] nums) {\n            // Your code here\n            return false;\n        }\n        \n        public static void main(String[] args) {\n            Scanner scanner = new Scanner(System.in);\n            String[] parts = scanner.nextLine().split(\" \");\n            int[] nums = new int[parts.length];\n            for (int i = 0; i < parts.length; i++) {\n                nums[i] = Integer.parseInt(parts[i]);\n            }\n            \n            boolean result = array123(nums);\n            System.out.println(result);\n        }\n    }",
      "cpp": "#include <iostream>\n    #include <vector>\n    #include <string>\n    #include <sstream>\n    using namespace std;\n    \n    bool array123(vector<int> nums) {\n        // Your code here\n        return false;\n    }\n    \n    int main() {\n        string line;\n        getline(cin, line);\n        stringstream ss(line);\n        vector<int> nums;\n        int num;\n        while (ss >> num) {\n            nums.push_back(num);\n        }\n        \n        bool result = array123(nums);\n        cout << (result ? \"true\" : \"false\") << endl;\n        \n        return 0;\n    }"
    }
  },
  {
    "id": "same-first-last",
    "name": "Same First Last",
    "difficulty": "Medium",
    "description": "Given an array of integers, return True if the array length is 1 or more, and the first element and the last element are the same.",
    "sampleInput": "same_first_last([1, 2, 3, 1])",
    "sampleOutput": "True",
    "tags": [
      "arrays",
      "conditionals"
    ],
    "defaultCode": {
      "python": "def same_first_last(nums):\n        # Your code here\n        pass\n    \n# Read input\nnums = list(map(int, input().split()))\n    \n# Call function and print result\nresult = same_first_last(nums)\nprint(result)",
      "javascript": "function sameFirstLast(nums) {\n        // Your code here\n    }\n    \n    // Read input\n    const nums = readline().split(\" \").map(Number);\n    \n    // Call function and print result\n    const result = sameFirstLast(nums);\n    console.log(result);",
      "java": "import java.util.*;\n    \n    public class Main {\n        public static boolean sameFirstLast(int[] nums) {\n            // Your code here\n            return false;\n        }\n        \n        public static void main(String[] args) {\n            Scanner scanner = new Scanner(System.in);\n            String[] parts = scanner.nextLine().split(\" \");\n            int[] nums = new int[parts.length];\n            for (int i = 0; i < parts.length; i++) {\n                nums[i] = Integer.parseInt(parts[i]);\n            }\n            \n            boolean result = sameFirstLast(nums);\n            System.out.println(result);\n        }\n    }",
      "cpp": "#include <iostream>\n    #include <vector>\n    #include <string>\n    #include <sstream>\n    using namespace std;\n    \n    bool sameFirstLast(vector<int> nums) {\n        // Your code here\n        return false;\n    }\n    \n    int main() {\n        string line;\n        getline(cin, line);\n        stringstream ss(line);\n        vector<int> nums;\n        int num;\n        while (ss >> num) {\n            nums.push_back(num);\n        }\n        \n        bool result = sameFirstLast(nums);\n        cout << (result ? \"true\" : \"false\") << endl;\n        \n        return 0;\n    }"
    }
  },
  {
    "id": "two-sum",
    "name": "Two Sum",
    "difficulty": "Medium",
    "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
    "sampleInput": "[2, 7, 11, 15]\n9",
    "sampleOutput": "[0, 1]",
    "tags": [
      "arrays",
      "hash-table"
    ],
    "defaultCode": {
      "python": "import ast\n\ndef twoSum(nums, target):\n    # Your code here\n    \n\n# Read input\ninput_line = input()\nnums = ast.literal_eval(input_line)\ntarget = int(input())\n\n# Call function and print result\nresult = twoSum(nums, target)\nprint(result)",
      "javascript": "function twoSum(nums, target) {\n    // Your code here\n}\n\n// Read input\nconst inputLine = readline();\nconst nums = JSON.parse(inputLine);\nconst target = parseInt(readline());\n\n// Call function and print result\nconst result = twoSum(nums, target);\nconsole.log(JSON.stringify(result));",
      "java": "import java.util.*;\n\npublic class Main {\n    public static int[] twoSum(int[] nums, int target) {\n        // Your code here\n        return new int[0];\n    }\n    \n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        String inputLine = scanner.nextLine();\n        String[] numStrings = inputLine.substring(1, inputLine.length() - 1).split(\",\");\n        int[] nums = new int[numStrings.length];\n        for (int i = 0; i < numStrings.length; i++) {\n            nums[i] = Integer.parseInt(numStrings[i].trim());\n        }\n        int target = scanner.nextInt();\n        \n        int[] result = twoSum(nums, target);\n        System.out.println(Arrays.toString(result));\n    }\n}",
      "cpp": "#include <iostream>\n#include <vector>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nvector<int> twoSum(vector<int>& nums, int target) {\n    // Your code here\n    return {};\n}\n\nint main() {\n    string inputLine;\n    getline(cin, inputLine);\n    \n    // Parse [1,2,3] format\n    inputLine = inputLine.substr(1, inputLine.length() - 2); // Remove [ and ]\n    stringstream ss(inputLine);\n    vector<int> nums;\n    string item;\n    \n    while (getline(ss, item, ',')) {\n        nums.push_back(stoi(item));\n    }\n    \n    int target;\n    cin >> target;\n    \n    vector<int> result = twoSum(nums, target);\n    cout << \"[\";\n    for (int i = 0; i < result.size(); i++) {\n        cout << result[i];\n        if (i < result.size() - 1) cout << \", \";\n    }\n    cout << \"]\" << endl;\n    \n    return 0;\n}"
    }
  }
];

export function getProblemById(id: string): Problem | undefined {
  return PROBLEMS.find((problem) => problem.id === id);
}

export function getAllProblems(): Problem[] {
  return PROBLEMS;
}
