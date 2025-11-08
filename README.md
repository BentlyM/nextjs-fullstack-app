# Next.js Full Stack Application

A modern, production-ready full-stack Next.js application built with TypeScript, Tailwind CSS, and the App Router.

## Features

- ✅ **Next.js 14** with App Router
- ✅ **TypeScript** for type safety
- ✅ **Tailwind CSS** for modern styling
- ✅ **API Routes** for backend functionality
- ✅ **Server Components** and **Client Components**
- ✅ **Responsive Design** with dark mode support
- ✅ **CRUD Operations** (Create, Read, Delete)
- ✅ **Modern UI/UX** with beautiful gradients and animations

## Project Structure

```
nextjs-fullstack-app/
├── app/
│   ├── api/
│   │   └── posts/
│   │       ├── route.ts          # GET, POST endpoints
│   │       └── [id]/route.ts     # GET, DELETE endpoints
│   ├── posts/
│   │   ├── [id]/
│   │   │   ├── page.tsx          # Individual post page
│   │   │   └── not-found.tsx     # 404 page
│   │   └── new/
│   │       └── page.tsx          # Create new post page
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/
│   └── DeleteButton.tsx          # Client component for delete action
├── lib/
│   └── data.ts                   # Data layer (in-memory store)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Navigate to the project directory:
```bash
cd nextjs-fullstack-app
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## API Endpoints

### GET /api/posts
Get all posts

### POST /api/posts
Create a new post
```json
{
  "title": "Post Title",
  "content": "Post content"
}
```

### GET /api/posts/[id]
Get a specific post by ID

### DELETE /api/posts/[id]
Delete a post by ID

## Data Storage

Currently, the application uses an in-memory data store for simplicity. In production, you should replace this with a proper database such as:

- PostgreSQL with Prisma
- MongoDB with Mongoose
- Supabase
- Firebase
- Or any other database solution

To integrate a database, update the functions in `lib/data.ts`.

## Next Steps

1. **Add a Database**: Replace the in-memory store with a real database
2. **Add Authentication**: Implement user authentication with NextAuth.js
3. **Add Update Functionality**: Implement edit/update for posts
4. **Add Search**: Implement search functionality
5. **Add Pagination**: Implement pagination for posts list
6. **Add Image Upload**: Implement file uploads for images
7. **Add Comments**: Add commenting system
8. **Deploy**: Deploy to Vercel, Netlify, or your preferred platform

## Technologies Used

- [Next.js](https://nextjs.org/) - React framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [React](https://react.dev/) - UI library

## License

MIT

