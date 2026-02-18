# न्यायFlow - National Judiciary Management System

A comprehensive legal case management platform designed to improve transparency, reduce manual workload, and minimize case delays in district courts across India.

## 🌟 Features Implemented

### 1. Case Registration System
- **User-friendly case filing interface** with real-time form validation
- Support for multiple case types: Civil, Criminal, Family, Labour, Constitutional
- Automatic case number generation
- Priority classification (Low, Medium, High, Urgent)
- Integration with Supabase for persistent storage

#### How to Use:
1. Navigate to "Add Case" from the sidebar
2. Fill in all required fields (marked with *)
3. Select case type, court, and priority level
4. Toggle "Mark as Urgent" for time-sensitive cases
5. Submit to register the case in the system

### 2. Real-Time Case Tracking
- **Live case status monitoring** with automatic updates
- **Phase tracking**: Initial Filing → Evidence Collection → Pre-Trial → Trial → Arguments → Judgment → Closed
- **Evidence status tracking**: Pending, Submitted, Verified, Accepted, Rejected
- **Hearing schedule display** with next hearing alerts
- **Activity timeline** showing all case events

#### Case Phases:
1. **Initial Filing**: Case registered and assigned
2. **Evidence Collection**: Gathering and submitting evidence
3. **Pre-Trial**: Preliminary hearings and motions
4. **Trial**: Main hearing proceedings
5. **Arguments**: Final arguments presentation
6. **Judgment**: Decision pending/delivered
7. **Closed**: Case resolved or dismissed

### 3. Color-Coded Priority System
Priority levels with visual indicators:
- 🔴 **Urgent**: Red badge - Immediate attention required
- 🟠 **High**: Orange badge - High priority cases
- 🟡 **Medium**: Yellow badge - Standard priority
- 🟢 **Low**: Green badge - Low priority

**Delay Flagging**:
- Cases pending > 180 days are automatically flagged
- Visual warning indicators on dashboard
- Delay reason tracking

### 4. Role-Based Dashboards

#### User Dashboard
- View own filed cases
- Track case status and progress
- Receive notifications for hearings
- Submit evidence documents

#### Lawyer Dashboard
- View assigned cases
- Access to all case details
- Manage evidence submissions
- Collaborate with clients

#### Judge Dashboard
- Complete case overview
- Schedule and manage hearings
- Verify and approve evidence
- Update case status and phases
- Access to all system cases

#### Features Available by Role:
| Feature | User | Lawyer | Judge | Admin |
|---------|------|--------|-------|-------|
| File Cases | ✓ | ✓ | ✓ | ✓ |
| View Own Cases | ✓ | ✓ | ✓ | ✓ |
| View All Cases | - | - | ✓ | ✓ |
| Schedule Hearings | - | - | ✓ | ✓ |
| Verify Evidence | - | - | ✓ | ✓ |
| Update Case Status | - | - | ✓ | ✓ |

### 5. Analytics Dashboard

#### Key Metrics:
- **Total Cases**: Overall case count with pending breakdown
- **Resolution Rate**: Percentage of resolved cases
- **Average Scheduling Delay**: Days beyond target (120 days)
- **Delay Flagged Cases**: Cases exceeding time limits

#### Visual Analytics:
- Case type distribution charts
- Pending vs. resolved cases comparison
- Priority-wise case breakdown
- Temporal trends visualization

### 6. Automated Scheduling System

**AI-Powered Scheduling Suggestions**:
- Analyzes existing hearing schedule
- Identifies cases needing scheduling
- Suggests optimal dates to avoid clustering
- Considers case priority levels
- Maximizes court utilization (3 hearings/day max)

**Benefits**:
- Reduces scheduling conflicts
- Minimizes case delays
- Optimizes judge workload
- Improves courtroom efficiency

### 7. Notification System

**Real-Time Notifications for**:
- 📅 **Hearing Scheduled**: 24 hours before hearing
- 📝 **Case Updates**: Status and phase changes
- 📎 **Evidence Submitted**: New evidence added
- ⚖️ **Case Assigned**: New case assignment
- ⏰ **Deadlines**: Approaching deadlines
- 🔄 **Adjournments**: Hearing rescheduled
- ✅ **Resolution**: Case closed/resolved

