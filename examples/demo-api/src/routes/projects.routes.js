/**
 * Demo API — Projects Routes
 */
import { createProjectSchema } from '../schemas/project.schema.js';
import * as projectsService from '../services/projects.service.js';
import { requireAuth, getClientIP } from '../middleware/auth.js';
import { logAction } from '../services/audit.service.js';

export async function create(req) {
    const user = await requireAuth(req);
    if (!user) {
        return new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }), {
            status: 401, headers: { 'Content-Type': 'application/json' },
        });
    }

    const body = await req.json();
    const validated = createProjectSchema.parse(body);

    const project = projectsService.createProject({
        ...validated,
        owner_id: user.user_id,
    });

    logAction({
        user_id: user.user_id,
        action: 'CREATE',
        resource: 'project',
        resource_id: project?.id,
        ip_address: getClientIP(req),
    });

    return new Response(JSON.stringify({ data: project }), {
        status: 201, headers: { 'Content-Type': 'application/json' },
    });
}

export async function list(_req) {
    const projects = projectsService.listProjects();
    return new Response(JSON.stringify({ data: projects }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
    });
}
