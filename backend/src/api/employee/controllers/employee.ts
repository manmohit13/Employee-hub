import type { Core } from '@strapi/strapi';
import { factories } from '@strapi/strapi';
import { getCurrentUser, isEmployee } from '../../../utils/roles';

const EMPLOYEE_UID = 'api::employee.employee';

// An Employee-role user may only change these fields on their OWN profile
const SELF_EDITABLE_FIELDS = ['firstName', 'lastName', 'phone', 'photo'];

export default factories.createCoreController(
  EMPLOYEE_UID,
  ({ strapi }: { strapi: Core.Strapi }) => ({
    // ---------- GET /api/employees ----------
    // Employees can see the directory, but not anyone's salary
    async find(ctx) {
      const response = await super.find(ctx);
      const user = await getCurrentUser(strapi, ctx);

      if (user && isEmployee(user) && Array.isArray(response.data)) {
        response.data = response.data.map(({ salary, ...rest }: any) => rest);
      }
      return response;
    },

    // ---------- GET /api/employees/:id ----------
    async findOne(ctx) {
      const response = await super.findOne(ctx);
      const user = await getCurrentUser(strapi, ctx);

      if (user && isEmployee(user) && response.data) {
        const own = await strapi.documents(EMPLOYEE_UID).findFirst({
          filters: {
            documentId: { $eq: ctx.params.id },
            user: { id: { $eq: user.id } },
          },
        });
        // Not their own record -> hide salary
        if (!own) {
          const { salary, ...rest } = response.data as any;
          response.data = rest;
        }
      }
      return response;
    },

    // ---------- PUT /api/employees/:id ----------
    async update(ctx) {
      const user = await getCurrentUser(strapi, ctx);

      if (user && isEmployee(user)) {
        const target: any = await strapi.documents(EMPLOYEE_UID).findOne({
          documentId: ctx.params.id,
          populate: ['user'],
        });

        if (!target) return ctx.notFound('Employee not found');
        if (!target.user || target.user.id !== user.id) {
          return ctx.forbidden('You can only edit your own profile');
        }

        // Keep only whitelisted fields (blocks salary, status, department, user, email...)
        const incoming = ctx.request.body?.data ?? {};
        const safeData = Object.fromEntries(
          Object.entries(incoming).filter(([key]) => SELF_EDITABLE_FIELDS.includes(key))
        );
        ctx.request.body = { data: safeData };
      }

      return super.update(ctx);
    },
  })
);