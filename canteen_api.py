from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title = "Campus Canteen Pre-Order API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from canteen_db import(
    canteenDB,
    StudentNotFoundError,
    ItemNotFoundError,
    OrderValidationError,
)

class OrderRequest(BaseModel):
    student_id: str
    item_id: int   
    quantity: int

@app.get("/orders")
def view_all_orders():
    db = canteenDB()
    try:
        rows = db.get_all_orders()
        return[
            {
                "order_id": row[0],
                "student_id": row[1],
                "item_name": row[2],
                "quantity": row[3],
                "total_price": float(row[4]),
            }
            for row in rows
        ]
    finally:
        db.close()

@app.post("/orders", status_code = 201)
def create_order(order: OrderRequest):
    db = canteenDB()
    try:
        db.place_order(order.student_id, order.item_id, order.quantity)
        return{"Message": "Order placed successfully", "order":order}
    except (StudentNotFoundError, ItemNotFoundError) as e:
        raise HTTPException(status_code=404, detail = str(e))
    except OrderValidationError as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        db.close()


@app.get("/menu")
def menu_item():
    db = canteenDB()
    try:
        rows = db.get_all_menu_items()
        return[
            {
                "item_id": row[0],
                "item_name": row[1],
                "price": float(row[2]),
                "stock": row[3]
            }
            for row in rows
        ]
    finally:
        db.close()