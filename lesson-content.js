window.lessonContent = {
  variables: {
    summary: "Variables are the first place students stop copying Java and start understanding it. They teach how code stores meaning, not just symbols.",
    goals: [
      "Explain a variable in plain language as named storage for a value.",
      "Choose between `String` and `int` without guessing.",
      "Read a declaration slowly enough to explain what each part does.",
      "Use variables inside `System.out.println` instead of hard-coding values again."
    ],
    whyNow: "Every later Java topic depends on values being stored somewhere. If a student can name data clearly, choose the right type, and reuse that value later, loops, methods, arrays, and objects all become easier to learn.",
    mentalModel: "Think of a variable as a labeled box in memory. The label is the variable name, the type tells Java what is allowed in the box, and the value is what is currently inside it.",
    successChecks: [
      "You can look at `String city = \"Boston\";` and explain type, name, and value without pausing.",
      "You can choose `String` for text and `int` for whole numbers for the right reason.",
      "You can print variables by reusing their names instead of rewriting the raw values."
    ],
    mixUps: [
      "Students often memorize `String` and `int` but do not connect them to real kinds of data.",
      "Beginners sometimes think the quotes belong to every value, even though numbers should not be wrapped in quotes.",
      "A variable name like `x` may compile, but it hides meaning and makes the code harder to understand."
    ],
    workedExample: {
      title: "Worked Example: Read The Declaration Before You Write It",
      intro: "A strong beginner habit is to translate each declaration into normal English before typing anything new.",
      steps: [
        "Take `String studentName = \"Aisha\";`. Read it as: create a text variable called `studentName` and store the text `Aisha` inside it.",
        "Now take `int completedTasks = 3;`. Read it as: create a whole-number variable called `completedTasks` and store the value `3` inside it.",
        "Once both variables exist, `System.out.println(studentName + \" finished \" + completedTasks + \" tasks\");` stops looking mysterious. It is just reusing the stored values to build output.",
        "This is the point where variables become useful: you type the data once, give it a clear name, and then reuse it wherever the program needs it."
      ],
      debrief: "Students who can read declarations in this meaning-first way usually write better code and debug faster than students who only memorize syntax patterns."
    },
    sections: [
      {
        title: "Why Variables Matter",
        body: [
          "A program needs a way to remember information. Variables give a name to a value so it can be reused later instead of typed again and again.",
          "In real apps, variables hold user names, scores, prices, counters, ages, item totals, and thousands of other values that change while the program runs."
        ]
      },
      {
        title: "How A Declaration Works",
        body: [
          "A Java declaration usually has three parts: a type, a variable name, and a starting value.",
          "For example, `String name = \"Ava\";` means the variable is named `name`, it stores text, and the current text inside that variable is `Ava`."
        ]
      },
      {
        title: "Type First, Then Meaning",
        body: [
          "Students often rush to the variable name and ignore the type. In Java, the type matters because it tells the language what kind of value the variable is allowed to hold.",
          "If the program should store text, use `String`. If it should store a whole number, use `int`. Choosing the type is part of understanding the data."
        ]
      },
      {
        title: "Reading Code Properly",
        body: [
          "A useful habit is to read `int year = 2;` as: create a whole-number variable called `year` and store 2 inside it.",
          "That kind of slow reading helps beginners avoid treating code like symbols instead of meaning."
        ]
      },
      {
        title: "What Good Variable Use Looks Like",
        body: [
          "Clear names help students and future teammates understand the code faster. `studentName` says more than `x`, and `moduleCount` says more than `num`.",
          "Industry code is not only about syntax being valid. It is also about code being understandable after the moment it was written."
        ]
      },
      {
        title: "What Changes Later",
        body: [
          "As Java topics become harder, variables still stay central. Loops, methods, arrays, and objects all rely on storing and updating values.",
          "That is why this topic is foundational and worth getting comfortable with early. If a student can confidently store and reuse data, many later syntax patterns stop feeling random."
        ]
      }
    ],
    recap: "If you can choose the right type, name the variable clearly, explain the declaration in English, and reuse that value in output, you understand variables at a solid beginner level."
  },
  "if-statements": {
    summary: "If statements are how programs make choices. They turn Java from a list of instructions into something that can react.",
    goals: [
      "Read an `if / else` block confidently.",
      "Understand how a condition becomes true or false.",
      "Use comparison operators in simple decisions."
    ],
    sections: [
      {
        title: "Why This Topic Matters",
        body: [
          "Real software almost always depends on conditions. If a password matches, log in. If a grade is high enough, pass. If an item is unavailable, show a different message.",
          "That kind of branching begins with `if`."
        ]
      },
      {
        title: "What Java Is Checking",
        body: [
          "The condition inside parentheses must evaluate to either true or false.",
          "When the result is true, Java runs the first block. When the result is false, Java skips it and can move to `else`."
        ]
      },
      {
        title: "Reading Conditions Naturally",
        body: [
          "A strong beginner skill is translating code into English. For example, `if (grade >= 80)` means: if grade is greater than or equal to 80.",
          "That reading habit makes conditional code much easier to understand."
        ]
      },
      {
        title: "Common Logic Mistakes",
        body: [
          "Many beginners confuse assignment and comparison, especially `=` versus `==`.",
          "Even when the syntax is right, it helps to ask: what exact situation makes this condition true?"
        ]
      }
    ],
    recap: "An `if` statement is just a question with one branch for true and another for false."
  },
  loops: {
    summary: "Loops solve repetition. Instead of writing the same action many times, Java can repeat it in a controlled way.",
    goals: [
      "Explain the three parts of a `for` loop.",
      "Predict how many times a loop will run.",
      "Avoid common off-by-one mistakes."
    ],
    sections: [
      {
        title: "Why Repetition Needs Structure",
        body: [
          "Without loops, even simple repeated tasks become messy. Printing ten values or checking ten elements would mean writing the same code repeatedly.",
          "A loop gives Java a compact way to repeat work with clear rules."
        ]
      },
      {
        title: "The Three Parts",
        body: [
          "A `for` loop has a starting value, a condition that decides whether it keeps running, and an update step that changes the loop variable.",
          "If students can identify those three parts, they can usually predict the loop's behavior."
        ]
      },
      {
        title: "How To Trace A Loop",
        body: [
          "The safest approach is to walk through each pass slowly: what is the current value, is the condition true, what prints, and how does the value change?",
          "That prevents guessing and makes output prediction much easier."
        ]
      },
      {
        title: "Where Beginners Slip",
        body: [
          "The most common errors are using the wrong stopping condition or moving the counter the wrong way.",
          "Those mistakes can lead to too many iterations, too few iterations, or even infinite loops."
        ]
      }
    ],
    recap: "When the number of repetitions is known, a `for` loop is usually the clearest repetition tool."
  },
  methods: {
    summary: "Methods organize code into reusable pieces. They help Java programs stay readable as they grow.",
    goals: [
      "Tell the difference between defining and calling a method.",
      "Understand what `void` means.",
      "Use a simple helper method from `main`."
    ],
    sections: [
      {
        title: "Why Methods Exist",
        body: [
          "If every instruction stays inside `main`, programs quickly become hard to read.",
          "Methods break big tasks into smaller named pieces that are easier to understand and reuse."
        ]
      },
      {
        title: "Definition Versus Execution",
        body: [
          "Defining a method creates the reusable block. Calling the method is what actually runs it.",
          "That distinction matters because many beginners write a correct method but forget to call it."
        ]
      },
      {
        title: "What `void` Tells You",
        body: [
          "A method with `void` does work but does not send back a value.",
          "For early Java lessons, that keeps the focus on structure before introducing return values."
        ]
      },
      {
        title: "How This Helps Later",
        body: [
          "Once students understand methods, larger programs stop feeling like one huge block of code.",
          "This is also the step that makes later topics like objects and classes easier to structure."
        ]
      }
    ],
    recap: "If you can define one method and call it from `main`, you understand the essential idea behind reusable code."
  },
  arrays: {
    summary: "Arrays let Java store multiple values of the same type in an ordered structure.",
    goals: [
      "Explain what an array is used for.",
      "Use indexes correctly from 0.",
      "Read element access and `.length` clearly."
    ],
    sections: [
      {
        title: "Why Arrays Help",
        body: [
          "If a program needs several related values, using a separate variable for each one becomes awkward.",
          "Arrays group those values together so the program can manage them as one structure."
        ]
      },
      {
        title: "The Index Rule",
        body: [
          "Java arrays start at index 0. That means the first item is `array[0]`, the second is `array[1]`, and so on.",
          "This is one of the most important rules in beginner Java."
        ]
      },
      {
        title: "Reading Array Access",
        body: [
          "If you see `modules[2]`, read it as: the item stored in `modules` at position 2.",
          "Reading code that way makes array syntax feel much more natural."
        ]
      },
      {
        title: "Where Mistakes Happen",
        body: [
          "Beginners often confuse the number of items with the last valid index.",
          "If an array has length 3, the valid indexes are 0, 1, and 2."
        ]
      }
    ],
    recap: "Arrays group same-type values together, and every array question becomes easier once students remember that indexing starts at 0."
  },
  objects: {
    summary: "Objects are one of Java's biggest ideas because they let code model real things with related data and behavior.",
    goals: [
      "Understand the relationship between a class and an object.",
      "Recognize fields as stored object data.",
      "Create an object and read a field with dot notation."
    ],
    sections: [
      {
        title: "Blueprint Versus Instance",
        body: [
          "A class is the design or blueprint. An object is one actual instance created from that design.",
          "For example, `Laptop` is a blueprint, while `myLaptop` is one specific object."
        ]
      },
      {
        title: "Why Java Uses Objects",
        body: [
          "Objects let related data stay together. Instead of treating every value as separate and loose, Java can organize them into meaningful units.",
          "That is a big reason Java is widely used for larger applications."
        ]
      },
      {
        title: "Reading Dot Notation",
        body: [
          "When students see `myLaptop.brand`, they should read it as: the `brand` stored inside the object `myLaptop`.",
          "That reading pattern is central to object-oriented Java."
        ]
      },
      {
        title: "Why This Topic Feels Harder",
        body: [
          "Objects ask students to think at a higher level than single variables or simple output.",
          "The payoff is that Java programs become much easier to organize once this idea clicks."
        ]
      }
    ],
    recap: "A class describes what something is; an object is one real thing created from that description."
  },
  arraylist: {
    summary: "ArrayList is a more flexible list structure than an array because it can grow and shrink as needed.",
    goals: [
      "Understand why ArrayList is different from an array.",
      "Use `.add()` and `.get()` correctly.",
      "Recognize when a dynamic list is useful."
    ],
    sections: [
      {
        title: "Why ArrayList Exists",
        body: [
          "Arrays are fixed size. That works in some cases, but many real programs do not know the final number of items ahead of time.",
          "ArrayList is useful because it grows as values are added."
        ]
      },
      {
        title: "Core Operations",
        body: [
          "The two most important beginner operations are `.add()` to insert an item and `.get(index)` to read one back.",
          "Those operations make ArrayList feel similar to arrays, but the syntax is method-based."
        ]
      },
      {
        title: "The Main Syntax Difference",
        body: [
          "Unlike arrays, ArrayLists do not use square brackets for access.",
          "That is why `list.get(0)` is correct while `list[0]` is not."
        ]
      },
      {
        title: "Why It Feels More Real",
        body: [
          "ArrayList often feels closer to real application code than early array examples because real programs frequently collect dynamic sets of data.",
          "That is why it is a useful step after arrays."
        ]
      }
    ],
    recap: "If the number of items can change, ArrayList is often the better structure."
  },
  inheritance: {
    summary: "Inheritance helps related classes share code so programs can model families of types more clearly.",
    goals: [
      "Identify parent and child classes.",
      "Use `extends` correctly.",
      "Recognize inherited fields in simple Java examples."
    ],
    sections: [
      {
        title: "The Main Idea",
        body: [
          "Sometimes two classes are closely related and should share common properties or behavior.",
          "Instead of rewriting the shared code, Java allows one class to extend another."
        ]
      },
      {
        title: "Parent And Child",
        body: [
          "If `Student extends Person`, then `Person` is the parent and `Student` is the child.",
          "The child can reuse certain fields and methods defined in the parent."
        ]
      },
      {
        title: "Why This Helps",
        body: [
          "Inheritance reduces repetition and makes relationships between types more explicit.",
          "This becomes especially valuable in larger programs with related classes."
        ]
      },
      {
        title: "Where Students Get Confused",
        body: [
          "A common confusion is remembering which class is more general and which is more specific.",
          "A helpful test is to ask: is a Student a kind of Person? If yes, inheritance may make sense."
        ]
      }
    ],
    recap: "Inheritance is a reuse tool: the child class becomes a more specific version of the parent."
  },
  exceptions: {
    summary: "Exceptions give Java a structured way to react when something goes wrong during execution.",
    goals: [
      "Understand what an exception represents.",
      "Recognize the roles of `try` and `catch`.",
      "Write a simple handled error case."
    ],
    sections: [
      {
        title: "Why Programs Need Error Handling",
        body: [
          "Not all code runs perfectly. A user may enter bad input, a calculation may fail, or a file may be missing.",
          "Exception handling gives Java a way to respond instead of simply crashing."
        ]
      },
      {
        title: "What `try` And `catch` Mean",
        body: [
          "The `try` block contains code that might fail.",
          "The `catch` block contains the response Java should use if that failure happens."
        ]
      },
      {
        title: "Why This Improves Design",
        body: [
          "Handled errors create a better experience because programs can explain what happened.",
          "This is important both for real users and for students who are still learning how to debug."
        ]
      },
      {
        title: "How To Read An Example",
        body: [
          "When a line like `10 / 0` appears inside `try`, students should ask what kind of runtime problem it will create.",
          "That prediction habit makes exception handling feel logical rather than magical."
        ]
      }
    ],
    recap: "Exception handling turns runtime problems into something Java can respond to in a controlled way."
  }
};

