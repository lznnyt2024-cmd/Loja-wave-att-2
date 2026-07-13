import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, ordersTable, productsTable } from "@workspace/db";
import { createBilling, getBillingStatus } from "../lib/abacatepay";
import {
  CreateOrderBody,
  GetOrderParams,
  UpdateOrderParams,
  UpdateOrderBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /orders
router.get("/orders", async (_req, res) => {
  const rows = await db
    .select()
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt));

  res.json(rows);
});

// POST /orders
router.post("/orders", async (req, res) => {
  const body = CreateOrderBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body", details: body.error.flatten() });
    return;
  }

  const { productId, quantity, customerName, customerContact } = body.data;

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, productId));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const totalCents = product.priceCents * quantity;

  // Create the order first (without checkout URL)
  const [order] = await db
    .insert(ordersTable)
    .values({
      productId,
      productName: product.name,
      priceCents: product.priceCents,
      quantity,
      totalCents,
      customerName,
      customerContact,
      status: "PENDING",
    })
    .returning();

  // Try to create AbacatePay billing
  try {
    const host = req.headers.host ?? "localhost";
    const protocol = req.headers["x-forwarded-proto"] ?? req.protocol ?? "https";
    const baseUrl = `${protocol}://${host}`;

    const billing = await createBilling({
      products: [
        {
          externalId: String(order.id),
          name: product.name,
          description: product.description,
          quantity,
          price: product.priceCents,
        },
      ],
      returnUrl: `${baseUrl}/order/${order.id}`,
      completionUrl: `${baseUrl}/order/${order.id}`,
    });

    const [updated] = await db
      .update(ordersTable)
      .set({
        checkoutUrl: billing.url,
        abacatePayBillingId: billing.id,
      })
      .where(eq(ordersTable.id, order.id))
      .returning();

    res.status(201).json(updated);
  } catch {
    // Return order even without checkout URL (payment config may be missing)
    res.status(201).json(order);
  }
});

// GET /orders/:id
router.get("/orders/:id", async (req, res) => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid order ID" });
    return;
  }

  let [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  // Refresh payment status from AbacatePay if pending
  if (order.status === "PENDING" && order.abacatePayBillingId) {
    try {
      const billing = await getBillingStatus(order.abacatePayBillingId);
      if (billing && billing.status !== "PENDING") {
        const newStatus =
          billing.status === "PAID"
            ? "PAID"
            : billing.status === "EXPIRED"
              ? "EXPIRED"
              : billing.status === "CANCELLED"
                ? "CANCELLED"
                : order.status;

        const [updated] = await db
          .update(ordersTable)
          .set({ status: newStatus })
          .where(eq(ordersTable.id, order.id))
          .returning();

        order = updated;
      }
    } catch {
      // Ignore status refresh errors — return order as-is
    }
  }

  res.json(order);
});

// PATCH /orders/:id
router.patch("/orders/:id", async (req, res) => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid order ID" });
    return;
  }

  const body = UpdateOrderBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body", details: body.error.flatten() });
    return;
  }

  const [updated] = await db
    .update(ordersTable)
    .set(body.data)
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(updated);
});

export default router;
