# Rekuver - Surgical Care Platform

A full-stack web application built with Next.js 14, TypeScript, TailwindCSS, Prisma, and Supabase for connecting patients with doctors and hospitals for surgical procedures.

## 🚀 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: PostgreSQL with Prisma ORM
- **Backend as a Service**: Supabase
- **Authentication**: Supabase Auth

## 📁 Project Structure

```
rekuver-app/
├── app/                    # Next.js App Router pages
├── components/             # Reusable React components
├── lib/                    # Utility libraries
│   ├── supabase/          # Supabase client configuration
│   └── prisma.ts          # Prisma client configuration
├── prisma/                 # Prisma schema and migrations
└── public/                 # Static assets
```

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database (or Supabase account)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd rekuver-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Copy the example environment file
cp .env.example .env.local

# Edit .env.local with your actual values
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
DATABASE_URL=your_postgresql_connection_string
MESSAGEBIRD_API_KEY=your_messagebird_api_key
MESSAGEBIRD_ORIGINATOR=your_sender_id
MESSAGEBIRD_FLOW_ID=optional_flow_identifier
MESSAGEBIRD_STATUS_WEBHOOK_URL=https://your-domain/api/webhook/messagebird/status
NOTIFICATION_BATCH_SIZE=25
```

4. Set up the database:
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations (when schema is ready)
npx prisma migrate dev
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🗄️ Database Schema

The project uses a PostgreSQL database with the following main entities:
- **Hospital**: Hospital information
- **Doctor**: Doctor profiles and specializations
- **Surgery**: Available surgery types
- **Patient**: Patient information linked to auth
- **Appointment**: Scheduling system
- **Surgery Procedures**: Links appointments to specific surgery offerings

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npx prisma studio` - Open Prisma Studio (database GUI)
- `npx prisma generate` - Generate Prisma client
- `npx prisma migrate dev` - Run database migrations
- `npm run notifications:send` - Trigger the MessageBird SMS worker

## 📡 SMS Notifications

- Use `POST /api/notify` to queue an SMS by providing `phone`, `template`, and `variables`.
- A cron or scheduler should invoke `npm run notifications:send` regularly to deliver pending messages.
- Configure MessageBird to call `/api/webhook/messagebird/status` for delivery receipts so notification rows update to `delivered` or `failed`.

## 📝 Next Steps

1. Set up the complete database schema in Supabase
2. Implement user authentication flows
3. Create the surgeries search page
4. Build the patient dashboard
5. Add appointment booking functionality

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.