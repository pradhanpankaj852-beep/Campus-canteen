# Campus Canteen Pre-Order API

A RESTful backend service built with **Python, FastAPI, Pydantic, and MySQL** that lets students browse canteen menu items, place pre-orders, and track order records with relational data integrity.

---

## Key Features

- **Menu & Inventory Lookup:** Serves available campus canteen menu items and pricing through a dedicated `GET /menu` endpoint.
- **Pre-Order Management:** Validates incoming order payloads (`OrderRequest`) with Pydantic and records multi-item customer orders in MySQL.
- **Relational Data Integrity:** Connects menu items, customer orders, and order line items using normalized MySQL tables and `FOREIGN KEY` constraints.
- **Order Tracking:** Retrieves active and past orders cleanly via `GET /orders`.
- **Interactive API Docs:** Automatic request validation and live endpoint testing through Swagger UI (`/docs`).

---

## Tech Stack

- **Backend:** Python, FastAPI, Pydantic, Uvicorn
- **Database:** MySQL (Normalized Tables, Foreign Keys, SQL Reporting Queries)
- **Tools:** Git, GitHub, Swagger / OpenAPI

---

## API Endpoints

| Method | Endpoint | Summary | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/orders` | View All Orders | Retrieves all recorded canteen pre-orders |
| `POST` | `/orders` | Create Order | Validates and creates a new customer pre-order (`OrderRequest`) |
| `GET` | `/menu` | Menu Item | Fetches available canteen menu items and details |

---

## Screenshots

### Swagger UI (`/docs`)
![Swagger UI Endpoints](screenshots/swagger-ui.png)

### Sample API Response (`GET /orders` or `GET /menu`)
![API Response Output](screenshots/api-response.png)

---

## Local Setup & Installation

### 1. Clone the Repository
```bash
git clone [https://github.com/pradhanpankaj852-beep/campus-canteen-api.git](https://github.com/pradhanpankaj852-beep/campus-canteen-api.git)
cd campus-canteen-api