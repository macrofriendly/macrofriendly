// Deletes the calling user's account. Their rows in public tables are removed
// by the "on delete cascade" foreign keys on user_id.
import { withSupabase } from 'npm:@supabase/server@1'

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method !== 'POST') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 })
    }

    const userId = ctx.userClaims?.id
    if (!userId) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { error } = await ctx.supabaseAdmin.auth.admin.deleteUser(userId)
    if (error) {
      console.error('delete-account failed', error)
      return Response.json({ error: 'Could not delete account' }, { status: 500 })
    }

    return Response.json({ deleted: true })
  }),
}