import type { FastifyInstance } from 'fastify';

export function setGlobalErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((err, req, reply) => {
    if (err.validation) {
      req.log.warn({ err }, 'validation_error');
  
      return reply.code(400).send({ message: 'Validation error', details: err.validation });
    }


    const status = (err as any).statusCode ?? 500;
    if (status >= 500) req.log.error({ err }, 'internal_error');
    else req.log.warn({ err }, 'handled_error');

    return reply.code(status).send({ message: err.message ?? 'Internal Server Error' });
  });
}