Object.entries({
  "if-statements": {
    whyNow: "Conditionals are the first time students see code react to different situations. That shift from fixed output to decision-making is what makes programming feel useful.",
    mentalModel: "Treat an `if` statement like a gate. Java checks one question, and only the branch connected to the true answer opens.",
    successChecks: [
      "You can read `if (score >= 70)` as a plain-English condition without translating symbol by symbol.",
      "You know when to expect the `if` branch versus the `else` branch.",
      "You can spot the difference between assignment `=` and comparison `==`."
    ],
    mixUps: [
      "Students often see the parentheses and braces but do not stop to ask what exact condition is being tested.",
      "Beginners regularly confuse `=` with `==`, which changes the meaning of the code completely.",
      "A condition can be syntactically valid but still logically wrong if it checks the wrong threshold."
    ],
    workedExample: {
      title: "Worked Example: Walk The Decision Before You Predict The Output",
      intro: "When a student gets stuck on conditionals, the fix is usually to slow down and test the condition in words.",
      steps: [
        "Take `int attendance = 82;`. That line simply stores a number that the decision will later use.",
        "Now read `if (attendance >= 80)` as: if attendance is 80 or more. Ask one direct question: is 82 at least 80? Yes.",
        "Because the answer is true, Java enters the `if` block and prints the success message. The `else` block is skipped.",
        "If the value were 75 instead, the same condition would be false and Java would move to the `else` branch."
      ],
      debrief: "Good conditional reasoning is mostly about tracing the condition honestly before jumping to the output."
    }
  },
  loops: {
    whyNow: "Loops are where students stop repeating code manually and start controlling repetition with logic. That is a big step toward writing efficient code.",
    mentalModel: "A `for` loop is a small machine with three settings: where to start, when to stop, and how to move after each pass.",
    successChecks: [
      "You can point to the start, condition, and update in a `for` loop.",
      "You can trace a loop one pass at a time instead of guessing how many times it runs.",
      "You notice quickly when a loop is moving the counter in the wrong direction."
    ],
    mixUps: [
      "Students often read the loop header as one block instead of three separate decisions.",
      "A very common bug is using `<` when the task really needs `<=`, or the reverse.",
      "If the update moves the counter away from the stopping condition, the loop may never end."
    ],
    workedExample: {
      title: "Worked Example: Trace The Loop Like A Table",
      intro: "Loops become much easier when students stop trying to see the whole result at once and instead trace one pass at a time.",
      steps: [
        "Start with `for (int i = 1; i <= 3; i++)`. The start value is 1, so the first pass begins with `i = 1`.",
        "Ask whether `i <= 3` is true. It is, so the loop body runs and Java prints the current value.",
        "After printing, the update `i++` changes `i` to 2, and the condition is checked again. The same process repeats for 2 and then 3.",
        "When `i` becomes 4, the condition `4 <= 3` is false, so the loop stops."
      ],
      debrief: "Students who trace loops this way usually fix off-by-one mistakes much faster."
    }
  },
  methods: {
    whyNow: "Methods are where students learn that programs can be organized into reusable parts instead of one long `main` method.",
    mentalModel: "Think of a method as a named mini-tool. Defining it creates the tool; calling it is what actually uses it.",
    successChecks: [
      "You can tell the difference between a method definition and a method call.",
      "You understand that `void` means the method does work without returning a value.",
      "You can place a helper method in the class and call it from `main`."
    ],
    mixUps: [
      "Students often define a method correctly but never call it, then wonder why nothing happens.",
      "Some beginners try to put one method inside another, which Java does not allow.",
      "It is easy to memorize `public static void` without understanding which part means what."
    ],
    workedExample: {
      title: "Worked Example: Define Once, Call When Needed",
      intro: "A method becomes clearer when students separate setup from execution.",
      steps: [
        "Read `public static void showTip()` as: define a reusable method named `showTip` that does not return a value.",
        "Inside that method, `System.out.println(\"Practice daily\");` is the action the method knows how to perform.",
        "Nothing prints yet, because defining the method only stores the behavior in the class.",
        "When `main` calls `showTip();`, Java jumps to the method, runs its body, and then returns to `main`."
      ],
      debrief: "That define-then-call distinction is the core idea students need before methods with parameters or return values."
    }
  },
  arrays: {
    whyNow: "Arrays are the first structure that teaches students how Java stores multiple related values together instead of scattering them across separate variables.",
    mentalModel: "Picture an array as a row of labeled slots. Each slot has a position number, and Java starts counting those positions from 0.",
    successChecks: [
      "You remember that the first index is 0 without having to guess.",
      "You can use `.length` to talk about how many items exist in the array.",
      "You can tell the difference between an array's size and its last valid index."
    ],
    mixUps: [
      "Students often know an array has three items but still try to use index 3, which is one past the end.",
      "Beginners frequently read `modules[2]` as the second item, even though it means the third item.",
      "`.length` looks small, but it matters because it is the safest way to reason about array size."
    ],
    workedExample: {
      title: "Worked Example: Count Items And Indexes Separately",
      intro: "The biggest beginner win with arrays is learning to separate the count of items from the index positions.",
      steps: [
        "Take `String[] modules = {\"Java\", \"Math\", \"Databases\"};`. This array has three items in total.",
        "Because indexing starts at 0, those items live at positions 0, 1, and 2.",
        "So `modules[0]` is `Java`, `modules[1]` is `Math`, and `modules[2]` is `Databases`.",
        "That means the last valid index is always one less than the array length."
      ],
      debrief: "Students who keep count and index separate make far fewer array mistakes."
    }
  },
  objects: {
    whyNow: "Objects are the point where Java starts to feel like a language for building systems, not just isolated code statements.",
    mentalModel: "A class is the blueprint; an object is one real instance made from that blueprint with its own accessible data.",
    successChecks: [
      "You can explain the difference between `Laptop` and `myLaptop`.",
      "You know that fields store data inside the object.",
      "You can read dot notation as access to data that belongs to a specific object."
    ],
    mixUps: [
      "Students often confuse the class name with the object variable and treat them like the same thing.",
      "Some beginners try to use object data before creating the object with `new`.",
      "Fields can look deceptively simple, but they matter because they belong to the class structure, not random lines in `main`."
    ],
    workedExample: {
      title: "Worked Example: From Blueprint To One Real Instance",
      intro: "Objects make more sense when students follow the creation step in order.",
      steps: [
        "Start with `class Laptop { String brand = \"Lenovo\"; }`. This describes what every `Laptop` object will have.",
        "In `main`, `Laptop myLaptop = new Laptop();` creates one actual object from that blueprint.",
        "Now `myLaptop.brand` means: go to the object named `myLaptop` and read its `brand` field.",
        "If the object was never created, there would be no instance to read from."
      ],
      debrief: "Students usually understand objects much better once they see the class and the instance as two different roles."
    }
  },
  arraylist: {
    whyNow: "ArrayList moves students closer to real application code because many programs work with lists that grow and change over time.",
    mentalModel: "Treat an `ArrayList` like a flexible list that owns methods for adding and reading values, instead of fixed slots accessed with brackets.",
    successChecks: [
      "You know why `ArrayList` is more flexible than an array.",
      "You can add items with `.add()` and read items with `.get(index)`.",
      "You understand that ArrayList access uses methods, not square brackets."
    ],
    mixUps: [
      "Students often carry array habits into ArrayList and try to use square brackets for access.",
      "It is easy to forget the `import java.util.ArrayList;` line and think the rest of the code is wrong.",
      "Beginners sometimes know the syntax but not when they actually need a dynamic list."
    ],
    workedExample: {
      title: "Worked Example: Build The List One Step At A Time",
      intro: "ArrayList is easier to learn when students focus on the two basic actions they repeat most often.",
      steps: [
        "Start with `ArrayList<String> clubs = new ArrayList<>();`. That creates an empty dynamic list for text items.",
        "When Java runs `clubs.add(\"Chess\");`, the list grows and now stores one item.",
        "When Java later runs `clubs.get(0)`, it reads the item at index 0, just like arrays still use numbered positions.",
        "The difference is that the list can keep growing as more `.add()` calls happen."
      ],
      debrief: "Students who separate ArrayList methods from array syntax build confidence faster."
    }
  },
  inheritance: {
    whyNow: "Inheritance introduces a more advanced kind of reuse, where classes share common structure instead of copying the same fields and methods by hand.",
    mentalModel: "The parent class holds the shared idea; the child class becomes a more specific version of it using `extends`.",
    successChecks: [
      "You can identify which class is the parent and which is the child.",
      "You know `extends` is the keyword Java uses for class inheritance.",
      "You can explain why a child object can access inherited fields."
    ],
    mixUps: [
      "Students often swap the roles of parent and child because both class names appear in the same line.",
      "A common misconception is that inheritance is about copying code line by line rather than reusing shared structure.",
      "If the relationship is not truly 'is a kind of', inheritance can make the design more confusing."
    ],
    workedExample: {
      title: "Worked Example: Reuse The Parent Before Adding Specific Detail",
      intro: "Inheritance becomes clearer when students test whether the child really is a more specific kind of the parent.",
      steps: [
        "Read `class Student extends Person` as: a Student is a kind of Person.",
        "If `Person` has a field like `name`, that field belongs to the shared parent definition.",
        "When Java creates `Student s = new Student();`, the object is a Student, but it also carries the inherited `name` field from Person.",
        "That is why `System.out.println(s.name);` works even though the field is written in the parent class."
      ],
      debrief: "Inheritance makes more sense when students focus on the relationship between the types, not just the keyword."
    }
  },
  exceptions: {
    whyNow: "Exception handling is what lets Java programs fail intelligently instead of crashing with no explanation. That is a big part of real software quality.",
    mentalModel: "A `try` block is where risky code runs; a `catch` block is the planned response if that risk turns into an actual error.",
    successChecks: [
      "You can explain what kind of problem an exception represents.",
      "You know why risky code goes in `try` and the response goes in `catch`.",
      "You can read a simple handled failure and predict what message the user sees."
    ],
    mixUps: [
      "Students sometimes treat exceptions as random Java magic instead of predictable runtime problems.",
      "A catch block must use an exception type, not any arbitrary word or data type.",
      "Beginners often focus on the syntax and forget to ask what real problem the code is defending against."
    ],
    workedExample: {
      title: "Worked Example: Predict The Failure Before Reading The Catch",
      intro: "Exception handling becomes less intimidating when students first identify what error the risky line will cause.",
      steps: [
        "Look at `int result = 10 / 0;` inside a `try` block and ask what happens at runtime. Integer division by zero throws an `ArithmeticException`.",
        "Because that exception happens, Java stops the rest of the `try` block and jumps to the matching `catch` block.",
        "Inside `catch (ArithmeticException e)`, the program prints a clear fallback message instead of crashing silently.",
        "That means the catch block is not random extra syntax. It is the plan for what to do when the risky code fails."
      ],
      debrief: "Students usually gain confidence with exceptions once they start predicting the failure first and reading the `catch` as a response."
    }
  }
}).forEach(([lessonId, enhancement]) => {
  window.lessonContent[lessonId] = {
    ...window.lessonContent[lessonId],
    ...enhancement
  };
});
