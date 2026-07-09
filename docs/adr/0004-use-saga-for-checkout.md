# ADR 0004: Use Saga For Checkout

Status: Accepted

Checkout spans cart, product, inventory, payment, order, and notification concerns. Order Service
orchestrates the Saga so compensating actions are explicit and observable.
