window.finalAssessment = {
  title: "Java Journey Final Assessment",
  description: "A 30-question mixed assessment covering all core Java Journey topics.",
  passingScore: 70,
  multipleChoice: [
    { prompt: "Which type stores text in Java?", options: ["int", "String", "boolean", "double"], answer: 1, explanation: "`String` stores text values such as names and messages." },
    { prompt: "Which operator means greater than or equal to?", options: [">", ">=", "==", "<="], answer: 1, explanation: "`>=` checks whether the left side is greater than or equal to the right side." },
    { prompt: "How many times does `for (int i = 0; i < 4; i++)` run?", options: ["3", "4", "5", "It never runs"], answer: 1, explanation: "The loop runs for `i = 0, 1, 2, 3`, so it executes 4 times." },
    { prompt: "What must happen after defining a method?", options: ["It runs automatically", "It must be called", "It becomes an array", "It turns into a class"], answer: 1, explanation: "A method definition does not execute until the program calls it." },
    { prompt: "What is the first valid index in a Java array?", options: ["1", "-1", "0", "depends on the type"], answer: 2, explanation: "Java arrays are zero-indexed." },
    { prompt: "Which keyword creates an object from a class?", options: ["class", "void", "new", "static"], answer: 2, explanation: "Use `new` to create an object instance from a class." },
    { prompt: "Which method reads the first item from an `ArrayList<String> books`?", options: ["books[0]", "books.first()", "books.get(0)", "books.read(0)"], answer: 2, explanation: "`ArrayList` uses `.get(index)` instead of square brackets." },
    { prompt: "Which keyword connects a child class to a parent class?", options: ["implements", "inherits", "extends", "uses"], answer: 2, explanation: "Java classes use `extends` for inheritance." },
    { prompt: "Which block handles a runtime error?", options: ["try", "catch", "main", "if"], answer: 1, explanation: "The `catch` block handles the exception after a `try` block throws one." },
    { prompt: "What does `.length` give you for an array?", options: ["The last item", "The number of elements", "The type name", "The first index"], answer: 1, explanation: "`.length` returns how many elements are stored in the array." }
  ],
  fillInCode: [
    { prompt: "Fill in the missing type to store the text `Ava`.", starter: '___ name = "Ava";', accepted: ["String"], explanation: "Text values should use the `String` type." },
    { prompt: "Fill in the comparison operator so the condition checks whether `grade` is 80 or more.", starter: "if (grade ___ 80) {", accepted: [">="], explanation: "Use `>=` to mean greater than or equal to." },
    { prompt: "Fill in the loop update so the counter increases.", starter: "for (int i = 1; i <= 5; ___) {", accepted: ["i++"], explanation: "`i++` increases the loop counter by one." },
    { prompt: "Fill in the missing method call.", starter: "public static void main(String[] args) {\n  ___;\n}", accepted: ["showTip()", "showTip();"], explanation: "Methods must be called by name followed by parentheses." },
    { prompt: "Fill in the index for the second item in an array named `snacks`.", starter: "System.out.println(snacks[___]);", accepted: ["1"], explanation: "The second item is at index `1` because arrays start at `0`." },
    { prompt: "Fill in the keyword used to create a new `Book` object.", starter: "Book myBook = ___ Book();", accepted: ["new"], explanation: "Object creation in Java uses the `new` keyword." },
    { prompt: "Fill in the method used to add an item to an ArrayList named `books`.", starter: 'books.___("Java");', accepted: ["add"], explanation: "Use `.add()` to append a new item to an `ArrayList`." },
    { prompt: "Fill in the inheritance keyword.", starter: "class Taxi ___ Vehicle { }", accepted: ["extends"], explanation: "A child class extends a parent class." },
    { prompt: "Fill in the exception type to catch divide-by-zero errors.", starter: "catch (___ e) {", accepted: ["ArithmeticException"], explanation: "`ArithmeticException` is thrown for divide-by-zero integer math." },
    { prompt: "Fill in the property that returns the number of items in an array named `modules`.", starter: "System.out.println(modules.___);", accepted: ["length"], explanation: "Arrays use the `.length` property." }
  ],
  match: [
    { prompt: "Variable declaration for text", options: ['String course = "Java";', "int course = 1;", "course.add(\"Java\");"], answer: 0, explanation: "A text variable declaration uses the `String` type." },
    { prompt: "Condition that checks whether age is at least 18", options: ["if (age = 18)", "if (age >= 18)", "if age >= 18"], answer: 1, explanation: "Java conditions need parentheses and the `>=` operator." },
    { prompt: "Loop update that counts downward", options: ["i++", "i--", "i=="], answer: 1, explanation: "`i--` decreases the loop variable by one." },
    { prompt: "Method declaration header", options: ["printTip();", "public static void printTip()", "String printTip = \"Tip\";"], answer: 1, explanation: "A method declaration includes access, return type, and method name." },
    { prompt: "Array access for the first item", options: ["items[0]", "items.get(0)", "items.first"], answer: 0, explanation: "Java arrays use square brackets for indexing." },
    { prompt: "Object field access", options: ["book->title", "title.book", "book.title"], answer: 2, explanation: "Use dot notation to access an object's field." },
    { prompt: "ArrayList read syntax", options: ["books.get(0)", "books[0]", "books.length"], answer: 0, explanation: "`ArrayList` uses `.get(index)`." },
    { prompt: "Child class definition", options: ["class Student extends Person { }", "class Student inherit Person { }", "class Student = Person { }"], answer: 0, explanation: "`extends` is the correct keyword for child classes." },
    { prompt: "Start of an exception-handling block", options: ["if {", "catch {", "try {"], answer: 2, explanation: "Risky code starts inside a `try` block." },
    { prompt: "Print statement combining two variables", options: ['System.out.println(name + " " + modules);', "System.out.println(name, modules);", "print(name + modules);"], answer: 0, explanation: "Java combines values in output with `+` inside `System.out.println`." }
  ]
};
