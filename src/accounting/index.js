'use strict';

const readline = require('node:readline');

const STARTING_BALANCE_CENTS = 100_000;
const MAX_BALANCE_CENTS = 99_999_999;
const MAX_AMOUNT_CENTS = 99_999_999;

function formatBalance(balanceCents) {
  const dollars = Math.floor(balanceCents / 100);
  const cents = balanceCents % 100;
  return `${String(dollars).padStart(6, '0')}.${String(cents).padStart(2, '0')}`;
}

function parseAmount(input) {
  const match = input.trim().match(/^(\d{1,6})(?:\.(\d{1,2}))?$/);
  if (!match) {
    return null;
  }

  const dollars = Number(match[1]);
  const cents = Number((match[2] ?? '').padEnd(2, '0'));
  const amountCents = dollars * 100 + cents;
  return amountCents <= MAX_AMOUNT_CENTS ? amountCents : null;
}

async function runAccountApplication() {
  const interface_ = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  let balanceCents = STARTING_BALANCE_CENTS;

  async function askForAmount(prompt) {
    const input = await interface_.question(prompt);
    const amountCents = parseAmount(input);
    if (amountCents === null) {
      console.log('Invalid amount. Enter a non-negative amount with up to 6 digits and 2 decimal places.');
      return null;
    }
    return amountCents;
  }

  try {
    let running = true;
    while (running) {
      const choice = await interface_.question(
        '--------------------------------\n' +
        'Account Management System\n' +
        '1. View Balance\n' +
        '2. Credit Account\n' +
        '3. Debit Account\n' +
        '4. Exit\n' +
        '--------------------------------\n' +
        'Enter your choice (1-4): ',
      );

      switch (choice.trim()) {
        case '1':
          console.log(`Current balance: ${formatBalance(balanceCents)}`);
          break;
        case '2': {
          const amountCents = await askForAmount('Enter credit amount: ');
          if (amountCents === null) {
            break;
          }
          if (balanceCents + amountCents > MAX_BALANCE_CENTS) {
            console.log('Credit would exceed the maximum balance.');
            break;
          }
          balanceCents += amountCents;
          console.log(`Amount credited. New balance: ${formatBalance(balanceCents)}`);
          break;
        }
        case '3': {
          const amountCents = await askForAmount('Enter debit amount: ');
          if (amountCents === null) {
            break;
          }
          if (balanceCents >= amountCents) {
            balanceCents -= amountCents;
            console.log(`Amount debited. New balance: ${formatBalance(balanceCents)}`);
          } else {
            console.log('Insufficient funds for this debit.');
          }
          break;
        }
        case '4':
          running = false;
          break;
        default:
          console.log('Invalid choice, please select 1-4.');
      }
    }

    console.log('Exiting the program. Goodbye!');
  } finally {
    interface_.close();
  }
}

if (require.main === module) {
  runAccountApplication().catch((error) => {
    console.error('Unable to run the account management application:', error);
    process.exitCode = 1;
  });
}

//comment
