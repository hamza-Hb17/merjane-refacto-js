import type { FastifyInstance } from 'fastify';
import { and, eq, gt, sql } from 'drizzle-orm';
import { orders, products } from '@/plugins/db/schema';

export function orderController(app: FastifyInstance) {
  const db = app.diContainer.resolve('db'); // Drizzle
  const ps = app.diContainer.resolve('ps'); // vos side-effects/services


  async function processOrder(orderId: number) {
    return db.transaction(async (tx) => {
        const order = (await tx.query.orders
			.findFirst({
				where: eq(orders.id, orderId),
				with: {
					products: {
						columns: {},
						with: {
							product: true,
						},
					},
				},
			}))!;
		console.log(order);
		const ids: number[] = [request.params.orderId];
		const {products: productList} = order;

		if (productList) {
			for (const {product: p} of productList) {
				switch (p.type) {
					case 'NORMAL': {
						if (p.available > 0) {
							p.available -= 1;
							await tx.update(products).set(p).where(eq(products.id, p.id));
						} else {
							const {leadTime} = p;
							if (leadTime > 0) {
								await ps.notifyDelay(leadTime, p);
							}
						}

						break;
					}

					case 'SEASONAL': {
						const currentDate = new Date();
						if (currentDate > p.seasonStartDate! && currentDate < p.seasonEndDate! && p.available > 0) {
							p.available -= 1;
							await tx.update(products).set(p).where(eq(products.id, p.id));
						} else {
							await ps.handleSeasonalProduct(p);
						}

						break;
					}

					case 'EXPIRABLE': {
						const currentDate = new Date();
						if (p.available > 0 && p.expiryDate! > currentDate) {
							p.available -= 1;
							await tx.update(products).set(p).where(eq(products.id, p.id));
						} else {
							await ps.handleExpiredProduct(p);
						}

						break;
					}
				}
			}
		}

      return { orderId: order.id };
    });
  }

  return { processOrder };
}

export type OrderService = ReturnType<typeof orderController>;
