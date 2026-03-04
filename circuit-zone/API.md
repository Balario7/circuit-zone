# Circuit-Zone API Documentation

## Base URL
`http://localhost:5000/api`

## Authentication (`/auth`)

### Register User
- **URL:** `/register`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "customer"
  }
  ```
- **Description:** Registers a new user (customer, seller, or admin).

### Login User
- **URL:** `/login`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Description:** Authenticates user and returns a cookie-based JWT.

---

## Products (`/products`)

### Get All Products
- **URL:** `/`
- **Method:** `GET`
- **Description:** Retrieves all available products.

### Create Product (Seller Only)
- **URL:** `/`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "name": "IC-101",
    "brand": "Electro",
    "category": "IC",
    "description": "Powerful IC",
    "price": 20,
    "stockQuantity": 100
  }
  ```

---

## Cart (`/cart`)

### Add to Cart
- **URL:** `/`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "productId": "...",
    "quantity": 1
  }
  ```

---

## Orders & Payments (`/orders`)

### Place Order
- **URL:** `/`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "shippingAddress": {
      "street": "123 Main St",
      "city": "Mumbai",
      "zip": "400001",
      "country": "India"
    }
  }
  ```

### Mock Payment
- **URL:** `/:id/pay`
- **Method:** `POST`
- **Body:** `{"outcome": "SUCCESS"}`

---

## Admin Control (`/admin`)

### Get Platform Analytics
- **URL:** `/analytics`
- **Method:** `GET`
- **Description:** Returns total sales, revenue, commission, and counts.
