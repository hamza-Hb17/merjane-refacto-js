
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';


const ParamsSchema = z.object({
    orderId: z.coerce.number().int().positive(),
  });

  
const ordersRoutes: FastifyPluginAsync  = async (app) => {
  
    app.withTypeProvider().post(
      '/orders/:orderId/process',
      {
        schema: {
          params: ParamsSchema,
          response: {
            200: z.object({ 
                orderId: z.number().int().positive()
            }),
          },
        },
      },
      async (req, reply) => {
        const { orderId } = req.params as z.infer<typeof ParamsSchema>;
        const res = await app.services.order.processOrder(orderId);
        return reply.send(res);
      },
    );
  };
  export default ordersRoutes;
