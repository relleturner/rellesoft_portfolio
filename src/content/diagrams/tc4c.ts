import { defineDiagram } from '#lib/domain/diagram.ts';

/**
 * TC4C, as its public repository's README and source describe it (frontend/src, backend/server.js,
 * backend/routes, backend/controllers). No hostnames or deployment details.
 */
export const tc4c = defineDiagram({
	id: 'tc4c',
	title: 'TC4C: from a reservation in the cart to a verified order',
	description:
		'React pages read and write through Redux Toolkit, whose RTK Query layer calls the Express API with an HTTP-only JWT cookie. Protected routes pass through auth middleware that loads the user and checks the admin flag before reaching the controllers. Controllers store users, events, orders and bookings in MongoDB and ask PayPal to verify each payment; image uploads stream to Cloudinary.',
	layers: [
		{ id: 'browser', label: 'Browser' },
		{ id: 'api', label: 'Express API' },
		{ id: 'handlers', label: 'Handlers' },
		{ id: 'services', label: 'Data and services' }
	],
	nodes: [
		{ id: 'pages', label: 'React pages', detail: 'Vite · React Router', layer: 'browser' },
		{ id: 'store', label: 'Redux Toolkit', detail: 'RTK Query · cart · auth', layer: 'browser' },
		{ id: 'routers', label: 'Express API', detail: '5 routers under /api', layer: 'api' },
		{ id: 'auth', label: 'Auth middleware', detail: 'JWT cookie · admin flag', layer: 'api' },
		{
			id: 'controllers',
			label: 'Controllers',
			detail: 'prices set from the DB',
			layer: 'handlers'
		},
		{ id: 'upload', label: 'Upload route', detail: 'multer · images only', layer: 'handlers' },
		{ id: 'mongo', label: 'MongoDB', detail: 'Mongoose · 4 models', layer: 'services' },
		{ id: 'paypal', label: 'PayPal API', detail: 'verifies each payment', layer: 'services' },
		{ id: 'cloudinary', label: 'Cloudinary', detail: 'hosts uploaded images', layer: 'services' }
	],
	edges: [
		{ from: 'pages', to: 'store', kind: 'call', label: 'hooks and dispatch' },
		{ from: 'store', to: 'routers', kind: 'call', label: 'REST with JWT cookie' },
		{ from: 'routers', to: 'auth', kind: 'call', label: 'protected routes' },
		{ from: 'routers', to: 'controllers', kind: 'call', label: 'public reads' },
		{ from: 'routers', to: 'upload', kind: 'call', label: '/api/upload' },
		{ from: 'auth', to: 'controllers', kind: 'call', label: 'user attached' },
		{ from: 'controllers', to: 'mongo', kind: 'read', label: 'Mongoose models' },
		{ from: 'controllers', to: 'paypal', kind: 'call', label: 'verify transaction' },
		{ from: 'upload', to: 'cloudinary', kind: 'call', label: 'upload stream' }
	],
	facts: [
		{ value: '5', label: 'API routers mounted under /api' },
		{ value: '4', label: 'Mongoose models' },
		{ value: '10', label: 'login attempts allowed per 15 minutes' }
	]
});
