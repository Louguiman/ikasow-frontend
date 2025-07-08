# 🏠 Ikasow Property Portal

A modern, responsive property management platform built with React, TypeScript, and Vite. This application provides a comprehensive solution for property listings, management, and real estate operations.

## ✨ Features

- 🔐 User Authentication & Authorization
- 🏢 Property Listings with Advanced Filtering
- 📱 Responsive Design for All Devices
- 📊 Interactive Dashboards
- 🔄 Real-time Updates
- 📝 Property Management Tools
- 📱 Mobile-First Approach

## 🚀 Tech Stack

### Frontend
- ⚡ [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling
- ⚛️ [React 18](https://reactjs.org/) - A JavaScript library for building user interfaces
- 💅 [Tailwind CSS](https://tailwindcss.com/) - A utility-first CSS framework
- 🎨 [shadcn/ui](https://ui.shadcn.com/) - Beautifully designed components
- 📊 [Recharts](https://recharts.org/) - Chart library built on React components
- 🔄 [TanStack Query](https://tanstack.com/query/latest) - Data synchronization
- 📝 [React Hook Form](https://react-hook-form.com/) - Form validation
- 📅 [date-fns](https://date-fns.org/) - Date utility library

### Backend
- 🐘 [PostgreSQL](https://www.postgresql.org/) - Primary database
- 🔄 [Supabase](https://supabase.com/) - Backend as a Service
- 🔄 [Redis](https://redis.io/) - Caching & real-time features
- 🚀 [Node.js](https://nodejs.org/) - JavaScript runtime

### DevOps
- 🐳 [Docker](https://www.docker.com/) - Containerization
- 🚢 [Docker Compose](https://docs.docker.com/compose/) - Multi-container orchestration
- 🔄 [Nginx](https://www.nginx.com/) - Reverse proxy & load balancing
- 🔒 [Let's Encrypt](https://letsencrypt.org/) - SSL/TLS certificates

## 🛠️ Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [pnpm](https://pnpm.io/) (v8 or later)
- [Docker](https://www.docker.com/) (v20 or later) & [Docker Compose](https://docs.docker.com/compose/install/)
- [Git](https://git-scm.com/)

## 🚀 Getting Started

### Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ikasow-property-portal.git
   cd ikasow-property-portal
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Update the environment variables in .env.local
   ```

4. **Start the development server**
   ```bash
   pnpm dev
   ```
   The application will be available at `http://localhost:5173`

### Production Deployment

1. **Build the application**
   ```bash
   pnpm build
   ```

2. **Start the production server**
   ```bash
   pnpm preview
   ```
   The production build will be available at `http://localhost:4173`

## 🐳 Docker Deployment

### Development

```bash
docker-compose -f docker-compose.dev.yml up --build
```

### Production

1. **Build and start the containers**
   ```bash
   docker-compose -f docker-compose.prod.yml up --build -d
   ```

2. **View the logs**
   ```bash
   docker-compose -f docker-compose.prod.yml logs -f
   ```

The application will be available at:
- Landing Page: `https://ikasow.com`
- Main Application: `https://app.ikasow.com`
- API: `https://api.ikasow.com`
- PGAdmin: `https://pgadmin.ikasow.com`

## 📂 Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/      # React context providers
├── hooks/         # Custom React hooks
├── lib/           # Utility functions and configurations
├── pages/         # Application pages
├── styles/        # Global styles and Tailwind configuration
└── types/         # TypeScript type definitions
```

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful components
- [Vite](https://vitejs.dev/) for the amazing development experience
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS
- [Supabase](https://supabase.com/) for the amazing backend services