**Notification Features**:
- Unread count badge
- Mark individual as read
- Mark all as read
- Auto-refresh every 30 seconds
- Dropdown menu with recent notifications

## 🗄️ Database Schema

### Tables Created:
1. **cases**: Core case information
2. **hearings**: Hearing schedules and outcomes
3. **evidence**: Evidence documents and status
4. **notifications**: User notifications
5. **case_activities**: Activity log/timeline
6. **case_assignments**: Multi-lawyer assignments
7. **profiles**: User profiles with roles

### Key Features:
- Row Level Security (RLS) policies
- Automatic timestamps
- Activity logging triggers
- Notification automation
- Performance indexes

## 🚀 Setup Instructions

### Prerequisites:
- Node.js 18+ or Bun
- Supabase account
- Git

### Installation Steps:

1. **Clone the repository**:
```bash
git clone <repository-url>
cd nyayflow
```

2. **Install dependencies**:
```bash
npm install
# or
bun install
```

3. **Configure Supabase**:
   - Create a new Supabase project
   - Copy `.env.example` to `.env.local`
   - Add your Supabase URL and anon key

4. **Run migrations**:
```bash
# In Supabase Dashboard > SQL Editor
# Run all migration files in order
```

5. **Start development server**:
```bash
npm run dev
# or
bun run dev
```

6. **Access the application**:
```
http://localhost:8080
```

## 📱 Usage Guide

### For Users (Petitioners):
1. **Register/Login** to the system
2. **File a New Case** via "Add Case" page
3. **Track Progress** on the dashboard
4. **Receive Notifications** for hearings
5. **View Case Details** by clicking on any case

### For Lawyers:
1. **Login** with lawyer credentials
2. **View Assigned Cases** on dashboard
3. **Submit Evidence** for cases
4. **Prepare for Hearings** using case timeline
5. **Collaborate** with clients

### For Judges:
1. **Login** with judge credentials
2. **Review All Cases** in the system
3. **Schedule Hearings** for pending cases
4. **Verify Evidence** submissions
5. **Update Case Status** and phases
6. **Use Analytics** for workload management

## 🔐 Security Features

- **Row Level Security (RLS)**: User-specific data access
- **Role-based permissions**: Function-level access control
- **Authenticated API calls**: All requests require authentication
- **Encrypted storage**: Supabase handles encryption
- **Audit trail**: Complete activity logging

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode**: Toggle between light and dark themes
- **Ashoka Chakra Background**: Indian cultural elements
- **Saffron Accents**: National color scheme
- **Smooth Animations**: Framer Motion powered
- **Loading States**: Clear feedback during operations
- **Error Handling**: User-friendly error messages

## 📊 Key Performance Indicators (KPIs)

The system tracks:
- Average case resolution time
- Scheduling efficiency
- Delay reduction percentage
- Evidence verification time
- Hearing attendance rate
- Case type distribution
- Court utilization rate

## 🛠️ Technology Stack

- **Frontend**: React + TypeScript + Vite
- **UI Library**: Shadcn/ui + Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: TanStack Query (React Query)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time Updates**: Supabase Realtime
- **Date Handling**: date-fns
- **Charts**: Recharts

## 🔄 Data Flow

```
User Input → React Component → Custom Hook → Supabase Client
                    ↓
              TanStack Query Cache
                    ↓
           Real-time Updates (Subscriptions)
                    ↓
              UI Auto-refresh
```

## 📈 Future Enhancements

Potential additions:
- [ ] Document upload and storage
- [ ] Video conferencing integration
- [ ] SMS/Email notifications
- [ ] Multi-language support
- [ ] Case assignment algorithm
- [ ] Lawyer rating system
- [ ] Court calendar view
- [ ] Export reports (PDF/Excel)
- [ ] Mobile app (React Native)
- [ ] Chatbot for FAQs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Support

For help and questions:
- Create an issue on GitHub
- Contact: support@nyayflow.in
- Documentation: https://docs.nyayflow.in

## 🙏 Acknowledgments

- Indian Judiciary System
- Open Source Community
- Supabase Team
- Shadcn UI Contributors

---

**Made with ❤️ for the Indian Judicial System**

*Reducing delays, Improving transparency, Ensuring justice*
