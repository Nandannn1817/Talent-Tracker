# Talent Tracker

An elite athletic telemetry and performance analysis platform built for modern sports organizations. Talent Tracker bridges the gap between athletes, coaches, and recruiters by providing real-time trial logging, performance trends, and dynamic shortlisting capabilities.

![App Preview](https://via.placeholder.com/1200x600?text=Talent+Tracker+Preview)

## Core Features

- **Role-Based Architecture:** Dedicated experiences tailored for Coaches, Students (Athletes), and Scouts.
- **Coach Dashboard:** Efficiently log trial scores, assign badges, and track team performance metrics dynamically.
- **Student Dashboard:** Athletes can monitor their own progress, view earned badges, review historical trial charts, and personalize their biography.
- **Scout Dashboard:** Seamlessly search, filter, and review prospective athletes. Add athletes to personalized shortlists ("Starring") and record private scouting notes securely.
- **Performance Visualization:** In-depth, interactive area charts (powered by Recharts) visualize scoring trends over time.
- **Modern & Responsive UI:** Fully responsive design with glass-morphic elements, highly polished micro-interactions using Framer Motion (`motion/react`), and Lucide React icons.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS V4
- **Animations:** Framer Motion (`motion/react`)
- **Charting:** Recharts
- **Icons:** Lucide React
- **Backend/Database:** Supabase (PostgreSQL + Auth)
- **Deployment Build Tools:** Vite

## Prerequisites

Before running the application locally, ensure you have the following installed:

- [Node.js](https://nodejs.org/en/) (v18 or higher recommended)
- `npm`, `yarn`, or `pnpm`
- A [Supabase](https://supabase.com/) account and project.

## Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone <your-repository-url>
   cd talent-tracker
   ```

2. **Install Dependencies**
   Using npm:
   ```bash
   npm install
   ```

3. **Environment Setup**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your Supabase variables. You can find these in your Supabase Project Settings -> API.
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Configuration**
   The project includes a `supabase_schema.sql` file. You need to run this SQL in your Supabase SQL Editor to spin up the necessary tables (`profiles`, `athletes`, `trials`, etc.) and Row Level Security (RLS) policies.
   - Go to your Supabase Project Dashboard.
   - Navigate to **SQL Editor**.
   - Copy the contents of `supabase_schema.sql` and run it.

5. **Start the Development Server**
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:3000`.

## Scripts

- **`npm run dev`**: Starts the Vite development server on port 3000.
- **`npm run build`**: Compiles TypeScript and builds the app for production into the `dist/` directory.
- **`npm run preview`**: Uses Vite to preview the production build locally.
- **`npm run lint`**: Runs TypeScript type checking.
- **`npm run clean`**: Removes the build directory.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
