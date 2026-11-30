import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  // PUT /api/user-roles/:id    body: { "roleId": 3 }
  async updateRole(ctx: Context) {
    const userId = Number(ctx.params.id);
    const { roleId } = ctx.request.body ?? {};

    if (!roleId) return ctx.badRequest('roleId is required');

    if (userId === ctx.state.user.id) {
      return ctx.badRequest('You cannot change your own role');
    }

    const role = await strapi.db
      .query('plugin::users-permissions.role')
      .findOne({ where: { id: roleId } });
    if (!role) return ctx.notFound('Role not found');

    const user = await strapi.db
      .query('plugin::users-permissions.user')
      .findOne({ where: { id: userId } });
    if (!user) return ctx.notFound('User not found');

    const updated = await strapi.db.query('plugin::users-permissions.user').update({
      where: { id: userId },
      data: { role: role.id },
    });

    ctx.body = {
      id: updated.id,
      username: updated.username,
      email: updated.email,
      role: role.name,
    };
  },
});