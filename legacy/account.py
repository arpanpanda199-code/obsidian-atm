
from datetime import date
from transaction import Transaction


class BankAccount:
    DAILY_WITHDRAWAL_LIMIT = 25000

    def __init__(self, account_number, name, pin, balance=0):
        self.account_number = account_number
        self.name = name
        self.__pin = str(pin)
        self.__balance = float(balance)
        self.transactions = []
        self.withdrawals_today = 0
        self.withdrawal_date = str(date.today())

    def verify_pin(self, pin):
        return self.__pin == str(pin)

    def get_balance(self):
        return self.__balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Amount must be positive.")

        self.__balance += amount

        self.transactions.append(
            Transaction("Deposit", amount, self.__balance)
        )

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("Amount must be positive.")

        today = str(date.today())

        if self.withdrawal_date != today:
            self.withdrawals_today = 0
            self.withdrawal_date = today

        if self.withdrawals_today + amount > self.DAILY_WITHDRAWAL_LIMIT:
            raise ValueError("Daily withdrawal limit exceeded.")

        if amount > self.__balance:
            raise ValueError("Insufficient balance.")

        self.__balance -= amount
        self.withdrawals_today += amount

        self.transactions.append(
            Transaction("Withdrawal", amount, self.__balance)
        )

    def transfer(self, receiver, amount):
        if receiver.account_number == self.account_number:
            raise ValueError("Cannot transfer to your own account.")

        if amount <= 0:
            raise ValueError("Amount must be positive.")

        if amount > self.__balance:
            raise ValueError("Insufficient balance.")

        self.__balance -= amount
        receiver.__balance += amount

        self.transactions.append(
            Transaction(
                "Transfer Sent",
                amount,
                self.__balance,
                f"To account {receiver.account_number}"
            )
        )

        receiver.transactions.append(
            Transaction(
                "Transfer Received",
                amount,
                receiver.__balance,
                f"From account {self.account_number}"
            )
        )

    def change_pin(self, old_pin, new_pin):
        if not self.verify_pin(old_pin):
            raise ValueError("Incorrect old PIN.")

        if not str(new_pin).isdigit() or len(str(new_pin)) != 4:
            raise ValueError("PIN must contain exactly 4 digits.")

        self.__pin = str(new_pin)

    def get_transactions(self):
        return self.transactions

    def to_dict(self):
        return {
            "account_number": self.account_number,
            "name": self.name,
            "pin": self.__pin,
            "balance": self.__balance,
            "transactions": [
                transaction.to_dict()
                for transaction in self.transactions
            ],
            "withdrawals_today": self.withdrawals_today,
            "withdrawal_date": self.withdrawal_date
        }

    @classmethod
    def from_dict(cls, data):
        account = cls(
            data["account_number"],
            data["name"],
            data["pin"],
            data["balance"]
        )

        account.transactions = [
            Transaction.from_dict(t)
            for t in data.get("transactions", [])
        ]

        account.withdrawals_today = data.get("withdrawals_today", 0)
        account.withdrawal_date = data.get(
            "withdrawal_date", str(date.today())
        )

        return account
