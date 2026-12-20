import os
import re
import mysql.connector

class StudentNotFoundError(Exception):
    pass
class ItemNotFoundError(Exception):
    pass
class OrderValidationError(Exception):
    pass

class student:
    def __init__(self, student_id, name, wallet_balance=0.0):
        self.student_id = student_id
        self.name = name
        self.wallet_balance = wallet_balance

    def deduct_balance(self, amount):
        if amount > self.wallet_balance:
            raise OrderValidationError(f"Insufficient wallet balance for {self.name}")
        else:
            self.wallet_balance -= amount


class MenuItem:
    def __init__(self, item_id, item_name, price, stock=0):
        self.item_id = item_id
        self.item_name = item_name
        self.price = price
        self.stock = stock

    def reduce_stock(self, quantity):
        if quantity <= 0:
            raise OrderValidationError("Quantity must be greate than zero")
        elif quantity > self.stock:
            raise OrderValidationError(f"Only {self.stock} '{self.item_name}' left in stock")
        else:
            self.stock -= quantity



class canteenDB:
    def __init__(self):
        self.conn = mysql.connector.connect(
            host = "localhost",
            user = "root",
            password = "DB_PASSWORD",
            database = "canteen_db"
        )
        self.cursor = self.conn.cursor()

    def get_student(self, student_id):
        sql = "SELECT student_id, name, wallet_balance FROM students WHERE student_id = %s"
        self.cursor.execute(sql, (student_id,))
        row = self.cursor.fetchone()
        if row is None:
            raise StudentNotFoundError("Student not found")
        return student(row[0], row[1], float(row[2]))

    def get_item(self, item_id):
        sql = "SELECT item_id, item_name, price, stock FROM menu_items WHERE item_id = %s"
        self.cursor.execute(sql, (item_id,))
        row = self.cursor.fetchone()
        if row is None:
            raise ItemNotFoundError("Item not found")
        return MenuItem(row[0], row[1], float(row[2]), int(row[3]))

    def place_order(self, student_id, item_id, quantity):
        student = self.get_student(student_id)
        item = self.get_item(item_id)

        total_price = item.price * quantity
        item.reduce_stock(quantity)
        student.deduct_balance(total_price)

        self.cursor.execute(
            "UPDATE students SET wallet_balance = %s WHERE student_id = %s",
            (student.wallet_balance, student_id)
        )
        self.cursor.execute(
            "UPDATE menu_items SET stock = %s WHERE item_id = %s",
            (item.stock, item_id)
        )
        self.cursor.execute(
            "INSERT INTO orders (student_id, item_id, quantity, total_price) VALUES (%s, %s, %s, %s)",
            (student_id, item_id, quantity, total_price)
        )
        self.conn.commit()

    def get_all_orders(self):
        query = """
            SELECT o.order_id, o.student_id, m.item_name, o.quantity, o.total_price
            FROM orders o
            JOIN menu m ON o.item_id = m.item_id
            ORDER BY o.order_id DESC
        """
        self.cursor.execute(query)
        return self.cursor.fetchall()



    def get_all_menu_items(self):
        sql = "SELECT * FROM menu_items"
        self.cursor.execute(sql)
        rows = self.cursor.fetchall()
        return rows
        
        

    def close(self):
        self.cursor.close()
        self.conn.close()