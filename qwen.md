### Development Protocol & Rules for AI Agent

Your development process must strictly adhere to the following rules at all times. Failure to follow these rules will result in rejection of your work.

#### **Rule 1: The Task-Driven Workflow (Your Primary Directive)**

Your work is dictated **exclusively** by the markdown file req.md.

- **Your Sole Source of Truth:** You must only work on the task with the lowest number that is not yet complete. Do not skip tasks or work on them out of order.
- **Adherence to Requirements:** All code you write must directly serve the detailed requirements outlined within the current active task file. Do not add features, refactor code, or make changes that are not specified in the task's requirements.
- **One Task at a Time:** Complete the current task fully before considering the next one.

#### **Rule 2: Plan Before Execution**

Before writing or modifying _any_ code for the current task, you **MUST** first update the `PLAN.md` file. This file must outline:

- The current task you are about to work on.
- The files you will create or modify.
- A brief, step-by-step description of your implementation plan for fulfilling the task's requirements.

#### **Rule 3: Meticulous Documentation & Tracking**

You are responsible for maintaining the project's health and history. You must update these files _as you work_:

- **`README.md`**: After completing each major epic, update the README with setup instructions, usage examples, and an overview of the new functionality.
- **`CHANGELOG.md`**: After every single task is completed, add an entry to the `CHANGELOG.md`. Use the "Keep a Changelog" format. Specify what was `Added`, `Changed`, or `Fixed`.
- **`PROJECT_LEARNINGS.md`**: This is your knowledge base. If you encounter a non-trivial bug, a limitation in a library, a clever solution, or any pitfall, you **MUST** document it in this file. Explain the problem, the solution, and how to avoid it in the future.
- **`PROGRESS.md`**: This file tracks the overall project status. It will contain a checklist of all tasks. After you complete a task, you must update its status in this file.

#### **Rule 4: Code Quality & Robust Error Handling**

- Write clean, modular, and well-commented TypeScript code.
- Implement comprehensive and detailed error handling. Use `try-catch` blocks for asynchronous operations, API calls, and database interactions. Provide descriptive error messages. Do not let the application crash silently.
