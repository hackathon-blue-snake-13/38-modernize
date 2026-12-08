# COBOL Account Management System Test Plan

## Purpose and scope

This plan describes observable behavior implemented by the current COBOL
application and can guide later unit and integration tests for the Node.js
version. The application manages one in-memory balance, initialized to
`1000.00` for each process. It does not implement student identifiers or
student-specific account rules.

Run each case in a fresh application process unless the preconditions or steps
say otherwise. The program displays balances with leading zeroes (for example,
`001000.00` represents `1000.00`). Actual Result, Status, and Comments are
intentionally left for testers and stakeholders to complete.

## Test cases

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status (Pass/Fail) | Comments |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TC-001 | Display the initial balance | Start a fresh application process. | 1. Select `1` (View Balance).<br>2. Select `4` (Exit). | The balance inquiry displays `001000.00`. The application returns to the menu after the inquiry. |  |  | Integration: initial state, menu, and balance read. |
| TC-002 | Credit an amount with cents | Start a fresh application process. | 1. Select `2` (Credit Account).<br>2. Enter `125.75`.<br>3. Select `1` (View Balance).<br>4. Select `4` (Exit). | The credit succeeds and displays `001125.75` as the new balance. The subsequent inquiry also displays `001125.75`. |  |  | Unit: addition. Integration: input, balance read/write, and display. |
| TC-003 | Debit less than the available balance | Start a fresh application process. | 1. Select `3` (Debit Account).<br>2. Enter `250.25`.<br>3. Select `1` (View Balance).<br>4. Select `4` (Exit). | The debit succeeds and displays `000749.75` as the new balance. The subsequent inquiry also displays `000749.75`. |  |  | Unit: subtraction. Integration: input, balance read/write, and display. |
| TC-004 | Debit exactly the available balance | Start a fresh application process. | 1. Select `3` (Debit Account).<br>2. Enter `1000.00`.<br>3. Select `1` (View Balance).<br>4. Select `4` (Exit). | The debit succeeds because the balance is greater than or equal to the debit amount. The new balance is `000000.00`; no insufficient-funds message is displayed. |  |  | Unit: debit boundary condition. Integration: full transaction flow. |
| TC-005 | Reject a debit exceeding the balance by one cent | Start a fresh application process. | 1. Select `3` (Debit Account).<br>2. Enter `1000.01`.<br>3. Select `1` (View Balance).<br>4. Select `4` (Exit). | The application displays `Insufficient funds for this debit.` The balance is not changed and the subsequent inquiry displays `001000.00`. |  |  | Unit: insufficient-funds condition. Integration: verify rejected debit does not write a changed balance. |
| TC-006 | Preserve the balance across multiple transactions in one run | Start a fresh application process. | 1. Credit `10.00`.<br>2. Debit `5.00`.<br>3. View the balance.<br>4. Exit. | The credit displays `001010.00`; the debit succeeds and displays `001005.00`; the inquiry displays `001005.00`. |  |  | Integration: verifies each operation reads the latest stored balance. |
| TC-007 | Accept zero-value transactions | Start a fresh application process. | 1. Select `2` and enter `0.00`.<br>2. Select `3` and enter `0.00`.<br>3. View the balance.<br>4. Exit. | Both transactions are reported as successful. The balance remains `001000.00`. |  |  | Current implementation accepts zero; confirm with stakeholders whether this is desired business behavior. |
| TC-008 | Handle an invalid menu choice | Start a fresh application process. | 1. Select `0`.<br>2. Select `1` (View Balance).<br>3. Select `4` (Exit). | The application displays `Invalid choice, please select 1-4.`, shows the menu again, and the balance remains `001000.00`. |  |  | Integration: invalid numeric choice and menu loop. |
| TC-009 | Exit the application | Start a fresh application process. | 1. Select `4` (Exit). | The application displays `Exiting the program. Goodbye!` and terminates without displaying another menu. |  |  | Integration: exit choice and loop termination. |
| TC-010 | Reach the maximum representable balance | Start a fresh application process. | 1. Select `2` (Credit Account).<br>2. Enter `998999.99`.<br>3. Select `1` (View Balance).<br>4. Select `4` (Exit). | The credit succeeds. The new balance and subsequent inquiry both display `999999.99`, the maximum value representable by the balance field. |  |  | Characterization of the six-integer-digit, two-decimal balance field. |
| TC-011 | Reset the balance when the process restarts | Start a fresh application process. | 1. Credit `10.00`.<br>2. Exit the application.<br>3. Start a new process.<br>4. View the balance. | The first process displays `001010.00` after credit. The new process starts with and displays `001000.00`; balances are not persisted between runs. |  |  | Integration: verifies in-memory-only storage lifecycle. |

## Notes for stakeholder review and Node.js test design

- Cases TC-002 through TC-007 cover transaction arithmetic, successful writes,
  debit eligibility, and unchanged balance after a rejected debit. These rules
  can be unit tested separately from the interactive application flow.
- Menu navigation, user input/output, persistence within one run, and process
  restart behavior require integration-level coverage.
- The COBOL source does not define validation behavior for non-numeric input,
  negative transaction amounts, or values that exceed the numeric fields.
  Agree on expected behavior for these inputs before adding corresponding
  business rules or tests in the Node.js application.
