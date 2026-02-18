# Environment Variables Setup

## Required Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Getting Supabase Credentials

1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project or use an existing one
3. Navigate to **Project Settings** > **API**
4. Copy the following:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon/public key** → `VITE_SUPABASE_ANON_KEY`

## Database Setup

### Step 1: Run Initial Migration

In your Supabase Dashboard:
1. Go to **SQL Editor**
2. Create a new query
3. Copy and paste the content from:
   `supabase/migrations/20260218040550_7985b3ef-5e0b-42c3-b497-846d362b63ff.sql`
4. Click **Run**

### Step 2: Run Comprehensive Migration

1. In **SQL Editor**, create another new query
2. Copy and paste the content from:
   `supabase/migrations/20260218100000_comprehensive_case_management.sql`
3. Click **Run**

This will create:
- All necessary tables (cases, hearings, evidence, notifications, etc.)
- Row Level Security policies
- Triggers for automation
- Indexes for performance
- Sample data for testing

## Verify Setup

After running migrations, verify:

1. **Tables Created**:
   - Go to **Table Editor**
   - You should see: profiles, cases, hearings, evidence, notifications, case_activities, case_assignments

2. **RLS Enabled**:
   - Click on any table
   - Check that "Enable RLS" is turned on

3. **Sample Data**:
   - Check the `cases` table
   - You should see 50 sample cases (if no existing data)

## User Roles Setup

### For Testing Different Roles:

1. **Create Test Users** in Supabase Auth:
   - Go to **Authentication** > **Users**
   - Click **Add User**
   - Create users with different emails

2. **Assign Roles**:
   ```sql
   -- In SQL Editor, run:
   UPDATE profiles 
   SET role = 'judge' 
   WHERE user_id = 'user_id_here';

   -- For lawyer:
   UPDATE profiles 
   SET role = 'lawyer' 
   WHERE user_id = 'user_id_here';

   -- For admin:
   UPDATE profiles 
   SET role = 'admin' 
   WHERE user_id = 'user_id_here';
   ```

## Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Access Application**:
   ```
   http://localhost:8080
   ```

## Troubleshooting

### Issue: "Failed to load config"
- **Solution**: Clear node_modules and reinstall
  ```bash
  rm -rf node_modules
  npm install
  ```

### Issue: "Database connection failed"
- **Solution**: Check your .env.local file has correct credentials
- Verify Supabase project is active

### Issue: "No cases showing"
- **Solution**: Run the comprehensive migration to add sample data
- Or manually add cases through the UI

### Issue: "Permission denied" errors
- **Solution**: Check RLS policies are correctly set up
- Verify user role in profiles table

## Production Deployment

### Vercel (Recommended):

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms:

Ensure you set the environment variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Security Notes

⚠️ **Never commit .env.local to version control**

✅ **Best Practices**:
- Use different Supabase projects for dev/staging/production
- Rotate API keys periodically
- Enable RLS on all tables
- Use service role key only in secure backend

## Support

If you encounter issues:
1. Check Supabase logs: **Logs** > **Query Logs**
2. Check browser console for errors
3. Verify environment variables are loaded (`console.log(import.meta.env)` in dev)

## Next Steps

After setup:
1. Create your first user account
2. File a test case
3. Explore the dashboard
4. Test notifications
5. Review analytics

Happy coding! 🚀
