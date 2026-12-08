# COBOL Account Management System

## Overview

The COBOL programs in `src/cobol/` provide a small, interactive account
management system. The menu lets a user view one balance, credit it, or debit
it. The balance is held in memory and starts at `1000.00` each time the
program is run.

## Source files

| File | Purpose and key functions |
| --- | --- |
| [`main.cob`](../src/cobol/main.cob) | `MainProgram` displays the account menu, accepts a choice, and dispatches view, credit, and debit requests to `Operations`. It repeats until the user chooses Exit and reports invalid menu choices. |
| [`operations.cob`](../src/cobol/operations.cob) | `Operations` handles the requested account action. For a balance inquiry, it reads and displays the balance. For a credit, it accepts an amount, reads the balance, adds the amount, writes the result, and displays it. For a debit, it accepts an amount and subtracts it only when sufficient funds are available; otherwise, it displays an insufficient-funds message. |
| [`data.cob`](../src/cobol/data.cob) | `DataProgram` provides the balance storage interface. A `READ` operation copies the stored balance to the caller; a `WRITE` operation replaces the stored balance. The working-storage balance is initialized to `1000.00`. |

## Account business rules

- The account starts with a balance of `1000.00` when the program starts.
- A credit adds the entered amount to the current balance.
- A debit is allowed only when the current balance is greater than or equal to
  the entered amount. A debit that exceeds the balance is rejected without
  changing it.
- The balance and transaction amounts are represented with up to six integer
  digits and two decimal places.
- The balance is stored only in program memory. It is not saved between
  program runs.

## Student-account scope

Although this repository exercise concerns modernizing legacy code, these
COBOL files do not implement student-specific accounts or rules. They contain
no student identifiers, multiple-account lookup, student eligibility checks,
or student-specific transaction limits. The documented rules above are the
generic single-account rules implemented by the source.

## Application data flow

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram

    Note over Data: In-memory balance starts at 1000.00
    loop Until the user chooses Exit
        Main->>User: Display menu
        User->>Main: Enter menu choice
        alt View balance
            Main->>Ops: Call TOTAL
            Ops->>Data: READ balance
            Data-->>Ops: Return current balance
            Ops-->>User: Display current balance
        else Credit account
            Main->>Ops: Call CREDIT
            Ops->>User: Prompt for credit amount
            User->>Ops: Enter amount
            Ops->>Data: READ balance
            Data-->>Ops: Return current balance
            Note over Ops: Add amount to balance
            Ops->>Data: WRITE updated balance
            Ops-->>User: Display new balance
        else Debit account
            Main->>Ops: Call DEBIT
            Ops->>User: Prompt for debit amount
            User->>Ops: Enter amount
            Ops->>Data: READ balance
            Data-->>Ops: Return current balance
            alt Balance covers debit
                Note over Ops: Subtract amount from balance
                Ops->>Data: WRITE updated balance
                Ops-->>User: Display new balance
            else Insufficient funds
                Ops-->>User: Display insufficient-funds message
            end
        else Invalid choice
            Main-->>User: Display invalid-choice message
        else Exit
            Note over Main: Set continue flag to NO
            Main-->>User: Display goodbye message
        end
    end
```
