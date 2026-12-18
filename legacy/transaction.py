
from datetime import datetime
import uuid


class Transaction:
    def __init__(self, transaction_type, amount, balance, details=""):
        self.transaction_id = "TXN-" + uuid.uuid4().hex[:10].upper()
        self.transaction_type = transaction_type
        self.amount = amount
        self.balance = balance
        self.details = details
        self.timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    def to_dict(self):
        return {
            "transaction_id": self.transaction_id,
            "transaction_type": self.transaction_type,
            "amount": self.amount,
            "balance": self.balance,
            "details": self.details,
            "timestamp": self.timestamp
        }

    @classmethod
    def from_dict(cls, data):
        transaction = cls(
            data["transaction_type"],
            data["amount"],
            data["balance"],
            data.get("details", "")
        )
        transaction.transaction_id = data["transaction_id"]
        transaction.timestamp = data["timestamp"]
        return transaction

    def display(self):
        print(f"ID: {self.transaction_id}")
        print(f"Type: {self.transaction_type}")
        print(f"Amount: ₹{self.amount:.2f}")
        print(f"Balance: ₹{self.balance:.2f}")
        print(f"Details: {self.details}")
        print(f"Date: {self.timestamp}")
        print("-" * 35)
