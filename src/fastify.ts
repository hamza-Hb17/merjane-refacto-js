import fastify from 'fastify';
import {asValue} from 'awilix';
import { validatorCompiler, serializerCompiler } from 'fastify-type-provider-zod';

import {awilixPlugin} from './di/awilix.plugin.js';
import {configureDiContext} from './di/di.context.js';
import shutdownPlugin from './shutdown/shutdown.plugin.js';
import {drizzlePlugin} from './plugins/db/drizzle.plugin.js';
import ordersRoutes from './routes/orders';
import { makeOrderService } from './services/orderService';
import { setGlobalErrorHandler } from './errors';

export async function buildFastify() {
	const server = fastify();

	server.setValidatorCompiler(validatorCompiler);
	server.setSerializerCompiler(serializerCompiler);

	await server.register(awilixPlugin());
	await server.register(drizzlePlugin);
	await server.register(shutdownPlugin);
	await server.register(configureDiContext);

	await server.register(ordersRoutes, { prefix: '/orders' });

	server.addHook('onRequest', async request => {
		request.diScope.register({
			logger: asValue(request.log),
		});
	});

	setGlobalErrorHandler(server);
	
	return server;
}
