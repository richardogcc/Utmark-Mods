import { published } from '../../lib/published.ts';

export const GET = (): Response => Response.json(published('sky.json'));
