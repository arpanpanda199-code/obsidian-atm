
class ATM:
    def __init__(self, accounts, database):
        self.accounts = accounts
        self.database = database

    def login(self):
        print("\n===== ATM LOGIN =====")

        for attempt in range(3):
            account_number = input("Account Number: ")
            pin = input("PIN: ")

            account = next(
                (a for a in self.accounts
                 if a.account_number == account_number),
                None
            )

            if account and account.verify_pin(pin):
                print(f"\nWelcome, {account.name}!")
                return account

            print("Invalid account number or PIN.")

        print("Too many failed attempts.")
        return None

    def create_account(self):
        print("\n===== CREATE ACCOUNT =====")

        name = input("Enter your name: ")
        pin = input("Create a 4-digit PIN: ")

        try:
            account = self.database.create_account(
                self.accounts, name, pin
            )

            print("\nAccount created successfully!")
            print("Your account number:", account.account_number)

        except ValueError as e:
            print("Error:", e)

    def menu(self, account):
        while True:
            print("\n===== ATM MENU =====")
            print("1. Check Balance")
            print("2. Deposit")
            print("3. Withdraw")
            print("4. Transfer Money")
            print("5. Transaction History")
            print("6. Change PIN")
            print("7. Logout")

            choice = input("Enter choice: ")

            try:
                if choice == "1":
                    print("Balance: ₹", account.get_balance())

                elif choice == "2":
                    amount = float(input("Enter amount: "))
                    account.deposit(amount)
                    self.database.save_accounts(self.accounts)
                    print("Deposit successful!")

                elif choice == "3":
                    amount = float(input("Enter amount: "))
                    account.withdraw(amount)
                    self.database.save_accounts(self.accounts)
                    print("Withdrawal successful!")

                elif choice == "4":
                    receiver_number = input("Receiver account number: ")

                    receiver = next(
                        (a for a in self.accounts
                         if a.account_number == receiver_number),
                        None
                    )

                    if receiver is None:
                        print("Receiver account not found.")
                        continue

                    amount = float(input("Enter transfer amount: "))
                    account.transfer(receiver, amount)

                    self.database.save_accounts(self.accounts)
                    print("Transfer successful!")

                elif choice == "5":
                    transactions = account.get_transactions()

                    if not transactions:
                        print("No transactions found.")

                    for transaction in reversed(transactions):
                        transaction.display()

                elif choice == "6":
                    old_pin = input("Enter old PIN: ")
                    new_pin = input("Enter new 4-digit PIN: ")

                    account.change_pin(old_pin, new_pin)
                    self.database.save_accounts(self.accounts)

                    print("PIN changed successfully!")

                elif choice == "7":
                    print("Logged out successfully.")
                    break

                else:
                    print("Invalid choice.")

            except ValueError as e:
                print("Error:", e)

            except Exception as e:
                print("Unexpected error:", e)

    def run(self):
        while True:
            print("\n===== WELCOME TO PYTHON BANK =====")
            print("1. Login")
            print("2. Create Account")
            print("3. Exit")

            choice = input("Enter choice: ")

            if choice == "1":
                account = self.login()

                if account:
                    self.menu(account)

            elif choice == "2":
                self.create_account()

            elif choice == "3":
                print("Thank you for using our ATM.")
                break

            else:
                print("Invalid choice.")
