# Database Per Service

Each service owns one MongoDB database:

- Auth: `auth_db`
- Product: `product_db`
- Cart: `cart_db`
- Inventory: `inventory_db`
- Order: `order_db`
- Payment: `payment_db`
- Notification: `notification_db`

Local Docker can use one MongoDB container. Ownership is enforced by connection strings, code
boundaries, reviews, tests, and documentation.
